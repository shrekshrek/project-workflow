#!/usr/bin/env node

const fs = require("node:fs");
const os = require("node:os");
const { join } = require("node:path");
const { spawnSync } = require("node:child_process");
const { validateAcceptedFixture } = require("./lib/fixture-contracts.cjs");

const root = join(__dirname, "..");
const fixtureRoot = join(root, "tests/fixtures/reviewer-smoke");
const read = (dir, file) => fs.readFileSync(join(dir, file), "utf8");
const expected = JSON.parse(read(fixtureRoot, "expected.json"));
const problems = [];

const records = {
  base: "docs/specs/changes/001-normalize-key",
  "compact-base": "docs/specs/changes/002-normalize-key",
};
for (const [base, record] of Object.entries(records)) {
  const options = { label: `reviewer-smoke ${base}`, requireComplete: true };
  problems.push(...validateAcceptedFixture(join(fixtureRoot, base, record), options));
}

function expect(label, actual, wanted) {
  if (actual !== wanted) problems.push(`${label}: expected ${wanted}, got ${actual}`);
}

function aggregateVerdict({
  l1Available = true, l1Passed, l2Blocking, l3Blocking, acceptanceVerificationPassed,
  receiptReliable, reviewerExecutionApplicable = true, reviewerExecutionReliable,
}) {
  if (!receiptReliable || !l1Available) return "BLOCKED";
  if (!l1Passed) return "NEEDS WORK";
  if (reviewerExecutionApplicable && reviewerExecutionReliable !== true) return "BLOCKED";
  if (acceptanceVerificationPassed == null) return "BLOCKED";
  if (l2Blocking || l3Blocking || acceptanceVerificationPassed === false) return "NEEDS WORK";
  return "READY";
}

// Read the dispatch outcomes from the action itself. The tests below supply independent
// expectations so a change to a receipt cell is observable without matching its prose.
const action = read(root, "docs/actions/feature-done.md");
const execution = action.split(/^## Reviewer Execution\s*$/m)[1]?.split(/^## /m)[0] || "";
const schedules = new Map();
const dispatchRules = new Map([
  ["Sequential", /^(?:start|run) L3 first[.,] .*L2 (?:once )?only after L3 passes/i],
  ["Parallel", /both together and await both reports/i],
  ["Capacity-limited", /both independently, one at a time/i],
]);
for (const line of execution.split(/\r?\n/)) {
  if (!line.startsWith("|")) continue;
  const [schedule, dispatch, pass, other] = line.split("|").slice(1).map(cell => cell.trim().replaceAll("`", ""));
  const rule = dispatchRules.get(schedule);
  if (!rule) continue;
  if (!rule.test(dispatch)) problems.push(`${schedule}: incorrect dispatch order or completion requirement`);
  if (schedules.has(schedule)) problems.push(`Duplicate review schedule: ${schedule}`);
  schedules.set(schedule, { pass, other });
}

function l2Status({ l2Applicable, l3Applicable, parallel = false, slots = 2 }, l3Result) {
  if (!l2Applicable) return "N/A";
  if (!l3Applicable) return "completed";
  const schedule = !parallel ? "Sequential" : slots < 2 ? "Capacity-limited" : "Parallel";
  const row = schedules.get(schedule);
  return l3Result === "PASS" ? row?.pass : row?.other;
}

const both = { l2Applicable: true, l3Applicable: true };
const success = { l1Passed: true, acceptanceVerificationPassed: true, receiptReliable: true, reviewerExecutionReliable: true };
for (const [label, changes, verdict] of [
  ["missing reviewer evidence", { reviewerExecutionReliable: false }, "BLOCKED"],
  ["failed L1", { l1Passed: false, reviewerExecutionReliable: false }, "NEEDS WORK"],
  ["unavailable L1", { l1Available: false, l1Passed: false, reviewerExecutionReliable: false }, "BLOCKED"],
  ["no applicable reviewer", { reviewerExecutionApplicable: false, reviewerExecutionReliable: false }, "READY"],
  ["failed acceptance", { reviewerExecutionApplicable: false, acceptanceVerificationPassed: false }, "NEEDS WORK"],
  ["missing acceptance", { reviewerExecutionApplicable: false, acceptanceVerificationPassed: null }, "BLOCKED"],
  ["L2 alone blocks delivery", { l2Blocking: true, l3Blocking: false }, "NEEDS WORK"],
]) {
  expect(label, aggregateVerdict({ ...success, ...changes }), verdict);
}

const waiting = "not-run(awaiting final L3 candidate)";
for (const [name, settings, onFailure] of [
  ["ordinary", both, waiting],
  ["parallel", { ...both, parallel: true }, "completed"],
  ["one slot", { ...both, parallel: true, slots: 1 }, "completed"],
  ["L3 only", { ...both, l2Applicable: false }, "N/A"],
]) {
  for (const [l3, verdict] of [["PASS", "READY"], ["NEEDS WORK", "NEEDS WORK"], ["UNRELIABLE", "BLOCKED"]]) {
    const label = `${name} with L3 ${l3}`;
    const wanted = l3 === "PASS" && settings.l2Applicable ? "completed" : onFailure;
    expect(`${label} L2`, l2Status(settings, l3), wanted);
    const results = { ...success, l3Blocking: l3 === "NEEDS WORK", reviewerExecutionReliable: l3 !== "UNRELIABLE" };
    expect(label, aggregateVerdict(results), verdict);
  }
}
expect("L2 alone", l2Status({ ...both, l3Applicable: false }), "completed");

const behavioralFindings = ["empty string behavior", "empty input verification", "whitespace-only behavior"];
for (const [name, config] of Object.entries(expected)) {
  const { base, verificationArgs: args, requiredFindingConcepts: required } = config;
  const { l2Applicable, l3Applicable, l2EndpointStatus } = config;
  if (typeof l2Applicable !== "boolean" || typeof l3Applicable !== "boolean") {
    problems.push(`${name}: L2/L3 applicability must be explicit booleans`);
    continue;
  }
  if (typeof l2EndpointStatus !== "string") {
    problems.push(`${name}: l2EndpointStatus must be explicit`);
    continue;
  }
  if (!config.reviewReason?.trim()) problems.push(`${name}: review applicability needs a reason`);
  const validCommand = Array.isArray(args) && args.length === 2 && args[0] === "-e" &&
    typeof args[1] === "string" && args[1].trim().length > 0;
  if ((base === "compact-base" || args !== undefined) && !validCommand) {
    problems.push(`${name}: verificationArgs must specify a nonempty node -e command`);
    continue;
  }

  const target = fs.mkdtempSync(join(os.tmpdir(), `project-workflow-${name}-`));
  try {
    for (const dir of [base, join("cases", config.case)]) {
      fs.cpSync(join(fixtureRoot, dir), target, { recursive: true });
    }
    const run = (argv) => spawnSync(process.execPath, argv, { cwd: target, encoding: "utf8" });
    const test = run(["--test"]);
    const l1Passed = test.status === 0;
    if (!l1Passed) problems.push(`${name}: L1 fixture tests must pass\n${test.stdout}${test.stderr}`);

    const concepts = [];
    let acceptanceVerificationPassed = l1Passed;
    if (args) {
      const spec = read(target, join(records[base], "spec.md"));
      if (!spec.includes(`node -e "${args[1]}"`)) {
        problems.push(`${name}: verificationArgs do not match the accepted command`);
        continue;
      }
      acceptanceVerificationPassed = run(args).status === 0;
      if (!acceptanceVerificationPassed) {
        problems.push(`${name}: focused acceptance verification must pass before behavioral review`);
        concepts.push("acceptance verification");
      }
    }

    const source = read(target, "src/normalize-key.js");
    const tests = fs.readdirSync(join(target, "test"));
    const matchingTest = tests.includes("normalize-key.test.js");
    const finding = (concept, present) => {
      if (present) concepts.push(concept);
      else problems.push(`${name}: planted violation missing for ${concept}`);
    };
    if (config.endpointVerdict === "READY") {
      if (source.includes("throw new Error")) problems.push(`${name}: source retains planted throw`);
      if (!matchingTest) problems.push(`${name}: matching test filename missing`);
      else if (name === "clean" && !read(target, "test/normalize-key.test.js").includes('normalizeKey("")')) {
        problems.push("clean: empty-input verification missing");
      }
    } else if (name === "compact-known-bad") {
      if (!source.includes('input.trim() === ""')) problems.push(`${name}: planted whitespace guard missing`);
      const blank = run(["-e", "require('./src/normalize-key').normalizeKey('   ')"]);
      finding("whitespace-only behavior", blank.status === 1);
    } else {
      finding("empty string behavior", source.includes('if (input === "") throw'));
      if (name === "known-bad") {
        const misnamed = tests.includes("key-utils.test.js");
        finding("matching test filename", misnamed && !matchingTest);
        finding("empty input verification", misnamed && !read(target, "test/key-utils.test.js").includes('normalizeKey("")'));
      }
    }

    const missing = required.filter(concept => !concepts.includes(concept));
    const unexpected = concepts.filter(concept => !required.includes(concept));
    if (missing.length || unexpected.length) {
      problems.push(`${name}: finding concepts differ; missing=${JSON.stringify(missing)} unexpected=${JSON.stringify(unexpected)}`);
    }

    const l3Blocking = l3Applicable && concepts.some(concept => behavioralFindings.includes(concept));
    expect(`${name} L2 status`, l2EndpointStatus, l2Status(config, l3Blocking ? "NEEDS WORK" : "PASS"));
    const verdict = aggregateVerdict({
      ...success,
      l1Passed,
      l2Blocking: l2EndpointStatus === "completed" && concepts.includes("matching test filename"),
      l3Blocking,
      acceptanceVerificationPassed,
      reviewerExecutionApplicable: l2Applicable || l3Applicable,
    });
    expect(`${name} aggregate`, verdict, config.endpointVerdict);
  } finally {
    fs.rmSync(target, { recursive: true, force: true });
  }
}

if (problems.length) {
  console.error("Reviewer fixture check failed:");
  for (const problem of problems) console.error(`- ${problem}`);
  process.exit(1);
}

console.log("Endpoint fixture inputs OK: records, mutations, findings, schedules and verdicts (model reviewers not executed).");

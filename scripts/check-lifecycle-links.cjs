#!/usr/bin/env node

const fs = require("node:fs");
const os = require("node:os");
const { basename, dirname, join, relative } = require("node:path");
const { spawnSync } = require("node:child_process");
const { isDeepStrictEqual } = require("node:util");

const relocator = join(__dirname, "relocate-markdown-links.cjs");
const linkChecker = join(__dirname, "check-markdown-links.cjs");
const fixture = fs.mkdtempSync(join(os.tmpdir(), "project-workflow-archive-links-"));
const changes = join(fixture, "docs/specs/changes");
const problems = [];

function put(file, body) {
  fs.mkdirSync(dirname(file), { recursive: true });
  fs.writeFileSync(file, body);
}

function expectContents(file, expected) {
  const actual = fs.readFileSync(file);
  if (!actual.equals(Buffer.from(expected))) problems.push(`${relative(fixture, file)}: expected ${expected}, got ${actual}`);
}

// Expect an exact exit status, or a nonzero exit with a specific diagnostic.
function run(args, expected = 0, inject) {
  if (inject) {
    const hook = join(fixture, "fail.cjs");
    put(hook, 'const fs = require("node:fs");\n' + inject);
    args = ["--require", hook, ...args];
  }
  const { status, stderr, stdout } = spawnSync(process.execPath, args, { cwd: fixture, encoding: "utf8" });
  const ok = typeof expected === "number" ? status === expected : status > 0 && stderr.includes(expected);
  if (!ok) problems.push(`${args.join(" ")}: expected ${expected}, got exit ${status}: ${stderr || stdout}`);
  if (status !== 0 && /^(Archive links OK|Updated files):/m.test(stdout)) {
    problems.push(`failed operation reported success: ${stdout}`);
  }
  return ok ? stdout : null;
}

function failSecond(method, reason) {
  return `
    const original = fs.${method};
    let calls = 0;
    fs.${method} = (...args) => {
      if (++calls === 2) throw new Error("${reason}");
      return original(...args);
    };
  `;
}

// The original CLI runs after the caller moves a single directory.
function moveAndRelocate(from, expected) {
  const to = join(dirname(from), "archive", basename(from));
  fs.mkdirSync(dirname(to), { recursive: true });
  fs.renameSync(from, to);
  run([relocator, from, to], expected);
  return to;
}

const active = join(changes, "001-links");
const spec = (adr, area) => [
  "# Spec",
  "",
  `[ADR](${adr}/0001-choice.md)`,
  `[ADR with parentheses](${adr}/choice(1).md)`,
  `[ADR with title](${adr}/0001-choice.md "Choice")`,
  `[\`ADR code label\`](${adr}/0001-choice.md)`,
  `[Domain](${area}#contract)`,
  "[Plan](plan.md)",
  "[Local anchor](#scope)",
  `[ADR reference]: ${adr}/0001-choice.md`,
  "`[Inline code](../../../adr/not-a-link.md)`",
  "",
  "```markdown",
  "[Fenced code](../../../adr/not-a-link.md)",
  "[Fenced reference]: ../../../adr/not-a-link.md",
  "```",
  "",
  "1. Review [details][area]", "",
  `    [Domain](${area}#contract)`, "",
  `    [area]: ${area}#contract`, "",
  "       [Indented code](missing.md)", "",
  "    ~~~", "    [Fenced code](missing.md)", "    ~~~", "",
  "    - ## Nested", "", `\t\t[ADR](${adr}/0001-choice.md) [Back](#nested)`, "",
  "- - -", "", "    [Code after separator](missing.md)", "",
  "-", "", "    [Code after empty item](missing.md)", "",
  "## Scope",
  "",
].join("\n");
put(join(fixture, "docs/adr/0001-choice.md"), "# ADR\n");
put(join(fixture, "docs/adr/choice(1).md"), "# ADR with parentheses\n");
put(join(fixture, "docs/specs/area.md"), "# Area\n\n## Contract\n");
put(join(active, "plan.md"), "# Plan\n");
put(join(active, "spec.md"), spec("../../../adr", "../../area.md"));
const archived = moveAndRelocate(active);
expectContents(join(archived, "spec.md"), spec("../../../../adr", "../../../area.md"));

// The checker and relocator must agree on real Markdown links and preserve examples byte-for-byte.
const encodedRoot = join(fixture, "encoded/changes");
const sourceDir = join(encodedRoot, "006-source");
const history = join(encodedRoot, "archive/000-history/spec.md");
put(join(sourceDir, "flow chart.png"), "image");
put(join(encodedRoot, "摘要 #1.md"), "# 概览\n");
const resource = (prefix) => [
  "# Source", "[Notes][one]", "",
  "[one]:", `  <${prefix}/摘要%20%231.md#%E6%A6%82%E8%A7%88> "Summary"`, "",
  "![Local](flow%20chart.png)", "",
  "    [code](missing.md)", "\t[code]: missing.md", "",
].join("\r\n");
const references = (prefix) => [
  "[See source][source]", "", "[source]:", `  ${prefix}/spec.md#source "Source"`, "",
  `![Flow](${prefix}/flow%20chart.png?raw=yes#page-1 "Example [x](missing.md)")`, "",
  "    [Sample](../../006-source/spec.md)", "    [Sample]: ../../006-source/spec.md", "",
  "\\[Escaped](../../006-source/spec.md)", "",
  "``Example", "[Sample](../../006-source/spec.md)", "end``", "",
].join("\n");
put(join(sourceDir, "spec.md"), resource(".."));
put(history, references("../../006-source"));
run([linkChecker, encodedRoot]);
const movedDir = moveAndRelocate(sourceDir);
expectContents(history, references("../006-source"));
expectContents(join(movedDir, "spec.md"), resource("../.."));
run([linkChecker, encodedRoot]);
put(history, references("../006-source").replace("#source", "#missing"));
run([linkChecker, encodedRoot], 1);

// Two mutually linked records move one after another. Check the intermediate state as well:
// a sweep can stop here, and the successor may be archived in a different session.
const predecessor = join(changes, "003-old");
const successor = join(changes, "004-new");
const index = join(changes, "index.md");
const backlink = "notes/review.md";
const oldRecord = (target) => `# Old\n[Successor](${target}/spec.md?view=all#new "Next")\n`;
const newReview = (target) => [
  "[Previous][old]",
  `[old]: <${target}/spec.md#old> "Previous"`,
  "`[Example](../../003-old/spec.md)`",
  "~~~",
  "[old]: ../../003-old/spec.md",
  "~~~",
  "",
].join("\n");
put(join(predecessor, "spec.md"), oldRecord("../004-new"));
put(join(successor, "spec.md"), "# New\n");
put(join(successor, backlink), newReview("../../003-old"));
put(index, "[Old](003-old/) [Next](004-new/spec.md)\n");

const oldArchive = moveAndRelocate(predecessor);
const oldSpec = join(oldArchive, "spec.md");
expectContents(oldSpec, oldRecord("../../004-new"));
expectContents(join(successor, backlink), newReview("../../archive/003-old"));
expectContents(index, "[Old](archive/003-old/) [Next](004-new/spec.md)\n");

const newArchive = moveAndRelocate(successor);
expectContents(oldSpec, oldRecord("../004-new"));
expectContents(join(newArchive, backlink), newReview("../../003-old"));
expectContents(index, "[Old](archive/003-old/) [Next](archive/004-new/spec.md)\n");
run([linkChecker, changes]);

// An unrelated stale link (even with a shared prefix) is outside this move's validation scope.
const untouched = "[Unrelated](005-final-copy/missing.md)\n";
const incoming = "[Moved](005-final/spec.md)\n";
const last = join(changes, "005-final");
const outgoing = "[Domain](../../area.md)\n";
put(join(last, "spec.md"), outgoing);
put(index, untouched + incoming);
put(oldSpec, "[Broken](../../005-final/missing.md)\n");
const lastArchive = moveAndRelocate(last, "005-final/missing.md");
expectContents(index, untouched + incoming);
expectContents(join(lastArchive, "spec.md"), outgoing);
put(oldSpec, oldRecord("../004-new"));

// A later write error must not leave earlier redirects pointing at a move that will be undone.
const writeError = "injected write failure";
run([relocator, last, lastArchive], writeError, failSecond("writeFileSync", writeError));
expectContents(index, untouched + incoming);
expectContents(join(lastArchive, "spec.md"), outgoing);
fs.renameSync(lastArchive, last);
moveAndRelocate(last);
expectContents(index, untouched + "[Moved](archive/005-final/spec.md)\n");

const brokenActive = join(changes, "002-broken");
put(join(brokenActive, "spec.md"), "[Missing](../../../adr/9999-missing.md)\n");
const brokenArchived = moveAndRelocate(brokenActive, "missing local targets");
fs.renameSync(brokenArchived, brokenActive);
if (!fs.existsSync(brokenActive) || fs.existsSync(brokenArchived)) {
  problems.push("failed relocation was not returned to the active path");
}

// One approved sweep owns the moves, incoming redirects and final document writes.
const docs = join(fixture, "batch/docs");
const stage = join(fixture, "staging");
const batch = join(docs, "specs/changes");
const sweep = [relocator, "--archive", docs, stage, "006-a", "007-b"];
function prepare(file, original, updated) {
  if (original !== null) {
    put(join(docs, file), original);
    put(join(stage, "before", file), original);
  }
  put(join(stage, "after", file), updated);
}
function snapshot(root) {
  return fs.readdirSync(root, { withFileTypes: true }).map(entry => {
    const file = join(root, entry.name);
    return [entry.name, entry.isDirectory() ? snapshot(file) : fs.readFileSync(file)];
  });
}
function expectRollback(reason, inject) {
  const before = snapshot(docs);
  run(sweep, reason, inject);
  if (!isDeepStrictEqual(snapshot(docs), before)) problems.push(`partial archive after ${reason}`);
}

prepare("specs/area.md", "Old\n", "# Current\n");
prepare("specs/new.md", null, "# New\n");
prepare("specs/changes/006-a/spec.md", "READY\n", "Closed\n[Next](../007-b/spec.md)\n");
prepare("specs/changes/007-b/spec.md", "READY\n", "Closed\n[Area](../../new.md#new)\n");
prepare("specs/changes/index.md", untouched + "[A](006-a/spec.md)\n", untouched + "Closed [A](006-a/spec.md)\n");
put(join(batch, "008-c/spec.md"), "[B](../007-b/spec.md)\n");
const binary = Buffer.from([0, 255, 16]);
put(join(batch, "006-a/untracked.bin"), binary);
put(join(batch, "006-a/unchanged.md"), "# Attachment\n");
const attachment = join(batch, "007-b/notes.md");
put(attachment, "[Missing](missing.md)\n");
expectRollback("missing.md");
const notes = target => `- Review\n\n    [Area](${target})\n`;
put(attachment, notes("../../area.md#unavailable"));
run([linkChecker, attachment], "missing fragment");
expectRollback("missing fragment");
put(attachment, notes("../../area.md#current"));
put(join(docs, "specs/area.md"), "New edit\n");
expectRollback("changed");
put(join(docs, "specs/area.md"), "Old\n");
// A link outside changes/ needs approval before the first rename, even in a sweep.
const decision = "adr/0001-choice.md";
const adr = "- **状态**:Accepted\n[A](../specs/changes/006-a/spec.md)\n";
const area = "[B](changes/007-b/spec.md)\n";
const gotchas = prefix => `[old](missing.md) [note][n]\n\n[n]: specs/changes/${prefix}007-b/notes.md?raw=1\n`;
const noRename = 'fs.renameSync = () => { throw new Error("unexpected rename"); };';
put(join(docs, decision), adr);
expectRollback("0001-choice.md -> ../specs/changes/006-a/spec.md", noRename);
prepare(decision, adr, adr);
expectRollback("frozen ADR", noRename);
prepare(decision, adr, adr.replace("changes/", "changes/archive/"));
expectRollback("frozen ADR", noRename);
prepare("adr/0002-old.md", "Status: Accepted\n", "Status: Superseded by 0003\n");
const draft = adr.replace("Accepted", "Proposed");
prepare(decision, draft, draft);
put(join(docs, "specs/other.md"), area);
expectRollback("other.md -> changes/007-b/spec.md", noRename);
prepare("specs/other.md", area, "# Current rule\n");
put(join(docs, "gotchas.md"), gotchas(""));
expectRollback("gotchas.md -> specs/changes/007-b/notes.md", noRename);
prepare("gotchas.md", gotchas(""), "unrelated edit");
expectRollback("link-only", noRename);
prepare("gotchas.md", gotchas(""), gotchas(""));
const unrelated = "[stale](specs/changes/006-a-copy/missing.md) `[sample](specs/changes/006-a/spec.md)`\n";
put(join(docs, "notes.md"), unrelated);
expectRollback("second rename", failSecond("renameSync", "second rename"));
expectRollback("late write", `
  const write = fs.writeFileSync;
  let failed = false;
  fs.writeFileSync = (...args) => {
    write(...args);
    if (!failed && fs.existsSync("batch/docs/specs/new.md")) {
      failed = true;
      throw new Error("late write");
    }
  };
`);
const report = run(sweep);
if (report !== null) {
  // Only actual writes at their final paths, excluding unchanged attachments and unrelated files.
  const updatedFiles = [
    "docs/adr/0001-choice.md", "docs/adr/0002-old.md", "docs/gotchas.md", "docs/specs/area.md",
    "docs/specs/changes/008-c/spec.md", "docs/specs/changes/archive/006-a/spec.md",
    "docs/specs/changes/archive/007-b/notes.md", "docs/specs/changes/archive/007-b/spec.md",
    "docs/specs/changes/index.md", "docs/specs/new.md", "docs/specs/other.md",
  ];
  if (!report.endsWith(`Updated files: ${JSON.stringify(updatedFiles)}\n`)) {
    problems.push(`wrong list of updated files: ${report}`);
  }
  expectContents(join(batch, "archive/006-a/spec.md"), "Closed\n[Next](../007-b/spec.md)\n");
  expectContents(join(batch, "archive/007-b/spec.md"), "Closed\n[Area](../../../new.md#new)\n");
  expectContents(join(batch, "archive/007-b/notes.md"), notes("../../../area.md#current"));
  expectContents(join(batch, "index.md"), untouched + "Closed [A](archive/006-a/spec.md)\n");
  expectContents(join(batch, "008-c/spec.md"), "[B](../archive/007-b/spec.md)\n");
  expectContents(join(docs, "specs/area.md"), "# Current\n");
  expectContents(join(docs, decision), draft.replace("changes/", "changes/archive/"));
  expectContents(join(docs, "adr/0002-old.md"), "Status: Superseded by 0003\n");
  expectContents(join(docs, "specs/other.md"), "# Current rule\n");
  expectContents(join(docs, "gotchas.md"), gotchas("archive/"));
  expectContents(join(docs, "notes.md"), unrelated);
  expectContents(join(batch, "archive/006-a/untracked.bin"), binary);
}
fs.rmSync(fixture, { recursive: true, force: true });

if (problems.length > 0) {
  console.error("Lifecycle link check failed:");
  for (const problem of problems) console.error(`- ${problem}`);
  process.exit(1);
}

console.log("Lifecycle links OK: individual moves, batch preflight, rollback and retry.");

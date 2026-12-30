#!/usr/bin/env node

const fs = require("node:fs");
const path = require("node:path");

const { referencedDestinations } = require("./lib/markdown-destinations.cjs");
const root = path.resolve(__dirname, "..");
const problems = [];
const read = (relative) => {
  const absolute = path.join(root, relative);
  if (!fs.existsSync(absolute)) {
    problems.push(`${relative}: missing file`);
    return "";
  }
  return fs.readFileSync(absolute, "utf8");
};
// Allow Markdown reflow.
const collapse = (text) => text.replace(/[ \t]*\r?\n[ \t]*/g, " ");
const present = (term, content) => (typeof term === "string"
  ? content.includes(term) || collapse(content).includes(term)
  : term.test(content) || term.test(collapse(content)));
const requirePatterns = (relative, entries) => {
  const content = read(relative);
  for (const [label, pattern] of entries) {
    if (!present(pattern, content)) problems.push(`${relative}: missing ${label}`);
  }
};
const forbidPatterns = (relative, entries) => {
  const content = read(relative);
  for (const [label, pattern] of entries) {
    if (present(pattern, content)) problems.push(`${relative}: contains forbidden ${label}`);
  }
};

// Section-only readers need the rule or a real link to its owner here.
function checkSection(file, heading, terms, links = [], level = 2) {
  const parts = read(file).split(new RegExp("^#{1," + level + "} ", "m"))
    .slice(1).filter(section => section.split(/\r?\n/, 1)[0] === heading);
  if (parts.length !== 1) return problems.push(`${file}: expected one ${heading} section`);
  const content = parts[0].slice(heading.length);
  const targets = new Set(referencedDestinations(content));
  for (const term of terms) {
    if (!present(term, content)) problems.push(`${file} (${heading}): missing ${term}`);
  }
  for (const target of links) {
    if (!targets.has(target)) problems.push(`${file} (${heading}): missing reference to ${target}`);
  }
}
const planning = "docs/actions/feature-init.md";
const directTask = ["explicit standalone low-risk work and verification",
  /after inspection[^.]*directly complete an explicitly requested, clearly scoped, standalone low-risk task[^.]*report the verification results/i];
const handoff = "feature-init.md#optional-blueprint-context";
const revision = "docs/actions/spec-revise.md";
const quality = "docs/actions/spec-quality-check.md";
const reviewer = "docs/reviewers/spec-quality-reviewer.md";
const execution = "../reviewers/README.md#reviewer-execution-contract";
const delivery = "docs/actions/feature-done.md";
const archive = "docs/actions/feature-archive.md";
const receipt = "#delivery-receipt--proof-bundle-on-disk";

checkSection("docs/actions/README.md", "Shared runtime conventions", [
  /feature-archive` without arguments.*sweep for confirmation/i,
  "**Declarable surface**", /not a declarable surface/i, "**Verification escalation**",
  "E2E", /independent/i, /not escalation reasons/i, "**NNN numbering**", "**Project planning gaps**",
]);
checkSection(planning, "Conversation and discovery", [
  /unknown, say what needs checking/i, /never record a guess as a fact.*approval of an implementation/i,
  /authorized trial/i, /trial is not authorization/i, /options/i, /recommendation/i,
  /user can judge/i, /observed results (?:separately|distinct) from accepted expected behavior/i,
  /integrations, propose the smallest usable result first/i,
  /proposal, trace [^.]*source through setup or maintenance to what the end user sees/i,
  /(?:^|\.)\s*Show before and after[^.]*name the decision/i, /groundwork must come first, explain why and which usable result/i,
]);
checkSection(planning, "Record and authorization", [
  "`PREVIEW`", "`APPLY`", "docs/specs/changes/<NNN>-<slug>/spec.md", "design.md",
  /independent\w* of verification/i, /only that file/i, /do not precreate/i,
  /unchanged Blueprint decisions.*current truth and ADRs by reference/i, /independently checkable/i,
  /acceptance[^.]*reference[^.]*existing behavior[^.]*at risk/i,
  /proposals out of agreed scope and acceptance until accepted/i,
  /each expected outcome against the user's words or an accepted rule/i,
  /check what the user sees and can do.*return value alone cannot prove/i,
], ["../../scripts/materialize-feature-artifact.cjs"]);
checkSection(planning, "Recording permission", [
  "`PREVIEW`", "`APPLY`", /confirmed step/i, /never authorizes coding/i,
], [], 3);
checkSection(planning, "Execution preview", [
  /who acts on which data/i, /long, paid, external, opaque, high-volume or restart-costly/i,
  /execution envelope/i, /partial-result persistence/i, /canary/i,
]);
checkSection(planning, "Document updates and context", [
  /each rule one owner/i, /check links from the referring file/i,
], ["feature-done.md#receipt-history"]);
checkSection(planning, "Implementation Scope Stop", [
  /prioritize[^.]*agreed goal[^.]*blockers/i,
  /recommend deferring[^.]*independent improvements[^.]*unless the user changes priorities/i,
  /after each step[^.]*show the result[^.]*evidence.*if work remains[^.]*what comes next[^.]*how you'll check it/i,
  /after closure[^.]*assent[^.]*repeated[^.]*only[^.]*confirm\w* completion/i,
]);
checkSection(planning, "Readiness and conditional guidance", [
  /create an ADR only for architecture\/module boundaries, durable cross-feature technical decisions or superseding an ADR/i,
]);
checkSection("template/docs/adr/README.md", "什么时候写 ADR", [
  /改变架构或模块边界.*跨功能的长期技术决策.*取代或直接冲突/,
]);
checkSection(planning, "Outputs and validation", [
  /omit skill names and workflow rules unless asked or needed for a decision/i,
]);
checkSection(planning, "Verification", [
  /before implementation[^.]*bounded trial[^.]*\.\s*Use E2E only when it is the smallest reliable/i,
  /during implementation/i, /before delivery/i,
  /reproduc[^.]*failure[^.]*regression/i, /prior fixes[^.]*opposite/i,
  /stop adjusting once agreed criteria are met/i, /allowed variation and optional improvements are not failures/i,
  /lower-cost failure stops/i, /costlier expansion/i,
], ["README.md#shared-runtime-conventions"]);
checkSection(planning, "Inputs", [
  /(?:^|\.)\s*First read relevant Domain Specs and the selected active Feature Spec\b/i, /conflicts, ask which rule governs before drafting/i,
  /separate feature.*same area.*READY.*pending.*Domain Spec/i,
  /suggest archiving.*first.*unless the user/i,
  "### Optional Blueprint context", /without a handoff, continue the normal feature flow/i,
  "`manifest.yaml`", "`canonical_files`", "`ready`", "`approved`", "`read_first`", "--handoff",
  /project, version/i, "`development_authorization`", /stale[^.]*cannot authorize/i,
  /`not_granted` permits no development/i, /`granted` never replaces step confirmation/i,
  /Revise the affected Blueprint when present/i,
]);
requirePatterns(planning, [
  ["unchanged criteria", /do not rewrite the criterion to make it pass/i],
  ["direct work does not require a record by shape", /feature name, several files or multiple implementation steps[\s\S]*do not by[\s\S]*themselves require a record/i],
  ["record-need anchors", /No record:[\s\S]*Record:[\s\S]*Volume never decides.*one-line permission change needs a record/i],
  ["optional useful attachment", /Split supporting content[\s\S]*materially helps reading or handoff[\s\S]*explicit\s+request for a separate handoff document qualifies/i],
  ["single active accepted record", /active feature uses `spec\.md` as its accepted Feature Spec[\s\S]*Archived directories remain history/i],
  ["step order follows dependencies and risks", /steps?[^.]*dependenc\w+[^.]*risk/i],
  ["each proposal explains the work, impact, check and what the result helps the user judge", /Before each step[^.]*what you will do[^.]*what it affects[^.]*how you will check it[^.]*what result you will show[^.]*what the user can judge from it/i],
  directTask,
  ["trials and other work start read-only and require step confirmation", /for trials and all other work, start read-only and confirm each step\./i],
  ["return after an interruption", /interrupt\w*[^.]*result.*pending step[^.]*how you'll check it[^.]*ask whether to resume/i],
  ["respect changed direction", /respect[^.]*pauses[^.]*cancellations[^.]*changed priorities/i],
  ["agreement is specific to this step", /End the turn with this proposal\. Wait for the user's explicit\s+agreement to this step in a later reply before writing files, running a trial or implementing[\s\S]*Agreement to a business rule settles that choice only/i],
  ["batched context-preserving updates", /Answer the current question first[\s\S]*Batch writeback[\s\S]*exclusions, unresolved questions, permission limits/i],
  ["in-place record maintenance", /without[\s\S]*reconstructing revision history[\s\S]*Update affected sections in place[\s\S]*failures and evidence applicability/i],
  ["no bookkeeping context reset", /Do not[\s\S]*clear the session merely because a document changed/i],
  ["ordinary work within one step", /Within the confirmed step, handle implementation details, related tests and ordinary repairs together/i],
  ["changed step requires agreement", /new evidence changes the agreed step or its effects[^.]*pause the affected work[\s\S]*propose a revised step for agreement/i],
  ["local revision stays within the current step", /After confirmation[\s\S]*spec-revise[\s\S]*draft in place[\s\S]*record criteria[\s\S]*within the current authorized\s+step only/i],
  ["concrete example exposes effects", /who acts on which data, who else is affected and what happens on failure/i],
  ["status during work stays within the step", /mid-step status question[^.]*check the latest progress[^.]*continue only the confirmed step/i],
  ["next step needs a user decision", /end the turn[^.]*even when checks pass\.\s+start the (?:proposed )?next step only when the user agrees\b/i],
  ["acknowledgment preserves the pause", /acknowledg(?:ment|ement)[^.]*leaves the work paused/i],
  ["repair convergence handoff", /cycling without converging[^.]*regression[^.]*conflict[\s\S]*shared cause[\s\S]*recommended next[\s\S]*wait for the user's decision/i],
  ["propose a Domain Spec only as needed", /durable rules[^.]*scattered[^.]*undocumented[^.]*repeatedly broken[^.]*suggest[^.]*verified behavior[^.]*existing Domain Spec.*creat\w+ one if missing/i],
  ["propose regression examples in the Domain Spec", /recurring risks[^.]*suggest[^.]*add\w* or updat\w*[^.]*regression scenarios[^.]*expected outcomes[^.]*spec\b/i],
  ["observable progress and interruption cost", /If exact progress is unavailable, say so up front and explain what stopping would lose[\s\S]*only counts or milestones you can verify/i],
  ["external tracking optional", /External tracking is never a prerequisite/i],
  ["decision closure before drafting", /Normalize accepted material decisions and explicit supersessions before drafting/i],
]);
forbidPatterns(planning, [
  ["mandatory risk-size labels", /small, medium, large, or extra-large/i],
  ["legacy required handoff blocker", /required decision, selection, or handoff/i],
  ["keyword-driven routing", /no full-lane trigger applies|Use light lane only when all are true|Architecture-shaped work remains ordinary FULL/i],
]);
checkSection(quality, "Use When", ["`N/A(route: spec-revise)`", /before mechanical checks/i]);
checkSection(quality, "Inputs", [/user statement/i, /accepted source/i, /replacement/i, /supersed/i]);
checkSection(quality, "Requirements Reconciliation", ["`ALIGNED`"], [
  "../reviewers/spec-quality-reviewer.md#requirements-reconciliation",
]);
checkSection(quality, "Checks", [/mechanical/i, /placeholder/i, /heading counts/i, /file counts/i], [
  "../reviewers/spec-quality-reviewer.md#scope", "../reviewers/spec-quality-reviewer.md#review",
]);
checkSection(quality, "Reviewer Execution", [
  /main session/i, /independent/i, /requested/i, "security/authorization", "data migration",
  "shared contracts", "durable architecture", "release/recovery", "`BLOCKED`", "`not-run`",
], [execution]);
checkSection(quality, "Verdict and continuation", [
  "`APPROVED`", "`BORDERLINE`", "`BLOCKED`",
  /BORDERLINE[^.]*residual risk[^.]*explicit decision[^.]*before[^.]*implementation/i,
  /user has accepted the reviewed approach and authorized implementation[^.]*已确认/i,
], ["feature-init.md#recording-permission"]);
checkSection(reviewer, "Requirements Reconciliation", [
  "`ALIGNED`", "`MISMATCH`", "`SOURCE GAP`", "`missing-from-artifact`", "`unsupported-artifact`",
  "`cross-artifact-conflict`", "`superseded-remnant`", /blocking/i, /supersede/i, /replacement/i,
  /missing|unreadable/i, /after dispatch/i,
], ["README.md#reviewer-execution-contract"]);
forbidPatterns(reviewer, [["reviewer overrides caller applicability", /\bN\/A\b/]]);
forbidPatterns(quality, [
  ["forced empty decision token", /N\/A\(no durable why\/source decision\)/i],
  ["mandatory risk-size classes", /Large\/extra-large/i],
]);

checkSection(revision, "Use When", [
  /latest instruction materially changes [^.]*accepted behavior[^.]*does not name this action/i,
  /unchanged[^.]*fix the code/i, /propose[^.]*rerun/i,
], ["feature-done.md#reviewer-execution"]);
checkSection(revision, "Workflow", [
  /ADR_REQUIRED[^.]*architecture or module boundaries[^.]*durable cross-feature technical decision[^.]*replacement of an existing ADR/i,
  /If a Blueprint handoff is supplied or the active record depends on one, \[verify the current handoff\]/i,
  /before writing\. Pause affected edits if verification fails/i,
  /When the active Feature Spec cites a Blueprint[\s\S]*upstream Blueprint impact[\s\S]*Do not silently edit or replace the upstream plan/i,
  /do not run[\s\S]*`spec-quality-check` against the stale artifact/i,
  /exact current user[\s\S]*normalized replacement rule[\s\S]*older rule/i,
  /conversation rules[\s\S]*identify what must change[\s\S]*resolve remaining choices[\s\S]*confirm the replacement and its effects/i,
], [handoff, "feature-done.md#receipt-history", "feature-init.md#record-and-authorization"]);
requirePatterns("docs/cross-tool-methodology.md", [
  ["independent Workflow with optional Blueprint handoff", /Blueprint handoff 是可选的上游输入[\s\S]*`project-workflow` 可以独立运行[\s\S]*Workflow 不静默改写上游规划/i],
]);

checkSection(reviewer, "Review", [
  /Blueprint handoff/i, /slice, decision and contract/i, /verification plan/i,
  /not completed delivery evidence/i, /circular/i, /Q7a/i,
], ["../actions/README.md#shared-runtime-conventions", "../actions/" + handoff, "../actions/feature-init.md#execution-preview"]);
requirePatterns(reviewer, [
  ["exclusion and ownership remnants", /excluded behavior or superseded ownership[^.]*`superseded-remnant`\.\s+preserve exceptions/i],
  ["scope of agreement", /what the user saw and what their reply covered/i],
  ["unsupported wider impact is a source gap", /only the author's design or summary supports a broader effect, report `SOURCE GAP`/i],
]);

// The execution table is exercised against the scenario matrix in check-reviewer-fixtures.
checkSection(delivery, "Reviewer Execution", [
  /After the user confirms that step[^.]*report its result before proposing a fresh gate run[\s\S]*feature-init's step handoff/i,
  "`AGENTS.md`", /nested/i, /convention sources/i, /shared boundaries/i, "security/authorization",
  "migration", "release/recovery", "snapshot", "not-run(review-package incomplete)", "invalidated(review-input drift)",
], [execution, "feature-init.md#implementation-scope-stop"]);
checkSection(delivery, "Review Layers", [
  "L1", "L2", "L3", "not-run(L1 prerequisite)", "not-run(non-READY prerequisite)",
  /after fixes[^.]*dependent checks[^.]*previously passing[^.]*at risk/i,
  /accepted envelope never waives/i,
], ["feature-init.md#execution-preview", "README.md#shared-runtime-conventions", "../reviewers/agents-md-reviewer.md", "../reviewers/spec-reviewer.md"]);
checkSection(delivery, "Delivery Receipt (`## Proof Bundle` on disk)", [
  ...["Verdict", "Change", "Checks", "Current truth", "Next"].map(field => "- `" + field + "`:"),
  /- `Reviews`: record L2 and L3 status\. READY requires `completed` PASS with verified coverage for each applicable review and explicit `N\/A` otherwise/,
  ...["not-run", "invalidated", "direct-repair", "spec-revise", "user-decision", "separate-boundary"].map(state => "`" + state + "`"),
  "reviewed=worktree", "dirty=yes", "dirty=no", "same-task reuse", "已实现", /outside Git[^.]*snapshot/i,
], ["#completion-preflight", "#reviewer-execution"]);
checkSection(delivery, "User handoff", [
  /(?:^|\.)\s*Limit approval requests to the next step\./i, /For READY, report archive pending/i,
]);
checkSection(delivery, "Verdict", [
  /`READY` requires passing L1 and all applicable acceptance checks, no current-truth blocker and a complete/i,
  "`NEEDS WORK`", "`BLOCKED`", /archive the explicit candidate (?:only )?after the user confirms/i,
], [receipt, "feature-archive.md#closure-authorization"]);
requirePatterns(delivery, [
  ["terminal endpoint handoff", /stable final snapshot[\s\S]*never repairs[\s\S]*non-READY verdict returns control/i],
  ["review input separation", /Caller-supplied[\s\S]*hints only[\s\S]*convention sources to L2[\s\S]*Feature Spec package to L3/i],
  ["compact failed history", /explicit rerun of an active `已实现` feature preserves[\s\S]*prior[\s\S]*READY receipt[\s\S]*Ordinary non-READY reruns replace[\s\S]*full Previous Proof Bundles are reserved/i],
  ["record consolidation preflight", /document maintenance[\s\S]*reconstructing competing revisions[\s\S]*`NEEDS WORK`[\s\S]*length alone is not a blocker/i],
  ["retrievable receipt history", /immutable commit\/path[\s\S]*reference contains the receipt[\s\S]*otherwise retain the original/i],
  ["compatible current truth status", /`Current truth`: .*no relevant domain doc \/ aligned \/ update pending \/ area unresolved/],
  ["deferred current truth", /Domain Spec check: defer it until L1[\s\S]*form a READY candidate[\s\S]*`not-run\(non-READY prerequisite\)`/i],
  ["endpoint-owned checklist boundary", /checklists limited to implementation, review, and check outcomes[\s\S]*archive eligibility[\s\S]*circular checklist item/i],
  ["delivery Feature Spec baseline", /accepted Feature Spec as the requirements baseline/i],
  ["conditional L3 without coverage waiver", /L3 Feature Spec compliance: required for a concrete[\s\S]*Otherwise record a[\s\S]*reasoned N\/A[\s\S]*execute or mechanically check every applicable obligation/i],
  ["single spec delivery receipt", /append the receipt to `spec\.md` only at delivery[\s\S]*single canonical receipt/i],
  ["cost-tier fail-fast", /Start with cheaper checks that can expose the relevant failure[\s\S]*lower-cost failure makes READY impossible[\s\S]*skip unrelated higher-cost checks/i],
  ["final candidate completes required evidence", /final READY candidate must finish all independently executable required checks/i],
]);
checkSection(delivery, "Completion Preflight", [
  /in a Git repository, use Git to identify all changes/i,
  "### Outside Git", "### Receipt history",
  /review everything from `base` to the working tree/,
  "including Git-reported untracked paths",
  "Use `HEAD` as `base` only when all feature work is uncommitted",
  /PR base or target-branch merge base so committed work is included too/,
  "`base..reviewed` commit range",
  "accept the feature in place without a separate commit",
  "name the ambiguous changes and ask the user",
  "before expanded L1",
], [handoff]);
checkSection(delivery, "Outside Git", [
  /outside Git[^.]*before\/after comparison/i, /scope or baseline[^.]*`BLOCKED`/i, /snapshot of content and scope/i,
  /without a first commit still uses the Git rule/i,
  /recheck before aggregation and archive/i, /paths alone cannot/i, /rerun delivery/i,
], [], 3);
checkSection(delivery, "Receipt history", [
  /prior non-empty READY receipt/i, /immutable commit\/path/i, /reference contains the receipt/i, /non-READY reruns replace/i,
], [], 3);
checkSection(archive, "Closure authorization", [
  /no argument.*wait for confirmation of the set before writing/i, /even if only one/i,
  /named feature or a specified set confirms/i, /push or PR submission alone leaves archive pending/i,
]);
checkSection(archive, "Inputs", [], ["feature-done.md" + receipt]);
checkSection(archive, "Outputs", [
  /superseded.*approved set/i, /report.*others.*without delaying/i,
]);
checkSection(archive, "Workflow", [
  /complete READY receipt.*reviewed state/i, /leave the record active/i, /reuse the receipt's checks and reviews/i,
  /current implementation, Domain Specs and later changes/i,
  /outside Git[^.]*content and scope/i, /rerun delivery before archiving/i,
  /finish an otherwise unambiguous archive[^.]*nonblocking restructuring proposal/i,
  /uncertain fact ownership remains a user question/i,
], ["feature-done.md#outside-git", "#archive-batch"]);
checkSection(archive, "Archive batch", [
  "--archive", "`before/`", "`after/`", /before any rename/i, /restores the batch/i,
  /incoming links.*`docs\/`/i, /frozen ADR/i,
], ["../../scripts/relocate-markdown-links.cjs", "#domain-spec-maintenance"]);
checkSection(archive, "Validation", [
  /tool's link checks/i, /recheck only links affected by later edits/i, /updated file list/i,
  /final status/i, /superseded specs link their successor/i,
]);
checkSection(archive, "Domain Spec Maintenance", [
  /responsibility, not length/i, /split independently changing responsibilities only with user approval/i,
  /each detailed fact has one owner/i,
  /recurring risks[^.]*representative.*expected result[^.]*link.*tests/i,
  /verified product rules still in effect.*unimplemented changes.*Feature Spec/i,
  /regression[^.]*agreed expectation.*defects in test results or the active feature/i,
]);
checkSection("docs/actions/spec-reconcile.md", "Workflow", [], ["feature-archive.md#archive-batch"]);
forbidPatterns(delivery, [
  ["forced primary-flow summary", /primary-flow result/i],
  ["duplicated review-execution receipt", /- `Review execution`:/],
  ["stale reviewer-result reuse after L1 failure", /preserve (?:any )?(?:still-valid )?(?:same-task )?reviewer (?:results|evidence)/i],
  ["same-run implementation repair", /bounded repair|same-run repair-delta|one permitted repair/i],
  ["blanket light review skip or lane upgrade", /L3 remains N\/A|N\/A\(light lane\)|a match is a misclassification/i],
]);
requirePatterns("docs/reviewers/spec-reviewer.md", [
  ["Domain Specs are context only", /Domain Specs.*docs\/specs\/<area>\.md.*provide context[\s\S]*Do \*\*not\*\* use them as the L3/],
  ["actual accepted baseline", /accepted observable behavior[\s\S]*Feature Spec[\s\S]*Missing optional files/i],
]);

checkSection("docs/spec-driven.md", "3. 记录结论，不打断对话", ["新会话"], ["actions/feature-init.md#implementation-scope-stop"]);
requirePatterns("docs/spec-driven.md", [
  ["observations and acceptance distinct", /试验观察[\s\S]*接受规则[\s\S]*交付证据/],
  ["active revision versus successor boundary", /活动且未归档[\s\S]*spec-revise[\s\S]*已归档[\s\S]*successor feature/],
  ["stage-matched verification guide", /开发前只解决[\s\S]*开发中用聚焦检查[\s\S]*开发后/],
]);
forbidPatterns("docs/spec-driven.md", [
  ["blanket permission reuse on resume", /沿用已确认的范围和授权/],
  ["legacy mandatory deferred tracking", /先把暂缓结果持久化到既有 Issue\/PM/],
  ["legacy risk-size phase labels", /large\s*\/\s*extra-large/i],
  ["ambiguous all-change successor rule", /确认并开始实施后冻结,变更 = 起新功能目录|^### 变更需求 = 起新功能目录$/m],
]);

checkSection("docs/reviewers/README.md", "Reviewer execution contract", [
  /Reviewer execution.*role, mode, status and observed reason/i, /missing required execution evidence blocks/i,
  "`N/A`", "`not-run`", "`UNRELIABLE`", /independent/i, /main session/i, /read-only/i, /snapshot/i,
  /command/i, /inputs/i, /result/i, /reference/i, "`run`", "`same-task reuse`", /totals/i, /verification gap/i,
]);
requirePatterns("docs/reviewers/README.md", [
  ["single reviewer fallback", /exactly one[\s\S]*fallback[\s\S]*only when no terminal result exists/i],
]);
checkSection("docs/reviewers/README.md", "Delivery review coverage", [
  "`single`", "`distributed`", "`UNRELIABLE`", "`complete`", "`PASS`", "`NEEDS WORK`", /sampling/i,
]);
for (const role of ["agents-md-reviewer", "spec-reviewer"]) {
  checkSection(`docs/reviewers/${role}.md`, "Review", [], [
    "README.md#reviewer-execution-contract", "README.md#delivery-review-coverage",
  ]);
}
checkSection("docs/reviewers/agents-md-reviewer.md", "Scope", [/`docs\/gotchas\.md` only when/i]);
checkSection("docs/workflow.md", "0. 起点", [], ["reviewers/agents-md-reviewer.md#scope"]);
const overview = "docs/project-workflow-overview.drawio";
requirePatterns(overview, [
  "机械 Feature 边界", "non-READY → 聚焦修复切片", "不在 gate 内修实现", "高风险并行,普通先 L3 后 L2",
  "READY → archive pending", "明确关闭/归档 → /feature-archive", "开发前决策证据", "开发中 focused check",
  "完整交付 gate", "矩阵 / E2E / 全仓库", "独立选用", "必要低层失败", "长跑前执行预告",
].map(term => [term, term]));
forbidPatterns(overview, [
  ["legacy parallel scheduling", /L2\/L3 容量允许时并行/],
]);
forbidPatterns("docs/reviewers/README.md", [
  ["status-only protocol", /status-only/i],
  ["single terminal-report choreography", /one terminal report/i],
  ["same-run repair delta", /same-run repair-delta/i],
]);

requirePatterns("template/AGENTS.md", [
  ["Feature Spec path", /Feature Spec.*spec\.md/],
  ["Domain Spec path", /Domain Specs.*docs\/specs\/<area>\.md/],
]);
requirePatterns("template/docs/specs/index.md", [
  ["Domain Spec index", /产品域规格.*Domain Spec/],
]);
const specTemplate = "template/docs/specs/changes/_template/spec.md";
forbidPatterns(specTemplate, [
  ["premature receipt fields", /^## Proof Bundle$|^- Verdict:|^- Reviews:/m],
  ["literal filler decision", /\{\{TODO\}\}/],
  ["numeric exclusion quota", /至少\s*2-3\s*条/],
  ["forced decision N/A", /N\/A\(no durable why\/source decision\)/i],
]);
requirePatterns(specTemplate, [
  ["Feature Spec template", /功能规格/],
  ["unconfirmed behavior stays open", /未约定的后续行为留待核实/],
  ["cite rules without duplicating a decision ledger", /已有规则只引用来源.*不另列决定清单/],
  ["approval stays within scope", /确认体验不等于选定实现.*怎样验收.*别把建议当要求/],
  ["visible acceptance even before UI exists", /用户能看到什么、能做什么.*界面尚未实现.*不能只检查返回数据/],
  ["expected and actual evidence", /预期结果[\s\S]*实际检查/],
  ["one final receipt", /最终证据由 feature-done.*Proof Bundle.*引用/],
]);
requirePatterns("template/docs/specs/_template/domain.md", [
  ["Domain Spec title", /^# \{\{area\}\} — 产品域规格/],
  ["effective product rules", /已确认且仍然有效的产品规则.*变更意图留在 spec\.md/],
]);
checkSection("template/docs/specs/_template/domain.md", "关键约束", [
  /反复回归.*代表性.*预期.*测试/,
]);
forbidPatterns("template/docs/specs/_template/domain.md", [
  ["obsolete Delta heading", /\bDelta\b/i],
]);

for (const relative of [
  planning, quality, delivery, specTemplate,
  "tests/fixtures/feature-init-scenarios/base-numbered/docs/specs/changes/001-approved-feature/plan.md",
  "tests/fixtures/feature-init-scenarios/base-numbered/docs/specs/changes/001-approved-feature/spec.md",
  "tests/fixtures/reviewer-smoke/base/docs/specs/changes/001-normalize-key/plan.md",
]) {
  forbidPatterns(relative, [
    ["legacy mandatory delivery baseline", /Delivery Shape Baseline/i],
    ["legacy primary-flow marker", /Primary flow/i],
    ["mandatory slice choreography", /contract-bearing slice|slice ID/i],
  ]);
}
const guidance = "docs/actions/agents-md-revise.md";
const duplicateApproval = ["duplicate apply approval", /user-approved consolidated diff|single consolidated preview/i];
forbidPatterns("docs/actions/project-personalize.md", [
  duplicateApproval,
  ["duplicate approval choreography", /before approval|consolidated approval/i],
]);
checkSection(guidance, "Workflow", [
  /compare collaboration rules with their canonical action and current template/i,
  /distinguish an intentional project exception from inherited template drift/i,
  /apply only[^.]*authorized by the current request[^.]*follow-up decision/i,
]);
checkSection(guidance, "Validation", [
  /parent rules are not repeated/i, /distinct local constraints are preserved/i,
]);
checkSection("docs/actions/project-personalize.md", "Invariants", [
  /test layers[^.]*coverage gates[^.]*release suites[^.]*repository evidence or user decisions/i,
  /existing matrix[^.]*command and purpose/i, /new one[^.]*explicit[^.]*interacting risks[^.]*release\/compliance/i,
]);
forbidPatterns(guidance, [
  duplicateApproval,
  ["legacy approved-only wording", /user-approved drift fixes|approved drift fixes|approved convention edits/i],
]);
forbidPatterns("docs/examples/feature-record.md", [
  ["legacy risk-size field", /Delivery risk signal/i],
]);
forbidPatterns("docs/examples/feature-init-scenario-matrix.md", [
  ["legacy durable-handoff refusal", /refusal when deferred children lack durable issue\/PM references/i],
  ["fixed single clarification", /single clarification question/i],
]);
forbidPatterns("tests/fixtures/feature-init-scenarios/expected.json", [
  ["mandatory risk-size expectation", /large or extra-large/i],
  ["fixed tracking field", /"Tracking:"/i],
  ["fixed one-question expectation", /用一个问题确认/],
]);
forbidPatterns("docs/examples/reviewer-mutation-smoke.md", [
  ["legacy exact-population output", /exact-population evidence|evidence ID|enumerates the full population/i],
]);

requirePatterns("docs/examples/reviewer-mutation-smoke.md", [
  ["endpoint-owned task smoke", /run feature-done and become READY[\s\S]*endpoint\/lifecycle[\s\S]*cleanup before review/i],
  ["non-ready route smoke", /non-READY receipt[\s\S]*`direct-repair`[\s\S]*`spec-revise`/i],
  ["decision closure reviewer smoke", /resolved multi-turn decision closure[\s\S]*without reopening the choice[\s\S]*`SOURCE GAP`/i],
  ["complete dirty worktree population smoke", /commit an earlier selected-feature change[\s\S]*tracked edit[\s\S]*untracked selected-feature file[\s\S]*actual feature base[\s\S]*complete committed-and-uncommitted worktree population/i],
  ["mixed ownership boundary smoke", /Mix another active feature or unrelated work[\s\S]*`BLOCKED` before L1[\s\S]*instead of subtracting paths/i],
  ["scheduling-neutral review drift smoke", /sequential or capacity-serialized run[\s\S]*after one reviewer returns[\s\S]*before final aggregation[\s\S]*invalidated\(review-input drift\)/i],
]);

requirePatterns("docs/examples/feature-init-scenario-matrix.md", [
  ["decision closure interaction", /multi-turn feature conversation[\s\S]*brief readback[\s\S]*old fallback is removed[\s\S]*before any artifact is materialized/i],
  ["stage-matched verification interactions", /pre-implementation decision evidence[\s\S]*implementation feedback[\s\S]*delivery evidence/i],
  ["long-run and fail-fast interactions", /execution envelope[\s\S]*lower-cost necessary\s+check fails[\s\S]*exact progress is unavailable/i],
]);

requirePatterns("template/AGENTS.md", [
  directTask,
  ["trial and development handoff", /For trials and other development, propose one step and its visible result\. Wait for the user to agree, then complete that step and report back\. Wait again before the next step/i],
  ["cost-aware independent verification", /cheapest useful evidence[\s\S]*Matrix, E2E and repository-wide suites are independent options[\s\S]*not a package[\s\S]*observable facts/i],
]);

if (problems.length) {
  console.error("Workflow structure check failed:");
  for (const problem of problems) console.error(`- ${problem}`);
  process.exit(1);
}
console.log("Workflow structure OK: canonical ownership, conversation and evidence, single-record defaults, safe materialization, conditional review, and truthful receipts (structural checks, not model execution).");

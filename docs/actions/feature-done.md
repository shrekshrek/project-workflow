---
name: feature-done
description: "Run the end-of-feature gate and write the canonical delivery receipt."
---

# feature-done

## Use When

Use this delivery gate when implementation appears complete or the user wants a single readiness verdict.
Each run evaluates one stable final snapshot and records its terminal verdict and evidence in `spec.md`.
It never repairs implementation or non-receipt artifacts. A non-READY verdict returns control to the enclosing request.

## Completion Preflight

Run preflight before expanded L1 or reviewer dispatch. If an eligible record fails, replace the canonical receipt
with reviewers `not-run(completion preflight)` and current truth `not-run(non-READY prerequisite)`.

- **Eligibility.** Require an active record. Tracked features enter at `已确认`. Accept `已实现` only
  for explicit same-feature reruns with unchanged non-receipt contracts. Exclude draft, superseded,
  abandoned and archived records.
- **Completeness.** Return `NEEDS WORK` for known gaps, including unfinished checklist items or unresolved
  material placeholders in the contract, plan, tasks, Verification or implementation record. Ignore `## Proof Bundle`,
  `## Previous Proof Bundle ...` history and endpoint-owned receipt/status fields.
  Keep task checklists limited to implementation, review, and check outcomes achievable before this gate.
  `feature-done`, READY, receipt/status writes and archive eligibility are lifecycle outputs.
  A circular checklist item depending on them requires cleanup (`NEEDS WORK`).
- **Reused records.** Confirm the accepted outcome and boundary remain current, Verification and tasks
  are actionable, and declared phase-focused checks are complete. Reuse valid same-task results under L1.
  Apply [document maintenance](feature-init.md#document-updates-and-context). If identifying current obligations,
  authorization or next actions requires reconstructing competing revisions, return `NEEDS WORK` for in-place
  consolidation. Necessary detail or length alone is not a blocker.
- **Git scope.** In a Git repository, use Git to identify all changes belonging to the feature before
  judging scope. With uncommitted changes, review everything from `base` to the working tree, including
  Git-reported untracked paths. Use `HEAD` as `base` only when all feature work is uncommitted. Otherwise use
  the explicit PR base or target-branch merge base so committed work is included too. For a clean tree,
  use one exact `base..reviewed` commit range. Without a first commit, return `BLOCKED` and explain that
  retry requires a baseline commit excluding feature changes.
- **Mixed changes.** When onboarding and the first feature are both uncommitted, distinguish them using
  the setup record and actual diff, hunk by hunk for shared files. If clear, accept the feature in place
  without a separate commit. Note the distinction in the existing receipt, apply worktree conventions and
  cover setup changes the feature depends on. Otherwise name the ambiguous changes and ask the user.
  Other mixed features, unrelated work or an ambiguous base require isolation or a commit range.
- For non-Git projects, establish the [snapshot](#outside-git) before judging scope.
- **Blueprint.** For dependent records, recheck the [current handoff](feature-init.md#optional-blueprint-context)
  on resumption or input changes. Unresolved authority blocks affected delivery.
- **Scope.** Compare actual changes to responsibilities and important behavior with agreed behavior, constraints
  and delivery scope. For each new option or mode, identify who needs it and which agreed scenario
  requires its settings. Unsupported options return `NEEDS WORK`. An undeclared
  [declarable surface](README.md#shared-runtime-conventions) returns `NEEDS WORK` and invokes
  [Implementation Scope Stop](feature-init.md#implementation-scope-stop). Unclear feature ownership
  of extra changes returns `BLOCKED`.
- **Guidance Placement.** Verify agreed tasks to record or enforce project rules. Only accepted artifacts
  or project conventions establish `Codify` commitments. For `Codify` in plan Sibling Alignment or an
  accepted task, verify the named subtree exists (including one created by this feature) and check the
  promised root/tier/module `AGENTS.md` and any adopted `CLAUDE.md` alias (exact bytes `@AGENTS.md\n`),
  or the promised automated enforcement. Missing targets return `NEEDS WORK`. Unresolvable owners
  return `BLOCKED`. L2 assesses difference-only content, inheritance and semantic placement.
- **User flow.** Test an agreed flow first when quick and likely to expose important failures.
  Failure returns `NEEDS WORK`. Count a pass as L1 evidence, rerunning only if relevant inputs change.
  Continue with the artifact's ordered Verification.

### Outside Git

Outside Git use the agreed scope and a reliable before/after comparison (e.g. a saved baseline
or supplied changes verified against files). Include additions, edits, renames and deletions.
If the original scope or baseline is unclear, return `BLOCKED`. Record explicit paths and retain a verifiable
snapshot of content and scope, excluding only endpoint-owned receipt/status edits. Recheck before aggregation
and archive. Paths alone cannot prove unchanged content. If identity becomes unverifiable, rerun delivery.
A repository without a first commit still uses the Git rule.

### Receipt history

An explicit rerun of an active `已实现` feature preserves the exact prior non-empty READY receipt under a
unique `## Previous Proof Bundle (superseded <date-or-sequence>)` heading. To summarize it instead,
retain the verdict, reviewed identity, invalidation reason and exact retrievable immutable commit/path
reference. Verify the reference contains the receipt itself. Otherwise retain the original in place.
Never require a new file or commit for compaction.

Ordinary non-READY reruns replace the canonical receipt in place. Full Previous Proof Bundles are reserved
for reopened deliveries lacking a verified immutable reference. Other retries may use a dated one-line summary.

## Inputs

- Feature directory or slug, current diff or changed files, and test/check results.
- Root and applicable nested `AGENTS.md` and host-specific rules. For Claude Code, resolve project-root
  and explicitly selected user-level rules under the [L2 scope](../reviewers/agents-md-reviewer.md#scope).
- Accepted `spec.md`, relevant optional design/work notes and directly cited accepted ADR/current-truth
  sources needed for impact boundaries, Codify commitments or current-truth decisions.
- Related `docs/specs/<area>.md` for affected declared product/system areas.

## Review Layers

- **L1 mechanical checks.** Run explicit Verification and each changed project's standard commands under
  [verification escalation](README.md#shared-runtime-conventions).
- When one command/assertion proves several obligations, run it once and map the result to each. Reuse passing same-task
  results only with unchanged command, relevant inputs and scope classification. After fixes rerun affected
  and dependent checks. Expand coverage only for changes to shared code or interfaces, contracts,
  dependencies or build configuration.
- Start with cheaper checks that can expose the relevant failure. Run independent checks of similar cost together.
  Serialize expensive commands sharing caches. Once a necessary lower-cost failure makes READY impossible,
  skip unrelated higher-cost checks unless needed for diagnosis or an explicitly requested full sweep.
- A final READY candidate must finish all independently executable required checks before review.
  L1 failure returns `NEEDS WORK`. Unavailability returns `BLOCKED`. Skip L2/L3 and current truth in either case,
  recording `not-run(L1 prerequisite)` for applicable reviewers and `not-run(non-READY prerequisite)`
  for current truth.
- **L2 project conventions.** Require [agents-md-reviewer](../reviewers/agents-md-reviewer.md) on
  project/user request, changes to convention sources or a qualitative convention/architecture concern
  beyond mechanical checks.
  Otherwise record a reasoned N/A. Documentation size never decides applicability.
- L3 Change-spec compliance: required for a concrete behavior, security, data, recovery or shared-contract
  concern needing independent judgment, or when the project/user explicitly requires it. Use
  [spec-reviewer](../reviewers/spec-reviewer.md) against accepted behavior and verification regardless
  of record layout. Otherwise record a reasoned N/A.
- **Acceptance.** Even without reviewers, execute or mechanically check every applicable obligation.
  Optional files and headings never change obligations. Failed or unverified obligations prevent READY.
  Never rewrite expectations to pass.
- **Long runs.** Before any materially long, paid, external, opaque, high-volume or restart-costly endpoint check,
  present the actual next run at `feature-init`'s slice handoff using its
  [execution envelope](feature-init.md#execution-preview). An accepted envelope never waives a pending
  handoff. Follow [feature-init’s feedback and stop boundaries](feature-init.md#implementation-scope-stop).
  Report observable progress and disclose unavailable counts.
- Domain doc check: defer it until L1, applicable L2/L3 and acceptance verification form a READY candidate.
  Earlier failures record `not-run(non-READY prerequisite)`. Compare only declared/relevant `docs/specs/<area>.md`.
  Resolved durable behavior without an existing area document means `update pending`. Use `area unresolved`
  only for durable behavior with genuinely unknown ownership, `no relevant domain doc` for internal/non-durable work.

## Reviewer Execution

Finish implementation and non-receipt edits first. Follow the [reviewer execution contract](../reviewers/README.md#reviewer-execution-contract).
Reviewers are read-only. This action writes only receipt/status. Use the accepted feature artifact as the requirements baseline.
Route later material decisions through [Implementation Scope Stop](feature-init.md#implementation-scope-stop)
before checking fidelity.

Rerun applicable reviews on one fresh, transient snapshot of the inputs, project identity,
[preflight](#completion-preflight) paths and L1 evidence. Keep applicability maps transient.

For every changed path, collect root and applicable nested `AGENTS.md` files along its directory path
from the filesystem. Deduplicate, add project-local host rules selected by the active adapter and verify
before dispatch. Caller-supplied paths are hints only. Map each required verification item to an L1 result
or explicit gap under shared evidence rules. Missing or unreadable required inputs before dispatch return
`BLOCKED` with `not-run(review-package incomplete)` for every applicable reviewer.
Route convention sources to L2 and the change-spec package to L3.

Run only applicable roles. When both apply, select parallel review for changes to convention sources,
shared boundaries, security/authorization, migration or release/recovery, or on user/project request.
With only one slot, use the capacity-limited row for those pairs. Other pairs run sequentially.
For terminal reports on the same snapshot, record actual verdicts and the L2 status below.

| Schedule | Dispatch | L2 after L3 `PASS` | L2 after other L3 verdicts |
|---|---|---|---|
| Parallel | Start both together and await both reports | `completed` | `completed` |
| Capacity-limited | Run both independently, one at a time | `completed` | `completed` |
| Sequential | Start L3 first. Run L2 once only after L3 passes | `completed` | `not-run(awaiting final L3 candidate)` |

Check for material input changes before each subsequent dispatch and aggregation. Drift returns `BLOCKED`
with `invalidated(review-input drift)` for every applicable role. Terminal `UNRELIABLE` or no result after
the shared execution fallback also returns `BLOCKED`.

A non-READY verdict ends the gate with blockers and `Next` routes. Review-only requests stop there.
For `direct-repair`, propose a focused repair and affected checks. After the user confirms that step,
complete it outside the gate and report its result before proposing a fresh gate run.
Follow [feature-init's step handoff](feature-init.md#implementation-scope-stop).

## Delivery Receipt (`## Proof Bundle` on disk)

Append the receipt to `spec.md` only at delivery. Never prefill fields. `feature-archive` consumes this
single canonical receipt without requiring attachments. Summarize final evidence here once. Reference
existing logs or prior results as needed. Preserve distinct failures, scope changes and evidence limits
in the record. Layout may vary. Re-read and validate the saved receipt.

- `Verdict`: READY / NEEDS WORK / BLOCKED.
- `Change`: record endpoint-owned output paths. Capture [preflight](#completion-preflight) Git coordinates
  before endpoint writes, without substituting manual lists or hashes. Use
  `git=[base=<commit SHA>; reviewed=<commit SHA>; dirty=no]` for immutable commits or
  `git=[base=<commit SHA>; reviewed=worktree; dirty=yes]` for a dirty tree. Without a first commit,
  record the unavailable baseline here instead of coordinates (`BLOCKED`). Outside Git, list explicit
  reviewed paths and reference the preflight snapshot or state that reuse requires fresh delivery.
- `Checks`: commands, mode (`run` or `same-task reuse`), exit status and concise test totals.
  Retain or reference original reused results. Never report reuse as fresh execution.
- `Reviews`: record L2 and L3 status. READY requires `completed` PASS with verified coverage for each
  applicable review and explicit `N/A` otherwise. Explain `N/A`, `not-run` and `invalidated`.
  File presence or absence cannot exempt a review.
  Record completed verdicts, baselines and actual mode (independent dispatch or main session). Never label
  main-session review independent. Mode affects neither applicability nor eligibility. Reviewer IDs are optional.
  Verify PASS against scope identity and coverage evidence before compaction. Include findings,
  unverified obligations and ambiguities when present.
- `Current truth`: `not-run(non-READY prerequisite)` / no relevant domain doc / aligned / update pending / area unresolved.
- `Open questions`: include only unresolved handoff or release issues. Omit if empty.
- `Next`: for non-READY only, assign each blocker or coherent group its route (`direct-repair`,
  `spec-revise`, `user-decision` or `separate-boundary`). Continue per [Reviewer Execution](#reviewer-execution).
- `Drift`: include only actionable L2 convention suggestions. Omit if empty. Guidance-placement suggestions
  name evidence, proposed root/tier/module/mechanical owner and whether `agents-md-revise` should handle it.
  Persist elsewhere only on explicit user request to revise conventions. Edits require user authorization.

For READY, set or keep only `spec.md`'s top status marker at `已实现`. Non-READY reruns restore
`已确认`. These endpoint updates leave requirements unchanged.

## User handoff

Lead with the actual change against the accepted approach, including material deviations and limitations.
For hands-on assessment, give the shortest useful entry point or example and expected result.
Never invent access or user tests. Report verdict, evidence summary, blockers and next actions.
Link the receipt without inlining it. Limit approval requests to the next step.
For READY, report archive pending. If closure was requested, propose archiving the reviewed feature next.

## Verdict

- `READY` requires passing L1 and all applicable acceptance checks, no current-truth blocker and a complete
  [receipt](#delivery-receipt--proof-bundle-on-disk) meeting its review requirements. Explicitly nonblocking advisories are allowed.
- `NEEDS WORK` covers failed required checks or fixable blocking findings from reviews, acceptance
  verification or current-truth checks.
- `BLOCKED` covers missing required context/spec, environmental or input barriers to required checks,
  incomplete owner-supplied review packages, post-dispatch input drift or missing required reviewer
  dispatch/execution evidence preventing a reliable verdict.

Archive the explicit candidate after the user confirms that step under
[closure authorization](feature-archive.md#closure-authorization). Merge recorded `update pending`
changes during archive. Periodic sweep remains available.

## Gate Health

Use receipt L2/L3/Drift counts. Repeated zero findings signal cost/calibration concerns.
Inspect history only on user request for calibration. Test reviewer sensitivity with the repeatable
[known-bad endpoint smoke](https://github.com/shrekshrek/project-workflow/blob/main/docs/examples/reviewer-mutation-smoke.md).

## Invariants

- Keep historical specs archived and delivery evidence in the canonical receipt.
- `已实现` marks delivery only. Current product behavior may change. Specs ultimately move to
  `docs/specs/changes/archive/` (see [`feature-archive`](feature-archive.md) / [`spec-reconcile`](spec-reconcile.md)).

---
name: feature-init
description: "Plan the behavior and acceptance of one feature, including changes across modules that follow established rules. If multiple features need the same undecided rule, route that decision to Blueprint plan-project. Keep ordinary questions and diagnosis in conversation. Create or reuse a Feature Spec only when acceptance or handoff needs one."
---

# feature-init

After inspection, directly complete an explicitly requested, clearly scoped, standalone low-risk task and report the verification results.

Start all other work read-only. **Trials always require step-by-step confirmation.**
Order steps by dependencies and risks. Propose only the next step. Before each step, explain what you
will do, what it affects, how you will check it, what result you will show and what the user can judge from it.
End the turn with this proposal. Wait for the user's explicit agreement to this step in a later reply
before writing files, running a trial or implementing. Agreement to a business rule settles that choice only.

**When a separate task or correction interrupts the plan**, report its result. If work remains,
briefly name the pending step and how you'll check it, then ask whether to resume.
Respect user pauses, cancellations and changed priorities.

## Use When

Keep questions, diagnosis and discussion conversational. Assess record need on request or during discovery.
Reuse a compatible active record for the same outcome. Create one only for tracked acceptance, handoff, current-truth updates
or material contract/risk protection. Skip it when outcome and acceptance are clear and none applies.
A feature name, several files or multiple implementation steps do not by themselves require a record.

- No record: restoring declared behavior, refactoring internals, testing existing behavior, updating routine
  dependencies or editing internal docs without changing accepted behavior or operational boundaries.
- Record: persistent data changes, observable defaults, limits or errors, new endpoints, permissions or scheduled jobs,
  cross-session handoff, or changes invalidating `docs/specs/`. Trace and synchronize changed durable behavior.

Volume never decides. Even a one-line permission change needs a record. Resolve overlap by durable consequence.

## Inputs

Resolve the explicit target root and applicable `AGENTS.md` before writes.
Never assume the cwd is correct or dirty paths belong to this change.
First read relevant Domain Specs and the selected active Feature Spec by index or filename.
Before starting a separate feature in the same area, check for READY work with pending updates to the
Domain Spec. Suggest archiving it first unless the user sets a different priority.
Preserve accepted decisions, reasons, exclusions and open questions. For unresolved conflicts, ask
which rule governs before drafting. Inspect only needed source and tests. Skip unrelated features
and optional reviewers at intake. Use archives only to trace specific decisions.

### Optional Blueprint context

Without a handoff, continue the normal feature flow. Otherwise start at `manifest.yaml` (usually under
`docs/blueprint/`). Resolve the sole current `ready` handoff in `canonical_files`. Check project, version,
`approved` status, empty blockers and matching `development_authorization`. Use Blueprint's validator with
`<blueprint-root> --handoff <relative-yaml-path>` when available, otherwise check directly.

Before recording or resuming, read current `read_first` files. Resolve slice, decision and contract IDs.
Cite version and relevant IDs. Preserve exclusions, assumptions and grant limits. A draft, stale, unlisted
or conflicting handoff cannot authorize work. Explain mismatches and pause affected work until scope and
authority are clear. `not_granted` permits no development by itself. `granted` never replaces step confirmation.

Pause affected work for conflicts with accepted Blueprint goals, scope, cross-system responsibilities,
authoritative data or trust boundaries, or when safe implementation requires a new project decision on
responsibilities, data authority or trust. Revise the affected Blueprint when present. Otherwise resolve
the decision and recommend revisiting only the affected area as needed. A full Blueprint is optional.
Require authorization before creating upstream files.

Apply the shared planning gap rule even when the first feature or repeated corrections expose the gap.
Keep undocumented feature details, repairs, layout and feature-local scope, architecture or contract changes
in Workflow. Use `spec-revise` for accepted feature contract changes.

## Conversation and discovery

Start with one example of what the user will see or do. Use the user's terms.
Check the project before asking. If a response, interface or location is unknown, say what needs checking.
Never record a guess as a fact or treat approval of the visible result as approval of an implementation.
For choices affecting behavior,
scope, acceptance, risk or cost, explain options and your recommendation in terms the user can judge without
technical knowledge. Weigh correctness, compatibility, maintenance, build and verification costs. Users may
revise decisions anytime. Briefly confirm replacements and affected parties as needed. Explain any proposal
to reopen a settled choice.

For existing data or integrations, propose the smallest usable result first. In that proposal, trace one
example from source through setup or maintenance to what the end user sees. Show before and after,
label synthetic examples and name the decision this informs. If groundwork must come first, explain why
and which usable result will prove it. Avoid empty demos and automatic full builds or E2E.

For a consequential, testable uncertainty, propose a bounded trial with question, inputs and success/failure
criterion. Reuse existing tests, scripts and synthetic fixtures. Perform only the authorized trial. External
calls, private data, paid work and other restricted operations need their own permissions. A trial is not authorization
to implement. If blocked, report the evidence gap and continue permitted analysis. Never invent results or use
synthetic results as production proof.

Record observed results separately from accepted expected behavior. Use contrary evidence to inform the next
decision. Do not rewrite the criterion to make it pass. Settled questions need no trials. Low-level details can wait.

Explain splits for outcomes users can use, accept or revert independently. Recommend an order by value,
dependencies and risk. Let the user choose if unclear. Keep transactions, security behavior and rollout intact.
Explain dependencies and rollback risks. Ignore file counts and technical keywords when deciding scope.

Exclude speculation. Each new [declarable surface](README.md#shared-runtime-conventions) must serve this outcome
and name its actor, owner or consumer. External tracking is never a prerequisite. Creating external items needs separate authorization.

## Record and authorization

### Recording permission

Decide record need independently of verification depth. Avoid LIGHT/FULL or substitute labels.

- `PREVIEW` keeps assessment and discussion free of project writes and implementation changes.
- `APPLY` updates records within the confirmed step. Recording permission alone never authorizes coding. Confirm each development step separately.

### Feature Spec

Default to `docs/specs/changes/<NNN>-<slug>/spec.md` and only that file. Do not precreate empty attachments,
evidence directories, Domain Specs or indexes. Use the [feature materializer](../../scripts/materialize-feature-artifact.cjs)
with `--target`, `--number` and `--slug` for no-clobber, [NNN numbering](README.md#shared-runtime-conventions)
and symlink safety. Confirm requests above the next number. Never reuse an older or occupied number under another slug.

An active feature uses `spec.md` as its accepted Feature Spec. State the change, limits and exclusions once.
Keep proposals out of agreed scope and acceptance until accepted. Check each expected outcome against
the user's words or an accepted rule. Give independently checkable examples with the action, result and check.
Cite applicable unchanged Blueprint decisions, current truth and ADRs by reference.
In acceptance examples, reference the module rules for existing behavior at risk.
For user-facing changes, check what the user sees and can do. A helper's return value alone cannot prove that.
For new or explicitly reorganized records, use the template's four level-two headings in order, skipping empty
sections. Use level three for domain topics. Vary only for explicit user/project conventions or concrete content
or navigation needs. Never reformat readable records for consistency or reject actionable ones over headings.
Follow the [writing rules](#document-updates-and-context).

Keep short designs in spec. Split supporting content when it materially helps reading or handoff. If a choice
needs separate review, create or reuse a linked `design.md` before dependent implementation. Show the proposed
path and open choices, tracing a case across workflows for ownership, permissions or recovery as needed.
An explicit request for a separate handoff document qualifies. Link to acceptance in spec and shared rules
at their source. Add settings only for current consumers needing different values.
Use existing test locations. Long reproducible trials may live separately with conclusions and references in spec.

Supporting notes cannot own acceptance or delivery status. Leave `READY`, the `feature-done` receipt and its
location, status writes and archive eligibility to lifecycle actions. Avoid duplicating them as checklist items.
Archived directories remain history outside active execution.

## Execution preview

Use read-only inspection to ground the proposal. For data, permissions or automatic behavior, trace one
concrete case: who acts on which data, who else is affected and what happens on failure. Explain what
already works, what will change and what remains uncertain. If a check would resolve an uncertainty,
say what its result would help the user decide. Use a diagram when helpful.

Explain which checks help choose the approach, which guide implementation and which verify delivery.
Do not require every planned check before coding. For a materially long, paid, external, opaque,
high-volume or restart-costly run, give a short execution envelope before starting:

- What question the run answers, what it covers and what it leaves out.
- Known units/calls/rounds, estimated duration and uncertainty, and any external cost or permission.
- How progress can be observed, partial-result persistence, and what failure or restart would lose or repeat.
- When to stop, and the smallest useful canary or sample alternative.

## Document updates and context

Explain who does what, outcomes and failures plainly. Keep precise interfaces, fields, permissions,
reproduction conditions, acceptance criteria and sources. Expand only what readers need to decide,
implement, verify or maintain. Avoid filler, empty files, length quotas and cosmetic splits.

Answer the current question first. Batch writeback at conclusions, before implementation or at handoff.
Save a short supported summary earlier if a long discussion risks losing a decision. Preserve accepted
decisions and reasons, exclusions, unresolved questions, permission limits and the next action. Avoid copying
transcripts or logs, promoting assumptions or dropping relevant reasons for rejecting alternatives.

On resume, read the accepted record, unfinished work and necessary linked evidence. Do not restart planning,
reload all guidance or history, or clear the session merely because a document changed. Cite non-obvious
interpretations of external information, conflicts and superseding decisions. Use stable references and dates
where useful. Avoid duplicate source rows. Keep routine creation details and skipped-review explanations in
the response or execution log.

Make current requirements, permissions, acceptance, status and next action clear without reconstructing revision history.
Update affected sections in place. Replace obsolete plans and progress with dated reasons and evidence references.
Preserve failures and evidence applicability. Give each rule one owner. Check links from the referring file.
Preserve [receipt history](feature-done.md#receipt-history) when reopening delivery.

## Implementation Scope Stop

Within the confirmed step, handle implementation details, related tests and ordinary repairs together. Record only details useful to later work. Do not require all tasks to be known upfront.

If new evidence changes the agreed step or its effects, pause the affected work. Explain what changed
and propose a revised step for agreement.

After confirmation, use [`spec-revise`](spec-revise.md) when the change revises an accepted record. Update
a draft in place. For work without a record, reassess the [record criteria](#use-when) against the new scope.
Preserve unaffected decisions and evidence. A correction permits work within the current authorized step only.
A failed test with unchanged requirements calls for implementation repair, not changed expectations.
Prioritize finishing the agreed goal and resolving its blockers. Recommend deferring independent improvements
unless the user changes priorities. Create a successor or child only on request. Never create a backlog automatically.

During long runs, report milestones, delays or blockers that affect decisions. If exact progress is unavailable,
say so up front and explain what stopping would lose. Use only counts or milestones you can verify.
For a mid-step status question, check the latest progress, answer briefly and continue only the confirmed step.

After each step, show the result and evidence with one example. Explain any gap from agreed behavior and its effect.
If work remains toward the agreed goal, briefly say what comes next, how you'll check it and what the user will see.
End the turn there, even when checks pass. Start the proposed next step only when the user agrees to it.
An acknowledgment of the result, a status question or silence leaves the work paused.
After closure, respond to simple assent, even if repeated, only by confirming completion.

During implementation or post-gate repair, pause if fixes keep cycling without converging, cause a regression
or expose conflicting rules. Check for a shared cause against the agreed behavior and evidence.
When durable rules are scattered, undocumented or repeatedly broken, suggest recording verified behavior
in the existing Domain Spec (`docs/specs/<area>.md`) or creating one if missing.
For recurring risks, suggest adding or updating representative regression scenarios and expected outcomes in that spec.
Explain the problem and recommended next step, then wait for the user's decision.
Keep valid evidence and rerun affected checks and their dependents after repair.

## Readiness and conditional guidance

Use [`spec-quality-check`](spec-quality-check.md) to check whether requirements are ready to implement, without demanding file sets or
repeating a completed check on unchanged inputs. Independent review is conditional on risk or an explicit
request, not record size. For real architecture/ownership changes, read only the applicable
[architecture guidance](../architecture-design.md). A durable convention-placement decision uses the
[Guidance Placement Contract](agents-md-revise.md#guidance-placement-contract); ordinary changes skip it.
Create an ADR only for architecture/module boundaries, durable cross-feature technical decisions or superseding an ADR.

Normalize accepted material decisions and explicit supersessions before drafting. Use a compact source trace.
Dispatch a fresh [decision-completeness auditor](../reviewers/decision-completeness-auditor.md#dispatch-boundary) only for an
unconfirmed material choice or conflicting/weak evidence under its dispatch boundary. Directly traceable
values do not need another reviewer. Applicable dispatch follows the shared
[reviewer execution contract](../reviewers/README.md#reviewer-execution-contract); missing required evidence
blocks a reliable handoff, not permission to invent the decision.

## Verification

- Before implementation, use existing evidence or the smallest bounded trial needed for a consequential
  decision. Use E2E only when it is the smallest reliable baseline, reproduction or decision evidence.
- During implementation, focus on the changed boundary. When possible, reproduce the failure and keep
  the case as a regression test. Recheck prior fixes at risk and cases that should give the opposite result.
  Trace the shortest user flow only when it adds a distinct signal.
- Before delivery, let accepted obligations, actual scope and project/release conventions select the necessary
  acceptance, integration, E2E, regression and risk-specific evidence.

Follow [verification escalation](README.md#shared-runtime-conventions).
A necessary lower-cost failure stops unrelated costlier expansion except for diagnosis or a requested full sweep.
READY still requires every applicable delivery obligation. Change expectations only for confirmed behavior changes.
Stop adjusting once agreed criteria are met. Allowed variation and optional improvements are not failures.

## Outputs and validation

Flag remaining uncertainties. Omit skill names and workflow rules unless asked or needed for a decision.
Link any record created or reused. Before handoff, verify the target, no-clobber, decision sources, agreed constraints,
exclusions and actionable acceptance criteria.
Distinguish executed tests from planned tests and static fixtures.

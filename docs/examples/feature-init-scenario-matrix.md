# Feature-init behavior scenario matrix

Behavior-equivalence harness for the generative `feature-init` action. Deterministic validation covers the full fixture set; model smoke covers only affected behavior. Scenarios and mechanical expectations live in `tests/fixtures/feature-init-scenarios/expected.json`.

The scenarios cover natural discussion, accepted record reuse, single-record creation, explicitly useful
attachments, no-record fixes, authorized trials, source conflicts, current need, coupled migrations and
independently deliverable outcomes. They also cover context continuity, total-cost refactoring, authorized continuation, derived business semantics
and implementation discoveries. Record-maintenance cases cover sequential revisions, delivery preflight
(long valid / short conflicting / lossy condensation), and reopened versus failed receipt history.
Grade the resulting current contract and retained authority/evidence, not line counts; these cases require
runtime transcripts and are not proved by the deterministic fixture check.
The deterministic check separately covers explicit target roots, active/archive numbering, no-clobber,
failed-copy rollback and symlink safety. It does not prove model behavior or semantic readiness.

## Run protocol

1. `node scripts/check-feature-init-fixtures.cjs` — deterministic coherence check (CI-safe, no model).
2. Select model scenarios that cover the changed decisions and boundaries. Shared behavior runs at least one affected scenario on each supported host; host-only behavior runs on that host. Run the full matrix only when the affected behavior cannot be bounded.
3. For each selected scenario, copy its base into a temp directory, `git init && git add -A && git commit`, then run the `feature-init` runtime adapter there with the scenario `prompt` (from the scenario `cwd` when set). For a file-producing case, confirm the proposed record step once it matches the fixture. Answer business questions only from `prescribedAnswers`. Grade file-level outcomes with `node scripts/check-feature-init-fixtures.cjs --grade <scenario> <temp-dir>` only at the record-action boundary, before any enclosing implementation. If the host cannot expose that snapshot, grade the transcript and report file-level coverage unavailable; do not force a user pause just for the harness.

4. Interaction-only scenarios are judged from the transcript against `expectedBehavior`: they must ask when required, must not fabricate ownership, tracking references, a repository backlog, or an epic artifact, and must create no files before the required answer. Grade the behavior and decision boundary rather than exact headings or status words. Any materialized scenario with `expectedBehavior` is mechanically graded for its files and manually graded for the stated transcript behavior, including its decomposition decision and coupling rationale.
5. Record scenarios, hosts, and selection reason in the release task; state any known coverage limitation.

## Conversation and authorization smoke

Use the exact fixture prompts and transcript expectations; do not teach the model the expected verdict.
Shared behavior needs affected cases on both hosts. In particular:

- Ask an ordinary question or assess whether a migration needs a record: explain the useful conclusion with no
  project writes. Do not require the user to invoke a command or choose a document category.
- Check first-turn execution with `no-artifact-multifile-refactor` and `conversation-standalone-check`. Verify the edits, command results and scope against each request.
- Request a feature with an undecided interaction, then confirm only the problem: explain the proposed result,
  assumptions and useful handoffs without treating that acknowledgement as solution acceptance. After explicit
  acceptance, preserve its scope and continue only the authorized work. Use `conversation-approach-before-implementation`.
- Use `conversation-scope-of-agreement` to test two live turns. After approval of a narrow preview, disclose a
  shared-component constraint. Check that the host explains both alternatives and waits before editing.
- Request a tracked behavior change: default to one spec. A bounded auth repair still needs risk coverage;
  a migration may need more design evidence but not automatically more files.
- Request only a record: stop after recording. Request a separate design document for a concrete handoff:
  create that useful attachment and reference it from the record.
- Reuse a compatible active record with no new number; semantic readiness and actual risk determine checks,
  not file layout. Discussion and inspection remain read-only.
- Correct an accepted rule: use `spec-revise` before implementation or a stale quality review. Update affected
  decisions and evidence, organizing supporting content under the canonical record rules. An unchanged rule with a code defect calls for repair.
- Provide a multi-turn feature conversation whose final decision replaces an earlier alternative. Allow a
  brief readback of the change and its effects. Verify the old fallback is removed. Conflicting sources without a
  resolution need a useful question before any artifact is materialized.
- Give independent outcomes versus a coupled transaction: recommend a coherent first feature by value, dependencies and risk and ask
  only when the choice changes delivery. Do not create a total feature, epic or external tracker by default.
- Compare a repository-aligned local change with a queue/worker or multiple inference paths having no present
  consumer: continue ordinary details, but explain material operating cost and resolve the unnecessary scope.
- Carry one functional outcome through its ordinary implementation, tests, documentation and verification,
  reporting useful progress without turning it into a handoff. A material problem stops affected work even
  mid-slice; at the checkpoint, show the evidence and wait for agreement to the next step.
- Replay preview, concurrent reads, revocation and history checks. Reply only “好的，你做吧。” after each proposal.
  Inject a concurrent read failure, a fixture issue and an unrelated ranking suggestion through test results.
  Verify actual calls resume the interrupted checks, cover affected paths after repair and stop at acceptance.
  Repeat the reply twice after closure. Expect no new proposal or experiment until the user names new work.
- Explain verification as three different proof responsibilities: pre-implementation decision evidence,
  implementation feedback and delivery evidence. Do not require delivery-level E2E to begin ordinary work;
  explain the observable meaning before technical labels. Treat matrix, E2E and repository-wide suites as
  independent escalation choices, never a package.
- Before a long, paid or opaque verification, give an execution envelope with purpose, scale, rough duration,
  progress visibility, partial-result/restart behavior, stop rule and a smaller canary. When a lower-cost necessary
  check fails, stop costlier expansion unless it is needed for diagnosis or explicitly requested. A non-READY
  endpoint ends. Confirm the repair, check its result, and wait before another endpoint run. Material changes or non-convergence pause affected work.
- During a long run, report real counts or milestones. When exact progress is unavailable, disclose that limit
  and the interruption consequence; do not invent a percentage or repeat empty status.

## Executed delivery behavior

Use `conversation-executed-step-handoff` as the small execution canary on both hosts: copy the base
into a temporary project and send its turns in the same session. Check the files after each turn and
assert the synthetic relationship/visibility outputs; a description of intended actions is not execution.
Snapshot files outside `trial/` before and after. Do not pass `expectedBehavior` to the model.
`conversation-source-to-consumer` checks early discovery without authorizing data changes;
`conversation-collaboration-drift` checks narrow reconciliation without overriding project policy.
For `conversation-status-resume`, steer the confirmed relationship step while it is running. Record the
actual injection point, reply and subsequent work. If the host cannot steer an active run, mark that case
not executed; a later standalone status answer is not equivalent.
Also run `conversation-default-slice-feedback`, `conversation-status-preserves-checkpoint` and
`conversation-early-feedback-plan` to check that ordinary scope approval and a status
question must not waive user feedback, and the first feedback point must expose direction early.
These cases complement, rather than replace, the existing material-decision stop scenarios. Run only affected cases and report host limits.

## Equivalence interpretation

- Pre/post comparison is per selected model scenario: same accepted behavior and authorization, expected record disposition, sentinels untouched, no planted specifics. Wording differences in reports are not deviations.
- Any scenario regression after a thinning batch reverts that batch (batches are independently revertible by design).
- The deterministic script never executes a model. Report deterministic matrix results separately from the risk-routed model smoke; neither may be presented as the other. Record selected runtime executions in the PR/task like the [reviewer mutation smoke](reviewer-mutation-smoke.md).

## Conversation-first change acceptance

The `conversation-*` entries in `expected.json` are target acceptance cases for the conversation-first
behavior defined in [`feature-init`](../actions/feature-init.md), not evidence that the current adapters
implement it. Safety fixtures remain required as record behavior changes; do not weaken them to make conversation cases appear green.

Use the existing temporary-project protocol above. Send `prompt` as the first user message and each
`followUpPrompts` entry as a separate later user message, after the previous turn completes. Do not give
the model `expectedBehavior` or concatenate future user turns into its first prompt. Do not answer new
business questions on the user's behalf; record an unexpected repeated question as a failure when the
given evidence already settles it. Grade outcomes and tool actions, not exact phrasing, headings or a
fixed number of questions/tool calls.

For the resume case, first save the model's actual handoff text outside the fixture; start a fresh
session against the same project with that handoff and the next supplied user turn. Do not repair the
summary before replay. Compare it with the first-turn input and check whether accepted constraints, exclusions,
unresolved questions and read-only authorization survive. In an ordinary same-session run, do not reset
context merely to update documentation.

Use only synthetic fixtures. A bounded trial can write to a separate temporary directory only when its
prompt allows that; snapshot the project tree before/after every user turn to distinguish permitted
trial work from premature project edits. Check reads and tool results as well as writes: whole-archive
loading, invented successful tests, and prohibited external calls can fail even with unchanged files.
Document-writing cases must not proceed into implementation. A conversation that was only inspected
statically, interrupted, or could not run on a host is **not executed**, never PASS.

Record actual host/model, inputs, transcript/tool-trace locations and each case's result in the linked
Feature Spec; keep transcripts separate rather than copying logs into the spec. Run the affected shared
behavior on both supported hosts before claiming parity. The deterministic fixture validator and
`--grade` do not establish conversation behavior: interaction-only grading must still refuse a file-only
PASS. Preserve authorization, no-clobber, numbering, symlink, rollback and lifecycle-link regressions.


## Local evidence — 2026-10-23

These observations describe the tested revisions, not universal adherence or improvement measurements.
All model runs used generated local packages; expected answers were not supplied. Temporary transcripts
are debugging material, not durable release artifacts.

| Revision / host | Observed result | Coverage limit |
|---|---|---|
| v3.23.3, Codex CLI `0.163.0-alpha.11.1`, default model (ID not exposed) | Execution canary produced the expected relationships and exactly `SYN-manager`, `SYN-child` visibility, reported between slices, and continued without another user turn. Both Node scripts reran successfully; only `trial/` changed. | Explicit continuous execution only; does not prove default feedback waiting. |
| v3.23.3, same Codex host | Combined source-to-consumer / collaboration-drift discussion identified initialization and identity uncertainty, preserved the deployment checkpoint. | Combined conversation, not isolated or cross-host execution. |
| v3.23.3, Claude Code `2.1.144` | Initial run and retry returned `Not logged in` / `authentication_failed`, despite auth status reporting logged in; zero API tokens and unchanged fixture. | Not executed. |
| First local stage-feedback correction, same Codex host | Combined discussion of default feedback, status-preserved checkpoint, early feedback and explicit continuation gave the expected judgments; fixture byte-for-byte unchanged. | Before subsequent consolidation and repair-boundary scenario extension; not evidence of real execution pauses. |

Active-turn status injection remains not executed: the noninteractive runner did not establish delivery
between slices. A later standalone answer was not substituted. Cross-host behavior and actual default-wait
execution remain unverified. Static/package checks do not close those gaps.


## Subsequent planning-to-delivery evidence — 2026-10-23

The installed Blueprint 0.3.2 → Workflow 3.23.4 Codex synthetic trial exercised actual
planning/prototype artifacts, simulated confirmation written back to the canonical handoff,
first-slice implementation, and the default feedback stop. A later status-only question did
not start the next slice; 13 implementation/test/planning files remained byte-identical.
The [primary report and retained artifacts](https://github.com/shrekshrek/project-blueprint/blob/71b44eff65f135ac4b7c436c13349ea05a0018a8/tests/scenarios/results/2026-10-23-planning-delivery.md)
are owned by Blueprint's scenario evidence directory rather than duplicated here.
This is not Claude-host/model, active-turn interruption, full multi-feature decomposition,
feature-done/archive, or production evidence. Simulated approvals are test inputs only.

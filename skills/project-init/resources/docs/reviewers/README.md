# Reviewer specs

| Reviewer | Purpose |
|---|---|
| [`agents-md-reviewer`](agents-md-reviewer.md) | L2 project-convention compliance review |
| [`spec-reviewer`](spec-reviewer.md) | L3 implementation-vs-accepted-feature compliance review |
| [`spec-quality-reviewer`](spec-quality-reviewer.md) | Check requirement sources and readiness to implement; check architecture when applicable |
| [`decision-completeness-auditor`](decision-completeness-auditor.md) | Check sources for generated decisions |
| [`tech-researcher`](tech-researcher.md) | stack/library/tool choice research |
| [`codebase-explorer`](codebase-explorer.md) | existing-codebase structure survey |

Maintain each reviewer’s method here. Actions link to the relevant role at its dispatch boundary.

## Reviewer execution contract

Only the calling action can mark a role `N/A`, and only when the role is inapplicable.
If a prerequisite prevents an applicable review, record `not-run` and the reason. The action determines
the gate verdict from the failed or unavailable prerequisite.

Dispatch a fresh independent reviewer whenever possible. If the host cannot dispatch the role, use the
main session under the same read-only role contract and evidence. Invoking the owning action requires
no extra workflow confirmation. Host security approvals still apply.

Parallel and sequential reviews follow the same role, input, evidence and verdict rules.
Use only final reports after all applicable work, never progress updates.
If required input or evidence is missing or unreadable after dispatch, return the role's terminal failure
report immediately (`UNRELIABLE` for roles that define it). Do not ask for or wait for supplemental input.

Each review evaluates one stable owner-supplied snapshot. After relevant implementation or artifact changes,
review again. Only unchanged mechanical evidence may be reused under the owning action's L1 rules.

Record enough execution evidence to show which role completed, or why an applicable review did not complete.
An incomplete required review blocks the gate in any mode. For staged decisions in `project-personalize`,
`agents-md-revise` and `spec-revise`, report `Reviewer execution` with role, mode, status and observed reason.
Missing required execution evidence blocks applying any edits.
When runtime or transport failure prevents a terminal result, the owning action may make exactly one fresh
execution fallback under the same role contract. Use another independent reviewer when available, otherwise the
main session. Execution fallback applies only when no terminal result exists.

Use caller-supplied results. Do not run, repeat or add mechanical checks unless the role explicitly
requires them. Each evidence entry identifies the mapped requirement, rule or coverage area,
command/assertion, execution mode (`run` or `same-task reuse` for L1), result, inputs covered,
applicable totals and original reference. A complete package documenting failure or an explicit
verification gap supports a finding under the role's verdict rules.

Reviewers are read-only and report in the caller’s language. The owning action controls any repair or later review cycle.

## Delivery review coverage

L2 and L3 use the [execution contract](#reviewer-execution-contract) and the caller's changed paths,
deriving them from the supplied Git or non-Git scope only if absent. Start with each changed path's diff, including
deleted and renamed paths. Use read-only Git and search. Expand to surrounding code, dependencies or
whole files only when needed, including file-wide and presence/absence checks.

Classify rules or requirements as `single` or `distributed`. Identify and check every applicable location.
Explain unavoidable sampling. Any unassessed required path or item makes the review `UNRELIABLE`.
Identify the unassessed scope or missing input in the failure report.
Report verdict, scope identity, coverage (`complete` or concrete gaps), ambiguities and cited findings.
`PASS` requires complete coverage. Any blocking finding or blocking ambiguity prevents a pass.
Omit exhaustive inventories on a clean pass.
For `NEEDS WORK`, cite only the paths and applicable rules or requirements behind findings.

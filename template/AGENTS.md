# Project Working Agreement

This file is the cross-tool source of truth for working in this repository. Keep it short and replace deferred entries when repository evidence exists.

## Commands

- Build: deferred until repository evidence defines it.
- Test: deferred until repository evidence defines it.
- Lint/type checks: deferred until repository evidence defines them.

## Project Structure

- Source paths: deferred until repository evidence exists.
- Test paths: deferred until repository evidence exists.
- Persistent product truth: `docs/specs/`.
- Active tracked changes: `docs/specs/changes/`.
- Durable architecture decisions: `docs/adr/`.

## Change Workflow

- After inspection, directly complete an explicitly requested, clearly scoped, standalone low-risk task and report the verification results.
- For trials and other development, propose one step and its visible result. Wait for the user to agree, then complete that step and report back. Wait again before the next step. Use bounded, authorized trials for consequential unknowns. Separate observations from agreed expectations.
- Handle ordinary details within the step. If it changes, pause, explain the impact and agree on a revision. Update accepted records through `spec-revise`.
- Use `feature-init` for tracked acceptance, handoff, durable changes or material risk. Reuse an active Feature Spec or start one (`spec.md`). For a local fix restoring agreed behavior without those needs, skip the record and report checks.
- Read Domain Specs (`docs/specs/<area>.md`) for current rules and the active Feature Spec for changes. Exclude `docs/specs/changes/archive/` from current-state searches. Use it for history. Keep shared plans in Blueprint, design details in `spec.md` or `design.md` and architecture rationale in ADRs.
- Batch edits at conclusions, before implementation and at handoff. Update in place, condense superseded text and preserve decisions, exclusions, permissions and evidence limits. Avoid bookkeeping interruptions or context resets.
- Link existing diagrams or embed new ones at their owner. For interactive HTML, clickable nodes or traceable paths use Archify if installed. Generate and validate standalone diagrams outside the project in a temporary directory, then put HTML and editable source beside the owner and link relatively.

## Working Rules

- Read this file and any nearer nested `AGENTS.md` before editing.
- Preserve unrelated user changes.
- Prefer existing project commands and conventions over invented defaults.
- Keep generated files and historical artifacts unchanged unless the task explicitly targets them.
- Keep solutions simple. Weigh correctness, compatibility, maintenance, implementation and verification costs. A refactor can be simpler than a patch. Stay in scope and use `feature-init` for material tradeoffs.
- When domain boundaries are clear, prefer organizing modules by domain. Keep behavior with its owning module and use public interfaces. For domain-rich work, align terminology across specs, code, APIs and tests.
- Keep project-wide rules at root and shared tier rules at that tier. Add nested `AGENTS.md` only for durable subtree differences costly or unsafe to infer. State only differences. Skip temporary or cosmetic guidance. Prefer specs, ADRs or mechanical checks where they own the decision. Adopted `CLAUDE.md` aliases contain exactly `@AGENTS.md` and one newline.

## Verification

- Match checks and independent review to actual risk and project requirements, regardless of document count. Reuse clear tests and consolidate duplicates. Retire obsolete expectations, retaining regression coverage. Fix code when agreed behavior is unchanged.
- Focus on the changed boundary during implementation. Update docs before final checks. Cover accepted behavior, actual changes, shared impact and project/release requirements. Run each unchanged check once, reusing broader evidence that covers it.
- Start with the cheapest useful evidence. A blocking failure stops unrelated expensive checks. Matrix, E2E and repository-wide suites are independent options, not a package. Expand only for remaining risk or an applicable requirement.
- Before a long, paid, external, opaque, high-volume or restart-costly run, explain scale, cost, permissions, observable progress and restart consequences. Prefer a small canary when sufficient. Report observable facts and cite evidence for unavailable checks.

## Boundaries

- Do not add secrets, credentials, or private data.
- Do not claim a check ran when it did not.
- Do not use destructive version-control commands without explicit approval.

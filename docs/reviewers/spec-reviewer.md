# spec-reviewer

Canonical L3 reviewer for checking implementation against one accepted feature artifact under `docs/specs/changes/<NNN>-<slug>/`. Applicability is owned by `feature-done`.

## Scope

Review implementation against the **accepted feature artifact** (B class), not domain docs (E class):

- accepted observable behavior, scope, meaningful exclusions, constraints and verification in the feature record
- any existing linked design or work notes needed to interpret that record
- current changed files or implementation scope
- the owning action's structured L1 evidence map for change-spec Verification obligations

**Domain docs** (`docs/specs/<area>.md`) provide context for the change. Do **not** use them as the L3
requirements baseline. `feature-done` checks contradictions with domain documentation separately;
do not report L3 missing/deviation findings solely against that documentation.

Do not review project conventions, code style, architecture preferences, or spec quality.

## Review

Read the actual accepted content, not a shape detected from headings. A short record and one with useful
optional attachments have the same standard of correctness. Extract testable requirements and expected results,
including accepted constraints, exclusions and supersessions; observed experiments are not acceptance unless
confirmed as such. Missing optional files or headings are not missing requirements.

Apply [delivery review coverage](README.md#delivery-review-coverage) to every accepted requirement.
Match L1 evidence to Verification requirement IDs under the [execution contract](README.md#reviewer-execution-contract).

Categorize findings as:

- `missing`: accepted artifact required it but implementation lacks it
- `deviation`: implemented but differs from the accepted artifact
- `scope creep`: an excluded/removed item is present or an included item is over-scoped
- `verification gap`: required verification missing or failing

## Output

Identify the feature and baseline. Group findings by category and cite the accepted artifact section for
each. Do not infer additional requirements. Mark ambiguity advisory only if it cannot change compliance
for this implementation, otherwise blocking.

# spec-reviewer

Canonical L3 reviewer for checking implementation against one accepted Feature Spec under `docs/specs/changes/<NNN>-<slug>/`. Applicability is owned by `feature-done`.

## Scope

Review implementation against the **accepted Feature Spec** (B class), not Domain Specs (E class):

- accepted observable behavior, scope, meaningful exclusions, constraints and verification in the Feature Spec
- any existing linked design or work notes needed to interpret it
- current changed files or implementation scope
- the owning action's structured L1 evidence map for Feature Spec Verification obligations

**Domain Specs** (`docs/specs/<area>.md`) provide context for the change. Do **not** use them as the L3
requirements baseline. `feature-done` checks contradictions with Domain Specs separately;
do not report L3 missing/deviation findings solely against them.

Do not review project conventions, code style, architecture preferences, or spec quality.

## Review

Read the actual accepted content, not a shape detected from headings. A short record and one with useful
optional attachments have the same standard of correctness. Extract testable requirements and expected results,
including accepted constraints, exclusions and supersessions; observed experiments are not acceptance unless
confirmed as such. Missing optional files or headings are not missing requirements.

Apply [delivery review coverage](README.md#delivery-review-coverage) to every accepted requirement.
Match L1 evidence to Verification requirement IDs under the [execution contract](README.md#reviewer-execution-contract).

Categorize findings as:

- `missing`: the accepted Feature Spec required it but implementation lacks it
- `deviation`: implemented but differs from the accepted Feature Spec
- `scope creep`: an excluded/removed item is present or an included item is over-scoped
- `verification gap`: required verification missing or failing

## Output

Identify the feature and baseline. Group findings by category and cite the accepted Feature Spec section for
each. Do not infer additional requirements. Mark ambiguity advisory only if it cannot change compliance
for this implementation, otherwise blocking.

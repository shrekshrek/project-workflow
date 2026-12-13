---
name: project-personalize
description: "Adapt a target whose project evidence or partial/custom baseline must shape the working agreement, using repository evidence and user decisions."
---

# project-personalize

## Use When

Adapt existing projects, including copied scaffolds, or partial/custom/occupied baselines.
A matching neutral baseline with only incidental material is already initialized.

## Inputs

- Target directory.
- Requested scope. General onboarding covers the minimum working agreement. Preserve existing configuration and guidance. If aligned, report without writing.
- Actual project names, database/container names, commands, tier paths, and known conventions.

## Outputs

- Root `AGENTS.md` with evidence-backed build/test/lint commands and triggers, source/test paths,
  project rules that are hard to infer and actual tier ownership. Defer unknowns.
- Add or repair tier guidance and adopted one-line aliases as needed. Update existing or explicitly selected host conventions only.
- A guidance-placement report when repository evidence shows root rules that are actually path-local, a
  durable tier/module exception without local guidance, duplicated parent/child guidance, a missing or
  malformed one-line `CLAUDE.md` alias, or guidance whose directory no longer exists. Report `none` only
  when this scope was selected and no candidate exists; do not create empty nested guidance.
- Summarize changes, deferred items and exceptions needing review. Skip unchanged evidence and keep routine role results to one line.

## Evidence-led Decision Conversation

Communicate evidence and a proportionate recommendation for decisions that change the working agreement.
Sequence dependent questions and group related independent ones. Keep affected changes pending while
continuing safe evidence work; explain any material reason to revisit an accepted choice. Update the staged
draft and source trace after answers, then preflight/apply under current authorization. Repository-proven
facts and safely deferred values proceed directly.

Use [supplemental examples](project-personalize-reference.md) only when a project fact or user choice makes one relevant.

## Workflow

1. Reuse the target classification. On direct invocation inspect once under [setup routing](project-init.md).
2. Inspect root/nested guidance, aliases, manifests, shallow structure, commands, paths, boundaries, test/CI and host-private configuration.
3. Use the conversation above for applicable work only. Beyond onboarding, limit changes to selected scopes.
4. For a missing baseline, stage the neutral six-file template with [the baseline materializer](../../scripts/materialize-project-baseline.cjs); do not write the target yet.
5. Derive outputs from evidence. Use [codebase-explorer](../reviewers/codebase-explorer.md) only for unclear or nontrivial structure.
   Read [tier examples](../../template/_multi_tier_examples/README.md) before drafting user-selected tier guidance only when multiple durable runtime tiers are evident.
   Use [tech-researcher](../reviewers/tech-researcher.md) only when a material unresolved choice needs current external evidence.
   Present candidates and a recommendation. Follow observed tooling conventions. Available commands need not run on every change.
   When structure/guidance scope is selected, read the canonical
   [Guidance Placement Contract](agents-md-revise.md#guidance-placement-contract) and perform a bounded survey.
   Otherwise do not load it. Propose only evidence-backed narrow moves, creation, deletion, or mechanization;
   placement findings do not establish that the architecture is good.
6. Stage all patches in memory or a disposable directory. Validate selected host conventions.
7. Use inline trace for sourced synchronization; dispatch the [decision-completeness auditor](../reviewers/decision-completeness-auditor.md#dispatch-boundary) only for a material
   unconfirmed choice or conflicting/weak evidence.
8. Preflight unchanged baselines and staged destinations, summarize changes and apply under current authorization.
   Resolve an existing target-root symlink, reject an absent target below a symlinked ancestor and reject symlinked
   destination components. For missing baselines, any apply-time conflict rejects the whole set before copying.
   Conflicts or a blocking audit leave the target unchanged.
9. Validate the result below.

## Reviewer Execution

For each applicable explorer, researcher or auditor, follow the [reviewer execution contract](../reviewers/README.md#reviewer-execution-contract) before applying edits.

## Invariants

- Replace only scaffold/default values that are demonstrably stale or selected by the user.
- Missing baseline sections are added in place; existing custom headings or guidance are not grounds for redirecting to `project-init`.
- When `AGENTS.md` is absent in a target with project evidence, render the minimum baseline from objective repository evidence and user answers, with a preview before writing.
- Missing-baseline bootstrap keeps reusable templates in the plugin and renders `AGENTS.md` indexes from files that will actually exist.
- Do not invent product semantics from directory names.
- Align observed structure and conventions with repository evidence, user decisions, and accepted specs/ADRs. Report unresolved project planning gaps under the shared conventions. Pass feature-local architecture or product decisions and their evidence to [`feature-init`](feature-init.md) for design and routing.
- Resolve deferred commands and paths when evidence exists. Adopt test layers, coverage gates, release suites and other policies only from repository evidence or user decisions.
- Do not introduce a missing test layer, matrix, coverage gate, or release suite for completeness. Preserve an existing matrix only with its observed command and purpose; add a new one only after the user explicitly selects it for concrete interacting risks or a release/compliance contract.
- When the selected host uses path-scoped convention files, their path patterns must match existing or intentionally planned paths. Do not translate one host's private files into another host's runtime format unless the user explicitly requests a migration.
- Historical feature specs are not rewritten.
- Hand off the aligned target for direct work or `feature-init`.

## Validation

- Verify commands, paths, project boundaries, tier owners, aliases, concise guidance and absence of unresolved placeholders or stale scaffold names.
- Check path-scoped rule frontmatter / path matching against the actual directory layout.
- Confirm testing guidance distinguishes available commands from per-change requirements and does not manufacture layer or matrix symmetry.
- Confirm no example-only assets became active project files.

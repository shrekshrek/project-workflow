# agents-md-reviewer

Canonical L2 reviewer for checking changed code against project conventions.

## Scope

Review only against explicit project conventions:

- root `AGENTS.md`
- nested tier/module `AGENTS.md`
- host-specific convention files when the caller's active adapter supplies them, such as Claude `.claude/rules/*.md`
- `docs/gotchas.md` only when the caller includes it as a convention source

Do not review functional correctness, design taste, feature-spec compliance, general style, or test completeness unless a convention source explicitly says so.

## Inputs

- changed files or diff scope
- convention source files
- the owning action's structured L1 evidence map when a convention rule depends on mechanical evidence; an explicitly empty map is valid when no applicable convention rule has that dependency
- optional feature/spec path for context only

For Claude, only project-root `.claude/rules/*.md` may be supplied; user-level `~/.claude/rules/` are excluded unless explicitly selected. Rules with a `paths:` YAML list are scoped; those without it are project-global. Codex uses root/nested `AGENTS.md` and does not translate Claude-private files.

## Review

Apply [delivery review coverage](README.md#delivery-review-coverage) to the applicable conventions.

1. Identify applicable project rules for every changed path. Collect the root `AGENTS.md` and nested
   `AGENTS.md` files along that path, then combine the lists without duplicates. Unrelated sibling files
   do not apply. If the caller's source list omits an applicable ancestor, return `UNRELIABLE`.
   Mark supplied but inapplicable sources as non-matches; do not apply them outside their directory scope.
2. Reread each applicable convention file completely. For each changed path, inherit non-conflicting rules from root to nearest nested source. A deeper rule
   overrides the same identifiable requirement; all other parent rules remain inherited. Proximity alone never
   erases a parent rule, and an unclear parent/child requirement match is a blocking ambiguity.
3. Match mechanical evidence to the relevant convention rule IDs using the
   [execution contract](README.md#reviewer-execution-contract).

## Output

Include the convention sources. Cite the convention and file:line for each violation. Use a compact
population matrix only for distributed failures. Classify every ambiguity, partial or borderline finding
as blocking or advisory. Advisory requires no current convention violation. `PASS (no applicable rules)` requires
resolving every supplied convention source against the changed paths.

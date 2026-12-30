---
name: feature-archive
description: "Close READY features by merging durable conclusions into current truth and archiving approved feature directories."
---

# feature-archive

## Use When

Close delivered features individually or in a sweep. Archive may share the delivery commit.

## Closure authorization

With no argument, list eligible candidates and wait for confirmation of the set before writing,
even if only one is active. An explicit request to archive a named feature or a specified set confirms
that step. A commit, push or PR submission alone leaves archive pending.

## Inputs

- Feature directory/slug, or an empty argument for a sweep.
- The candidate's canonical [delivery receipt](feature-done.md#delivery-receipt--proof-bundle-on-disk)
  and lifecycle status (`已实现`, or `已取代`/`已废弃` set by `spec-reconcile`).
- Related current-truth documents (`docs/specs/<area>.md`), if any.
- Related earlier specs and ADRs in the same product area.
- Present implementation evidence and later active/successor changes when current truth is pending or the reviewed delivery is no longer the latest change in that area.

## Outputs

- Updated `docs/specs/<area>.md` when the receipt marks an update pending or delivery changes documented
  behavior. Use the [domain template](../../template/docs/specs/_template/domain.md) when a durable product rule needs a new area document.
  Update `docs/specs/index.md` when ownership changes.
- Each closed feature at `docs/specs/changes/archive/<NNN>-<slug>/`, keeping its unique number and all
  attachments. Its receipt records what was merged and the archive date.
- Archive superseded records in the approved set as `已取代` with a successor link, or `已废弃` if abandoned.
  Report others without delaying an unambiguous archive. Update the number, title, status and location in the change index
  (`docs/specs/changes/index.md`) if the project maintains one.

## Workflow

1. Apply [closure authorization](#closure-authorization) to the candidate or confirmed sweep.
2. Verify the complete READY receipt against the reviewed state. In the same task, an unchanged worktree
   and intact receipt/status outputs suffice. Across tasks in Git, the reviewed commit must resolve
   and the recorded outputs must be intact. A later commit containing a dirty-worktree receipt cannot
   establish that identity. A newer branch head alone does not invalidate an immutable reviewed commit.
   Outside Git, verify content and scope against the [reviewed input snapshot](feature-done.md#outside-git).
   If verification fails, leave the record active and return to `feature-done` to rerun delivery before archiving.
   Otherwise reuse the receipt's checks and reviews.
3. Check each proposed fact against the current implementation, area docs and later changes. Draft the
   [outputs](#outputs) without applying them. If independent responsibilities remain together after pruning, finish an
   otherwise unambiguous archive and report a nonblocking restructuring proposal. Uncertain fact ownership
   remains a user question. Resolve disputed supersession or conflicts with Accepted ADRs before proceeding.
4. Apply the [archive batch](#archive-batch) once for the complete approved set.

## Archive batch

In a fresh temporary directory outside the project, stage only the affected Markdown files under
`before/` (unchanged originals) and `after/` (prepared updates). Mirror paths relative to `docs/`,
using pre-move paths and links. New documents need only an after copy. Include each selected
`spec.md` with its final lifecycle entry, current-truth changes, and any approved ADR or index updates.

Run [the bundled link relocator](../../scripts/relocate-markdown-links.cjs) with
`--archive <docs-directory> <temporary-directory> <NNN-slug> [<NNN-slug> ...]` before any rename.
It checks incoming links across `docs/`. Replace area doc links to archived features with
[current facts](#current-truth-document-discipline). Report frozen ADR links. For other approved link-only
updates outside `specs/changes/`, stage identical copies. The tool moves whole directories including untracked files.
On failure it restores the batch. Stop and inspect any reported recovery failure before retrying.

## Current-Truth Document Discipline

- **Replace, don't append**: merging rewrites the sections that changed; superseded statements are deleted, not stacked. The document always reads as a single consistent present tense.
- **Responsibility boundaries**: organize area documents by responsibility, not length. Split independently changing responsibilities only with user approval. Keep coupled facts together. Each detailed fact has one owner. An existing file may remain a concise overview when useful.
- **Freshness header**: update `> 最后核对:YYYY-MM-DD` directly below the title on every merge. Keep feature/source identifiers in the archive note, proof bundle or commit message, not in the domain header.
- Merge only verified product rules still in effect. Leave unimplemented changes in the feature spec. Link governing ADRs for rationale. Omit implementation details, logs, change history and links to `docs/specs/changes/archive/*`.
- For recurring risks, keep a representative case and expected result beside the rule and link relevant tests. On regression, preserve the agreed expectation here. Record defects in test results or the active feature.
- Keep diagrams that mix durable rules with feature-specific details or delivery evidence in the feature archive. Link to an existing diagram that already explains those rules. Move a feature diagram and its editable source together beside the domain document only if the domain needs the diagram, its entire content is verified as current, and it is no longer needed as delivery evidence. Update affected links after the move.

## Invariants

- Only close eligible records with a verified READY receipt. Drafts and records awaiting implementation
  (`草稿` or `已确认`) stay active.
- Leave implementation code untouched. In archived records, only redirect links to moved features.

## Validation

- Confirm area docs reflect the rules in force, without temporary defects.
- Confirm each archived directory is at its expected path, its spec has the final status, and superseded specs link their successor.
- Use the tool's link checks. Recheck only links affected by later edits.
- Report archived features, the tool's updated file list and any ADR follow-ups.

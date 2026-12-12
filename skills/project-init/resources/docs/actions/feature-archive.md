---
name: feature-archive
description: "Close READY features by merging durable conclusions into current truth and archiving approved feature directories."
---

# feature-archive

Close a delivered feature by merging durable conclusions into the product documentation and moving the
whole feature directory out of the active tree. Preserve archived history, allowing only link destination
updates when a referenced feature moves.

## Use When

Use an explicit candidate when closing one delivered feature. With no argument, sweep the active
tree and confirm the candidate set. Archive may share the delivery commit.

## Closure authorization

Run archive when the user confirms it as the current step for a named feature or sweep. An explicit
archive invocation supplies that confirmation. A commit, push or PR submission alone leaves archive pending.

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
- Earlier specs superseded by this delivery archived in the same pass, marked `已取代` with a successor
  link or `已废弃` if abandoned. Update the number, title, status and location in the change index
  (`docs/specs/changes/index.md`) if the project maintains one.

## Workflow

1. Apply [closure authorization](#closure-authorization) to the candidate or confirmed sweep.
2. Reuse the complete READY receipt for the reviewed state. In the same task, an unchanged worktree
   and intact receipt/status outputs suffice. Across tasks in Git, the reviewed commit must resolve
   and the recorded outputs must be intact. A later commit containing a dirty-worktree receipt cannot
   establish that identity. A newer branch head alone does not invalidate an immutable reviewed commit.
   Outside Git, verify content and scope against the [reviewed input snapshot](feature-done.md#completion-preflight).
   If no reliable comparison is possible, rerun delivery before archiving. If the receipt is incomplete or invalid, the verdict
   is not READY, or the reviewed state cannot be verified, leave the candidate active and route back
   to `feature-done`. A valid receipt carries its checks and reviews into archive.
3. For each candidate, draft the durable present-tense facts, lifecycle status changes, archive note, and optional index update without applying them. A stable READY receipt proves the historical delivery, not today's product behavior: validate every pending current-truth fact against present implementation evidence, current domain documents, and later active/successor changes. Do not merge a stale fact merely because the old receipt remains valid. If pruning still leaves independently changing responsibilities in one document, finish an otherwise unambiguous archive and report a nonblocking restructuring proposal; uncertain fact ownership remains a user question. Do not bundle the restructuring into the archive unless the user authorized it. Stop on unresolved supersession or contradiction with an Accepted ADR until the governing decision is resolved.
4. Apply the [archive batch](#archive-batch) once for the complete approved set.

## Archive batch

In a fresh temporary directory outside the project, stage only the affected Markdown files under
`before/` (unchanged originals) and `after/` (prepared updates). Mirror paths relative to `docs/`,
using pre-move paths and links. New documents need only an after copy. Include each selected
`spec.md` with its final lifecycle entry, current-truth changes, and any approved ADR or index updates.

Run [the bundled link relocator](../../scripts/relocate-markdown-links.cjs) with
`--archive <docs-directory> <temporary-directory> <NNN-slug> [<NNN-slug> ...]` before any rename.
It checks the batch, moves whole directories including untracked files, redirects incoming links in
`specs/changes/` (including archived records and the index), applies the edits and checks affected links.
On failure it restores the batch. Stop and inspect any reported recovery failure before retrying.

## Current-Truth Document Discipline

- **Replace, don't append**: merging rewrites the sections that changed; superseded statements are deleted, not stacked. The document always reads as a single consistent present tense.
- **Responsibility boundaries**: organize area documents by coherent product/system responsibility, not length. After pruning, split independently changing responsibilities while keeping coupled facts together; each detailed fact has one owner. An existing file may remain a concise overview when useful.
- **Freshness header**: first line under the title is `> 最后核对:YYYY-MM-DD`, updated on every merge. Keep feature/source identifiers in the archive note, proof bundle, or commit message, not in the domain header. A stale date is a visible distrust signal.
- Content is future-facing behavior facts only: how the area works now, plus links to governing ADRs. No history, no implementation details, no rationale (that lives in ADRs). Do not leave `docs/specs/changes/archive/*` references or long `NNN-<slug>` lists as the current-truth body; extract the surviving facts instead.
- Merge only durable rules verified against current behavior. Keep diagrams that mix those rules with feature-specific details or delivery evidence in the feature archive. Link to an existing diagram that already explains those rules. Move a feature diagram and its editable source together beside the domain document only if the domain needs the diagram, its entire content is verified as current, and it is no longer needed as delivery evidence. Update affected links after the move.

## Invariants

- Only close eligible records with a verified READY receipt. Drafts and records awaiting implementation
  (`草稿` or `已确认`) stay active.
- Preserve archived history and leave implementation code untouched.

## Validation

- Confirm current truth reflects present behavior under the document discipline above.
- Confirm each archived directory is at its expected path, its spec has the final status, and superseded specs link their successor.
- Confirm every local Markdown link in each moved directory and all redirected incoming links resolve after the final move and edits.
- Report which documents were touched, which features were archived, and any ADR follow-ups.

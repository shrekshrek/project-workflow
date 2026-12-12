# Workflow actions

Each action supplies its skill's discovery metadata, behavior and runtime references.

## Contract ownership

Define each rule once in its action or the shared conventions. Reviewers own assessment methods and templates own generated fields. Explanatory docs link here without adding gates.

| Owner | Responsibility |
|---|---|
| [`project-init`](project-init.md) | Create a neutral baseline. Route project evidence or partial/custom baselines to `project-personalize`. |
| [`project-personalize`](project-personalize.md) | Adapt the working agreement to project evidence. Feature actions follow it. |
| [`feature-init`](feature-init.md) | Discovery, record need, authorization, context, scope stops and minimum evidence. |
| [`spec-quality-check`](spec-quality-check.md) | Reconcile requirements both ways and assess readiness. Route pending corrections to `spec-revise` before review. |
| [`spec-revise`](spec-revise.md) | Correct or reopen accepted contracts and synchronize scope changes. Reuse `feature-init` viability rules only for changed boundaries. |
| [`feature-done`](feature-done.md) | Compare actual changes with the accepted record, aggregate L1/L2/L3 on one snapshot, decide current-truth impact and issue the receipt. |
| [`feature-archive`](feature-archive.md) | Require a complete current READY receipt, merge current truth and close the lifecycle. |
| [`spec-reconcile`](spec-reconcile.md) | Repair conflicts within one area using `feature-archive` move and current-truth rules. |
| [`agents-md-revise`](agents-md-revise.md) | Maintain root, tier and module guidance as conventions drift. Feature actions only select or verify placement. |

## Architecture risk routing

Keep product architecture in the feature lifecycle. For architecture work, `feature-init` consults [`architecture-design`](../architecture-design.md). Follow the [confirmed step and handoff](feature-init.md#implementation-scope-stop). At delivery, `feature-done` and L2/L3 apply the existing boundary, convention and spec checks.

Architecture review requires an accepted durable boundary. Local or same-boundary work, speculation and file, test or line counts do not trigger it.

## Shared runtime conventions

- Only the caller commits setup, planning, spec checks, revision, reconciliation or archive changes.
- Apply [writing and maintenance rules](feature-init.md#document-updates-and-context) only to project documents in scope.
- Read the full action. Load applicable references only. For section links, read through all child headings to the next peer or higher heading. Never preload later actions or recursively follow links. Reuse unchanged context. Fresh reviewers read their role and inputs. In `feature-done` and `project-personalize`, only reviewers read role instructions unless the main session performs an allowed fallback.
- Resolve a slug, number or path under `docs/specs/changes/<NNN>-<slug>/`, excluding `archive/`. For no argument or `current`, prefer the conversation's unambiguous selection, otherwise the sole active candidate. Ask if missing or ambiguous. Explicit sweeps select a set.
- **NNN numbering** uses the highest active or archived number plus one, padded to three digits. Start at `001`. Never reuse archived numbers.
- Follow entry links into `project-init/resources/`. Report missing required resources as an incomplete installation. Resolve project files against the target repository.
- **Project planning gaps** during onboarding or discovery warrant checking specs, accepted ADRs and relevant Blueprint decisions. If multiple features must guess the same rule, identify the decision, affected features and what Blueprint could clarify. Recommend bounded `plan-project` work and require user authorization to start. Once settled, cite the owner and propose the [next feature step](feature-init.md#implementation-scope-stop).
- **Declarable surface** means new persistent state, API, role, workflow, management surface, queue, runtime component, contract, migration, authorization rule, release boundary or durable responsibility boundary. An internal change preserving behavior without external or durable consequences is not a declarable surface. Planning requires a current need and affected actor, owner or consumer. Delivery requires prior declaration. Revision treats omissions as scope deltas.
- **Verification escalation** options are independent. Use a matrix, E2E or repository-wide/release suite only at the narrowest scope needed for a distinct risk cheaper evidence cannot prove or a project/release requirement. Record presence, size, file and step counts are not escalation reasons.

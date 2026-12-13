# Project Workflow

**A workflow for AI-assisted development:** agree on the approach, review useful results along the way, and verify the finished work.

## Start here

- Using the workflow: [`Quickstart`](docs/quickstart.md).
- Writing feature records: [`Feature record guide`](docs/spec-driven.md).
- Maintaining the rules: [`Actions`](docs/actions/) and [`Reviewers`](docs/reviewers/).
- Visual overview: [`Workflow diagram`](docs/project-workflow-overview.drawio).

For background, see [`workflow.md`](docs/workflow.md), [`cross-tool-methodology.md`](docs/cross-tool-methodology.md), [`tooling.md`](docs/tooling.md), and [`gotchas.md`](docs/gotchas.md). These are not required reading to get started.

## Project goal

Long conversations can bury decisions and project rules can drift. Explain the approach, show results in stages and keep enough [evidence](docs/workflow.md#01-这本手册解决什么) to verify the change. Permission to implement, submit code and close a feature are separate decisions.

Workflow works independently. If an approved Project Blueprint plan exists, feature records reference it rather than copy or silently change it.

## Repository layout

| Part | Purpose | Location |
|---|---|---|
| Shared rules | Planning, implementation, verification, review and record maintenance | [`docs/`](docs/) |
| Starter templates | Project setup, optional rules and feature/domain/ADR templates | [`template/`](template/) |
| Agent Skills | 9 generated entries | [action sources](docs/actions/) |

An example project is [`full-stack-scaffolding-fastapi-nuxt4`](https://github.com/shrekshrek/full-stack-scaffolding-fastapi-nuxt4); its stack and layout are not requirements for using Workflow.

## Install

Use Node.js 22.20 or later. Install all nine skills together in `~/.agents/skills/`. Their shared resources live under `project-init/resources/`.

```bash
npx skills add https://github.com/shrekshrek/project-workflow/tree/skills-dist --skill '*' --agent codex claude-code --global
```

Choose **Symlink** if prompted. Codex, local Cursor and DeepSeek Harness with default settings read the shared directory directly. Claude Code uses links in `~/.claude/skills/` to the same files. Omit `--global` for project scope. To update or migrate an earlier `--copy` install, repeat the command at its original scope. Review any same-named skills before replacing them.

If your install tracks `main`, run the branch command above once with the same scope and clients to switch the installer lock to `skills-dist`. To pin a release, use `shrekshrek/project-workflow@vX.Y.Z` with its published version tag.

Open a fresh chat and invoke `feature-init`. Check the version under `metadata.version` in its installed `SKILL.md`. Independent reviews require a host with subagent support or the fallback allowed by the selected action.

### Migrating from the marketplace plugin

In each client where the old plugin is installed, remove its entry and dedicated marketplace, then run the install command above. Use the original installation scope for Claude Code (default: user).

```bash
# Codex
codex plugin remove project-workflow@project-workflow
codex plugin marketplace remove project-workflow

# Claude Code
claude plugin uninstall project-workflow@project-workflow
claude plugin marketplace remove project-workflow
```

In a new chat, check that `feature-init` resolves to the skill directory from the new installation. Project-owned documents and rules stay in their repositories.

## Workflow surface

Set up the repository once with `project-init`. For a change, use `feature-init` to decide whether to reuse a record, create one `spec.md` or work directly. For a tracked change, `spec-quality-check` checks the requirements before implementation and `feature-done` verifies the result.

Delivery ends at READY, with archive pending. Run `feature-archive` when the user
[confirms archiving as the next step](docs/actions/feature-archive.md#closure-authorization). Archiving needs a valid current delivery receipt; missing or invalid evidence
requires another `feature-done` run. A receipt for uncommitted work is valid only in the same task;
archiving in a later task needs a reviewed commit. Archive checks pending documentation updates against the
current project state.

See the [action index](docs/actions/README.md#contract-ownership) for existing-project setup, corrections to agreed requirements, conflicting records and stale project rules.

The package includes the optional code style, security and testing rule templates. The [framework examples](template/.claude/rules/_examples/) stay in the source repository. Actions create project records only when needed. To customize templates, fork the repository and edit `template/`.

For a focused review, run relevant test/check commands (L1), or use `agents-md-reviewer` for project rules (L2)
and `spec-reviewer` for agreed feature behavior (L3).

## Reviewer methodology

Risk and project requirements determine which independent reviews are needed. Every acceptance requirement
still needs verification. Reviewers use the supplied test results rather than rerun them. Only an execution
failure that produces no final result allows one fresh attempt under the same rules. See the [reviewer index](docs/reviewers/README.md) for all six roles.

## Development

Run all checks with `node scripts/check-all.cjs`. To check whether reviewers catch known defects, follow the [local reviewer tests](docs/examples/reviewer-mutation-smoke.md).

To test an unpublished build, generate an empty distribution directory and pass it to the same installer:

```bash
dist=$(mktemp -d)
node scripts/build-skills.cjs --out "$dist"
# From a disposable project:
npx skills add "$dist" --skill '*' --agent codex claude-code
```

Build from a Git checkout. Maintain each skill’s discovery metadata and behavior in `docs/actions/<name>.md` and its reviewer methods in `docs/reviewers/`. A release commit of the form `release: vX.Y.Z ...` with a matching new `VERSION` publishes the validated package to `skills-dist` and tags that package commit. Its `Source-Commit` trailer identifies the source on `main`.

## License

MIT

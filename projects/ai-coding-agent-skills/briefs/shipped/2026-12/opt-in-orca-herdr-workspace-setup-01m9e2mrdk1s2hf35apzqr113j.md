---
title: Change Brief — Opt-In Orca and Herdr Workspace Setup
type: brief
project: ai-coding-agent-skills
slug: opt-in-orca-herdr-workspace-setup
change_id: opt-in-orca-herdr-workspace-setup-01m9e2mrdk1s2hf35apzqr113j
github_issue: 469
lane: shipped
status: shipped
stage: pr-open
prs: "470, 471"
worktree_head: 2c282fae28593d991eff8ffd89ae1207466f65ea
next_action: "PR #470 open; settling CI & Aikido checks (Claude Opus 5.5 R2 approved)"
priority: 80
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/references/workspace-multiplexer-onboarding.md, skills/delivery-operations/wiki-delivery-sync/templates/vault-local.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, packages/delivery-wiki-cli/package.json, docs/getting-started.md, docs/delivery-operations.md, CHANGELOG.md, .claude-plugin/marketplace.json, tests/delivery-operations.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: ca02f5960575bcecf30e9bba6bf5b6961e4d90d6
receipt_sha256: none
summary: "Opt-in Orca & Herdr workspace/worktree env-probe inspection, onboarding playbook, and overview report (wiki-delivery-sync 1.12.0)"
---

# Change Brief: Opt-In Orca and Herdr Workspace Setup

## Goal

Extend the agent-guided onboarding pipeline established in [[agent-guided-local-env-onboarding-01m9e0wmvdgdnqm3p6bfcxjkpp]] with **opt-in Orca.dev and Herdr.dev workspace & worktree setup** so operators who already run Orca or Herdr get guided, compliant setup for both the delivery wiki and registered product repositories—reconciling Orca's worktree-first & workspace-hook execution model with OpenSpec / ADR 005 delivery without breaking private `_meta/local.md` bindings.

1. **Extend read-only `env-probe` (`wiki-env-probe.mjs`) with Orca & Herdr workspace inspection (backward-compatible extension of `schemaVersion: 1`):**
   - Populate the `multiplexers.workspaces` and per-project `worktreePolicy` extension slots reserved by [[agent-guided-local-env-onboarding-01m9e0wmvdgdnqm3p6bfcxjkpp]] without breaking existing consumers:
     - **Orca (`orca` / `orca-ide` / `orca.exe`):** When installed and reachable (read-only), inspect `orca repo list --json` and `orca worktree list --json` (degrading cleanly to `runtime_unavailable` / offline when the GUI/daemon is stopped or sandboxed) to report whether the wiki vault and each registered product repository are registered in Orca, their `--external-worktree-visibility` setting (`show` / `hide` / `inherit`), and whether a repo worktree setup hook/script is already present.
     - **Herdr (POSIX `herdr` vs. Windows Herdr Core `hc.exe`):** Distinguish POSIX standalone `herdr` from Windows Desktop Herdr Core (`hc.exe`), inspect `herdr integration status` (POSIX) or `hc server status` + `hc ls` (Windows) strictly read-only, and cross-reference installed AI coding CLIs from Brief 1's `tools` inventory to list installed vs. missing Herdr agent integrations (never invoking `hc server stop` or `restart`).
     - **Target-repo toolchain hints (read-only):** For each registered product repository whose checkout is reachable, inspect top-level manifests (`package.json`, `pnpm-lock.yaml`, `package-lock.json`, `pyproject.toml`, `Cargo.toml`, `go.mod`) to inform an idempotent worktree setup hook proposal.

2. **Opt-in interactive Orca.dev & Herdr.dev onboarding playbook (`references/workspace-multiplexer-onboarding.md`):**
   - Triggered **only** when `env-probe` detects Orca and/or Herdr on the host and the operator opts in after reviewing Brief 1's `_meta/local.md` proposal.
   - **Delivery Wiki workspace rules (preventing the `_meta/local.md` worktree trap):**
     - Propose registering the vault (`orca repo add <vault_root>` / `herdr workspace create --cwd <vault_root> --no-focus`) as a **primary-checkout workspace** for Supervisor sessions, explicitly explaining why spawning linked per-task worktrees of the *wiki* repo drops gitignored `_meta/local.md` unless handled deliberately.
     - If the operator wants an Orca workspace hook on the wiki, restrict proposals to strictly read-only/local checks (`core.hooksPath=.githooks`, `node scripts/wiki.mjs recap` / `doctor`) with zero tracked mutations.
   - **Product-repository worktree ownership & setup hook alignment (separate per-repo confirmation):**
     - Present a clear per-project choice recorded in the `Workspace & Worktree Policy` slot of `_meta/local.md`:
       - **Mode A — Orca-managed worktrees:** Create change worktrees via `orca worktree create --name <change_id> --no-parent --branch <change_id> --setup run` so Orca's configured repo setup hook runs automatically, with `openspec-delivery` adopting that existing worktree instead of creating a duplicate checkout.
       - **Mode B — ADR 005 external worktrees (`$CACHE_ROOT/worktrees`):** Keep `openspec-delivery` / `worktree-lifecycle.mjs` owning worktrees and run `orca repo set --repo <selector> --external-worktree-visibility show` so Orca displays and manages terminals inside them.
     - Propose an **idempotent, cross-platform worktree setup command/helper** tailored to the detected repo toolchain (for example dependency install or `--link-node-modules` / `--copy-node-modules`, plus `openspec` and Node prerequisite checks—zero paid calls, zero Git commits/pushes) usable both as an Orca Worktree Hook (`Settings -> Repository -> Worktree Hooks` / `--setup run`) and after `herdr worktree create` or raw `git worktree add`. Any file added to a product repository requires separate per-repo preview and operator confirmation.
   - **Herdr.dev host setup:**
     - Propose exact `herdr integration install <agent>` commands only for AI CLIs actually detected by `env-probe` whose Herdr integration is missing (highlighting integrations like `omp` / `mastracode` that require installation for state tracking, and `codex` / `claude` / `hermes` / `grok` for resumable session identity).
     - Optionally propose `[keys]` worktree bindings (`new_worktree`, `open_worktree`, `remove_worktree`) in `~/.config/herdr/config.toml` or `%APPDATA%\herdr\config.toml` (previewed before any host config edit), and record the active Herdr binary mode (`herdr` vs. `hc`) and workspace labels in `_meta/local.md`.

3. **Populate the Configuration Overview Report's `Workspace & Multiplexer Setup` section:**
   - Plug directly into the modular Configuration Overview Report introduced in [[agent-guided-local-env-onboarding-01m9e0wmvdgdnqm3p6bfcxjkpp]] so the operator's final overview includes:
     - Orca / Herdr registration state for the wiki and each registered product repository.
     - Selected worktree ownership mode (`orca-managed` vs. `external-adr005`) and external worktree visibility setting per project.
     - Configured or recommended worktree setup hook command (noting whether it is repo-tracked or needs a one-time paste into Orca `Settings -> Repository -> Worktree Hooks`).
     - Installed vs. missing Herdr agent integrations and Windows `hc` vs. POSIX `herdr` binding summary.
     - Explicit list of any remaining manual UI/host steps.

4. **Release-ready packaging & offline tests:**
   - Synchronize `wiki-delivery-sync` (`SKILL.md`), `@grewety/delivery-wiki` (`packages/delivery-wiki-cli/package.json`), `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `docs/getting-started.md`, `docs/delivery-operations.md`, and packaging/installer/release-notes tests.
   - Add deterministic offline tests covering mocked `orca`, `herdr`, and Windows `hc` probe responses, `runtime_unavailable` / offline degradation, worktree ownership policy reporting, and Configuration Overview Report rendering.

## Problem Statement

Orca.dev and Herdr.dev are first-class supported workspace/multiplexer hosts in this ecosystem, yet onboarding a new delivery wiki currently leaves Orca and Herdr configuration entirely manual. In particular, Orca's default workflow creates linked Git worktrees per task and executes workspace/worktree setup hooks automatically—which breaks the delivery wiki if applied naively (dropping gitignored `_meta/local.md`) and collides with ADR 005 worktrees on product repos unless worktree ownership (`orca-managed` vs. `external-adr005` + `--external-worktree-visibility show`) and setup hooks are aligned up front.

## Scope

1. **Read-only Orca & Herdr probe extensions (`wiki-env-probe.mjs`, `wiki.mjs`, `wiki-help.mjs`):**
   - Extend `env-probe` (`schemaVersion: 1` additive fields) with read-only Orca repo/worktree/visibility inspection, Herdr integration/core inspection, and read-only target-repo manifest detection, using injectable command/fs hooks for offline testing.
   - Extend the Configuration Overview Report renderer to populate the `Workspace & Multiplexer Setup` section cleanly when Orca or Herdr data is present.
2. **Opt-in onboarding reference & template alignment (`references/workspace-multiplexer-onboarding.md`, `references/local-environment-onboarding.md`, `templates/vault-local.md`, `SKILL.md`):**
   - Document the complete opt-in Orca & Herdr setup conversation, wiki vs. product-repo worktree rules, per-project worktree ownership modes, idempotent worktree setup hook patterns, and Herdr integration/config guidance.
   - Keep `templates/vault-local.md` aligned with the `Workspace & Worktree Policy` slot defined in [[agent-guided-local-env-onboarding-01m9e0wmvdgdnqm3p6bfcxjkpp]].
3. **Docs, version sync & tests:**
   - Cross-link from `docs/getting-started.md` and `docs/delivery-operations.md` (single-owner prose, no duplicated CLI flags), bump versions/manifest, and add offline unit tests in `tests/delivery-operations.test.mjs` and `tests/wiki-bootstrap-installers.test.mjs`.

## Hard Invariants

- **Strictly opt-in & read-only by default:** `wiki.mjs init`, `project-add`, and `env-probe` MUST NEVER require Orca or Herdr, MUST NEVER fail when they are absent or offline (`runtime_unavailable`), and MUST NEVER run `orca repo add`, `orca repo set`, `herdr workspace create`, `herdr integration install`, or edit `~/.config/herdr/config.toml` / product-repo files without explicit per-target operator confirmation.
- **Separate per-root authority:** Any worktree setup script or hook added inside a target product repository requires separate product-repository preview and confirmation; never silently mutate a target repo during wiki scaffolding.
- **Safe process probing & live-core protection:** All `orca` / `herdr` / `hc` probes use `shell: false` with bounded timeouts and strictly read-only subcommands; never call `hc server stop`, `hc server restart`, or destructive worktree removal during onboarding.
- **Wiki `_meta/local.md` isolation preserved:** Never copy `_meta/local.md` into tracked paths or weaken `readBindings()` / `privateSafe()` / `wiki-check --strict` guarantees.
- **Additive compatibility with Brief 1:** Preserve `env-probe` `schemaVersion: 1` top-level contract, frontmatter handling, and report sections from [[agent-guided-local-env-onboarding-01m9e0wmvdgdnqm3p6bfcxjkpp]] cleanly with zero regressions.
- **Portability, headroom & archive discipline:** `skills/delivery-operations/wiki-delivery-sync/` stays self-contained and within file/script/spec headroom caps; `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR; `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Automatically installing the Orca or Herdr applications themselves.
- Writing Orca internal app database/settings directly (UI-only Orca settings such as `Settings -> Repository -> Worktree Hooks` are presented as copy-ready instructions with explicit pending status in the overview report).
- Replacing or rewriting the runtime Supervisor/Driver dispatch adapters in `release-train-supervisor` or `autonomous-implementation-review`.
- Cutting/publishing the GitHub Release or npm tag itself inside this feature PR.

## Done Looks Like

- `delivery-wiki env-probe --root <vault> --json` (and `env-probe --report` via a scaffolded vault's `wiki.mjs`) cleanly detects Orca repo registration/worktree visibility, POSIX `herdr` vs. Windows `hc` status and missing integrations, and target-repo toolchain hints when available—and degrades cleanly with zero failures when Orca/Herdr are absent or stopped.
- `references/workspace-multiplexer-onboarding.md` (linked from `SKILL.md` and `references/local-environment-onboarding.md`) enables an AI agent to walk the operator through opt-in Orca & Herdr setup, establish clear wiki primary-checkout vs. product-repo worktree ownership (`orca-managed` vs. `external-adr005`), propose idempotent worktree setup hooks with per-repo confirmation, and record the choices cleanly in `_meta/local.md`.
- The Configuration Overview Report displays the completed **Workspace & Multiplexer Setup** summary alongside Brief 1's sections, and all synchronized packaging, build, and test gates pass (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `check-candidate.mjs`).

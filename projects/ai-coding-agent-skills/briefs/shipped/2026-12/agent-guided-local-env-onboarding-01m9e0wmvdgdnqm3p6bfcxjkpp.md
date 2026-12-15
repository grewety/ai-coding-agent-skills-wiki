---
title: Change Brief — Agent-Guided Local Environment Onboarding
type: brief
project: ai-coding-agent-skills
slug: agent-guided-local-env-onboarding
change_id: agent-guided-local-env-onboarding-01m9e0wmvdgdnqm3p6bfcxjkpp
github_issue: 466
lane: shipped
status: shipped
stage: pr-checks
prs: "467, 468"
worktree_head: "4d068b79"
next_action: "Running incremental Claude Opus 5.5 review and watching PR #467 CI checks on 4d068b79"
priority: 90
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/templates/vault-local.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, packages/delivery-wiki-cli/bin/delivery-wiki.mjs, packages/delivery-wiki-cli/package.json, docs/getting-started.md, docs/delivery-operations.md, docs/claude-installation.md, docs/openspec-workflow.md, README.md, CHANGELOG.md, .claude-plugin/marketplace.json, tests/delivery-operations.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 56b1dcfa
receipt_sha256: none
summary: "Added offline secret-free env-probe CLI, interactive AI-agent _meta/local.md onboarding workflow, Configuration Overview Report, and 1.11.0/1.17.0 packaging"
---

# Change Brief: Agent-Guided Local Environment Onboarding

## Goal

Enable an AI coding agent scaffolding or onboarding a delivery wiki to pair deterministic CLI compliance checks with automated local host discovery so that it can research the operator's installed AI coding agents, terminal multiplexers, and runtime paths, propose a tailored `_meta/local.md` configuration, and refine it interactively with the operator before writing—ready for the next `wiki-delivery-sync` / `@grewety/delivery-wiki` release.

1. **Deterministic read-only host environment probe CLI (`env-probe`):**
   - Add a read-only `env-probe` subcommand to `skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs` (backed by a dedicated module `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs` and exposed through `packages/delivery-wiki-cli/bin/delivery-wiki.mjs`) supporting `--root <vault>` and `--json`.
   - Deterministically inspect the current host across Linux, macOS, and Windows (offline, read-only, zero paid calls, zero secret capture):
     - Platform, architecture, and active shell (`linux` / `darwin` / `win32`; `pwsh` / `bash` / `zsh`).
     - Installed AI coding & review CLIs on `PATH` (for example `codex`, `claude`, `agy`, `grok`, `hermes`, `gemini`, `opencode`) plus core delivery tools (`openspec`, `gh`, `git`, `node`, `python`/`py`), reporting resolved executable path and bounded-timeout `--version` output (or `missing` when absent).
     - Installed terminal multiplexers / pane adapters (`hc`/`herdr`, `orca`, `tmux`, `zellij`, `wezterm`) and whether a local runtime/server is currently reachable (read-only status probe only).
     - SSH agent availability indicator (`SSH_AUTH_SOCK` or Windows OpenSSH agent pipe presence—never private keys or passphrases).
     - Computed ADR 005 / XDG / Windows `AppData` default standalone roots (`$CONFIG_ROOT`, `$RECORDS_ROOT`, cache/worktree root) for each registered project in `_meta/local.md`, plus read-only detection of existing standalone `host.json` reviewer configs under `$CONFIG_ROOT` (reporting path, `schemaVersion`, configured reviewer client/model, and config hash—never API keys or tokens).
     - Current `_meta/local.md` compliance state (gitignored/untracked check, frontmatter format—canonical single-line JSON vs. strict block YAML—registered projects, and whether the body is still the minimal `# Private bindings` stub or already populated).
   - Emit a stable, versioned JSON envelope (`schemaVersion: 1`, via `--json`) plus a readable terminal summary so both humans and AI agents can consume exact ground-truth host facts without ad-hoc shell probing. Reserve clean, optional additive extension slots (`multiplexers.workspaces: null`, per-project `worktreePolicy: null`) so follow-up workspace/multiplexer onboarding ([[opt-in-orca-herdr-workspace-setup-01m9e2mrdk1s2hf35apzqr113j]]) can enrich the same contract without breaking schema compatibility.

2. **Interactive AI-agent `_meta/local.md` recommendation & refinement workflow:**
   - Document the canonical agent-assisted onboarding flow in `skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md` (indexed concisely from `SKILL.md` and `references/bootstrap-and-migration.md`) and expand `templates/vault-local.md` with the recommended structured operational body sections (`Project Checkouts`, `Runtime State, Config & Worktrees`, `Local Host CLIs & Multiplexers`, `Role-Based Agent & Model Routing`, optional `Workspace & Worktree Policy`, and `Provisioned & Pending on This Host`) using portable synthetic placeholders.
   - Define the operator-in-the-loop protocol for agents scaffolding a new delivery wiki (or onboarding a new machine to an existing wiki):
     1. Run `init` / `project-add` first so the CLI establishes compliant tracked files and valid `projects:` frontmatter in gitignored `_meta/local.md`.
     2. Run `env-probe --root <vault> --json` to gather ground-truth facts about installed AI agents, multiplexers, ADR 005 paths, and existing reviewer configs on the host.
     3. Synthesize a tailored `_meta/local.md` proposal grounded strictly in observed host capabilities—preserving the compliant `projects:` frontmatter verbatim, suggesting concrete role routing (orchestration/planning, coding Drivers, independent reviewer primary + cross-family fallback) only from installed CLIs, noting missing/unverified tools instead of fabricating them, and listing provisioned vs. pending items.
     4. Present the proposed `_meta/local.md` diff/preview to the operator and invite an interactive conversation to tailor agent/model preferences, preferred multiplexer, custom paths, or optional sections before any write occurs.
     5. Re-verify `git check-ignore`, `git ls-files`, and non-symlink safety immediately before applying the operator-approved `_meta/local.md`, then verify with `doctor`, `wiki-check --strict`, and `reconcile`.
     6. Produce and present a concise **Configuration Overview Report** summarizing everything configured during scaffolding so the operator has a single-glance reference of the final setup.

3. **Scaffolding configuration overview report:**
   - Provide a deterministic, modular, human-readable **Configuration Overview Report** (rendered at the end of `init` / onboarding and reproducible read-only via CLI, e.g. `env-probe --report` or `--json`) with clean named sections:
     - **Vault & Git:** Vault root, baseline provenance record (`_meta/baseline/`), Git hook status (`core.hooksPath`), and scaffolded/registered files.
     - **Registered Projects:** Each `project_key`, `repository`, `repository_root`, and reciprocal repository pointer status (verified vs. pending).
     - **Local Environment & `_meta/local.md`:** Compliance status (gitignored/untracked check, frontmatter format), resolved ADR 005 standalone paths (`$CONFIG_ROOT`, `$RECORDS_ROOT`, cache/worktree root), detected/selected terminal multiplexer & adapter, configured role-based agent/model routing, and reviewer `host.json` pin status (provisioned vs. pending).
     - **Workspace & Multiplexer Setup (optional extension slot):** Compact status placeholder when populated by follow-up Orca/Herdr workspace setup ([[opt-in-orca-herdr-workspace-setup-01m9e2mrdk1s2hf35apzqr113j]]), or a concise `"optional — not configured"` line when unused.
     - **Verification & Next Steps:** Pass/warn/fail summary from `doctor`, `wiki-check --strict`, and `reconcile`, plus an explicit checklist of any remaining optional or pending follow-up actions.
   - Keep the report strictly secret-free; display it directly to the operator (and, if saved to disk on explicit request, store it only in an untracked private location—never committed to tracked vault files).

4. **Starter vault, guides, and release-ready packaging:**
   - Update starter vault onboarding prompts (`wiki-help.mjs` starter `README.md` / `docs/getting-started.md`) and repo guides (`README.md`, `docs/getting-started.md`, `docs/delivery-operations.md`) with single-owner cross-links so operators know the AI agent can probe their host and propose `_meta/local.md` interactively after bootstrap.
   - Bump `wiki-delivery-sync` (`SKILL.md`), `@grewety/delivery-wiki` (`packages/delivery-wiki-cli/package.json`), `.claude-plugin/marketplace.json`, `CHANGELOG.md`, and packaging/installer/release-notes tests so `npm run build` produces an updated `delivery-wiki-starter.zip` and CLI package ready for a new versioned release immediately after merge.

## Problem Statement

Today `wiki.mjs init` and `project-add` correctly scaffold a compliant `_meta/local.md` frontmatter stub (`projects: [...]` + `# Private bindings`), while real-world delivery wikis rely on rich machine-local body sections (`$CONFIG_ROOT`, `$RECORDS_ROOT`, worktree root, installed agent CLIs, terminal multiplexers, role-based model routing, and reviewer `host.json` pins). Because the CLI neither probes the local host nor guides the onboarding AI agent to research installed tools and propose a tailored `_meta/local.md` interactively, newly bootstrapped vaults stay at `# Private bindings` until an operator manually hand-authors host bindings from scratch.

## Scope

1. **Read-only host probe & configuration overview report (`wiki-env-probe.mjs`, `wiki.mjs`, `wiki-help.mjs`, `packages/delivery-wiki-cli/bin/delivery-wiki.mjs`):**
   - Implement `env-probe` with `--root <dir>`, `--json`, and structured overview report rendering (and emit the configuration overview summary on `init` / onboarding completion), reusable across Linux, macOS, and Windows with injectable/mockable command/path/env hooks for deterministic offline unit testing.
   - Reuse existing `readBindings()` / `privateSafe()` validation and ADR 005 path resolution conventions without duplicating or weakening frontmatter compliance rules.
   - Never mutate `_meta/local.md`, vault files, or external config directories from `env-probe`, and never persist private paths from the overview report into tracked vault files.
2. **Skill guidance & template (`SKILL.md`, `references/local-environment-onboarding.md`, `references/bootstrap-and-migration.md`, `templates/vault-local.md`):**
   - Specify the end-to-end AI-agent research -> `_meta/local.md` proposal -> interactive operator refinement -> confirmed write -> verification -> Configuration Overview Report workflow.
   - Document clearly that both canonical single-line JSON and strict block YAML frontmatter are valid for reading, while `project-add` writes canonical single-line JSON and preserves the Markdown body below `---`.
3. **Docs, starter vault prompts, version bump & tests:**
   - Align starter vault `README.md` / `docs/getting-started.md`, repo guides, bundle/package versions, `CHANGELOG.md`, and runtime ownership manifest (`scaffold.mjs` / `runtime-manifest.json` as needed).
   - Add offline deterministic unit tests in `tests/delivery-operations.test.mjs` and `tests/wiki-bootstrap-installers.test.mjs` covering `env-probe` and configuration overview report generation across mocked Linux/macOS/Windows environments, missing tools, secret redaction, frontmatter preservation, and CLI forwarding through `@grewety/delivery-wiki env-probe`.

## Hard Invariants

- **Strict private-data & compliance boundary:** `env-probe` and overview report rendering MUST be 100% read-only and offline; they MUST NEVER write tracked vault files, persist machine-local paths into tracked files, emit API keys/tokens/credentials/private SSH keys, or modify `_meta/local.md` without explicit operator confirmation after preview.
- **Frontmatter compatibility preserved:** Existing `readBindings()` rules (canonical single-line JSON and strict block YAML with exact allowed keys) and `project-add` / `doctor` / `reconcile` / `upgrade` semantics remain 100% backward-compatible; `upgrade` continues to leave `_meta/local.md` untouched.
- **No fabricated host capabilities:** Agent onboarding instructions MUST ground recommendations strictly in observed `env-probe` output and flag missing tools/configs explicitly rather than assuming specific vendor CLIs or models are installed.
- **Bounded, safe local probing:** All binary probes use `shell: false` (never shell string interpolation), bounded per-command timeouts, and fail-closed symlink/path containment checks on `_meta/local.md` and `$CONFIG_ROOT`.
- **Single-source portability & headroom:** `skills/delivery-operations/wiki-delivery-sync/` remains self-contained (zero broken relative links outside the package), stays well inside package file/script/spec headroom caps, and `packages/delivery-wiki-cli/` + `delivery-wiki-starter.zip` stay byte-synced from the canonical skill source.
- **Archive & spec discipline:** `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR; `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Automatically installing missing AI coding agents, terminal multiplexers, or reviewer `host.json` files during `env-probe` or `init` (installing tools or provisioning reviewer configs remains a separate, explicitly authorized step).
- Running live/paid model API calls or network auth checks during `env-probe`.
- Auto-writing `_meta/local.md` body sections without first presenting a proposal and obtaining operator confirmation.
- Deep Orca.dev / Herdr.dev workspace registration, worktree ownership alignment (`orca-managed` vs. `external-adr005`), worktree setup hook generation, or `herdr integration install` orchestration (explicitly scoped to follow-up brief [[opt-in-orca-herdr-workspace-setup-01m9e2mrdk1s2hf35apzqr113j]]).
- Cutting/publishing the GitHub Release or npm tag itself inside this feature PR (that happens immediately after merge using the existing `v*.*.*` release workflow).

## Done Looks Like

- The new `env-probe` subcommand in `wiki.mjs` (`--root <vault> --json` / `--report`) and `npx @grewety/delivery-wiki env-probe --root <vault> --json` return deterministic, secret-free host inventory (OS/shell, installed AI agent CLIs, multiplexers, SSH agent presence, ADR 005 paths, detected `host.json` summaries, and `_meta/local.md` compliance status) across Linux, macOS, and Windows fixtures.
- `wiki-delivery-sync` skill references and `templates/vault-local.md` guide an onboarding AI agent to probe the environment, draft a tailored `_meta/local.md` recommendation, discuss modifications interactively with the operator, write/verify `_meta/local.md` only after confirmation while preserving strict frontmatter compliance, and deliver a complete Configuration Overview Report summarizing vault, projects, local paths, agents/multiplexers, verification results, and pending items.
- Skill, CLI package, marketplace bundle, `CHANGELOG.md`, starter vault ZIP, and tests are synchronized and passing (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `check-candidate.mjs`), ready to tag and publish the next release right after merge.

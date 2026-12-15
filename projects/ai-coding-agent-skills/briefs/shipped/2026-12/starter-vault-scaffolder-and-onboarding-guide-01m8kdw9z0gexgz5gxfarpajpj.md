---
title: Change Brief — Starter Vault Scaffolder, Multi-Project Bootstrap & Dual-Audience Onboarding Guide
type: brief
project: ai-coding-agent-skills
slug: starter-vault-scaffolder-and-onboarding-guide
change_id: starter-vault-scaffolder-and-onboarding-guide-01m8kdw9z0gexgz5gxfarpajpj
github_issue: 133
lane: shipped
status: shipped
stage: finishing
prs: "134, 135"
worktree_head: a6cdc8116ff6037fe861a1a52b4bd056bf627d39
next_action: "PR #134 remediation a6cdc81 gates, delta review, push, thread resolution & merge in w1:p29"
depends_on: delivery-ops-dataview-and-handover-templates-01m8hyfrzda2za2xyegrezsfb3
scope_paths: skills/delivery-operations/wiki-delivery-sync, skills/delivery-operations/AGENTS.md, scripts/build-distribution.mjs, scripts/AGENTS.md, docs/getting-started.md, docs/delivery-operations.md, docs/openspec-installation.md, docs/claude-installation.md, docs/openspec-workflow.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, openspec/specs/delivery-wiki, tests/delivery-operations.test.mjs, tests/publishing.test.mjs, tests/local-profile-installation.test.mjs, tests/native-installation.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: delivery-wiki
updated: 2026-12-01
shipped_date: 2026-12-01
shipped_commit: 4ad16ac
receipt_sha256: none
summary: "Shipped starter vault scaffolder, multi-project bootstrap, and dual-audience onboarding guide (PR #134 at 7024722, Pages parity 164/164, closure PR #135 at 4ad16ac, Issue #133 closed)."
---

# Change Brief: Starter Vault Scaffolder, Multi-Project Bootstrap & Dual-Audience Onboarding Guide

## Goal

Package the executable Dataview vault runtime (`lib.mjs`, `wiki.mjs`, `wiki-check.mjs`, `.githooks/pre-commit`) directly inside `wiki-delivery-sync` with cross-platform (`linux` / `darwin` / `win32`) `init`, `project-add`, and `upgrade` subcommands, a build-generated `delivery-wiki-starter.zip` download artifact, and a dual-audience (human + AI coding agent) Starter `README.md` / Getting Started guide featuring concise value-add orientation, basic Mermaid diagrams, and 3-tier copy-paste setup prompts. **Fail-closed alternative:** never overwrite existing user `AGENTS.md`, `PROJECT.md`, or tracked files without an explicit preview and confirmation; if GitHub CLI (`gh`) or an optional reviewer CLI is absent during bootstrap, complete offline local scaffolding cleanly and report remaining optional steps via `doctor`.

## Dependencies & Sequencing

- Builds on [[delivery-ops-dataview-and-handover-templates-01m8hyfrzda2za2xyegrezsfb3]] (Dataview lane templates, shipped at `b917342a`). Accepts explicit `$REPO_ROOT` and `$RECORDS_ROOT` paths across Linux, macOS, and Windows in gitignored `_meta/local.md` without blocking on future XDG default path resolution in `openspec-delivery`.
- Upstreamed from the live prototype in [[concepts/getting-started]] and `projects/wiki` (`scripts/wiki.mjs`, `scripts/wiki-check.mjs`).

## Scope

1. **Single-Source Vault Runtime & Lifecycle Subcommands in `wiki-delivery-sync`:**
   - Bundle `scripts/{lib.mjs,wiki.mjs,wiki-check.mjs}` and `.githooks/pre-commit` inside `skills/delivery-operations/wiki-delivery-sync/` so the skill owns the canonical runtime (eliminating manual fork-and-strip of the live dogfood wiki).
   - Add three subcommands to `wiki.mjs` (all supporting `--dry-run` preview):
     - `init --vault <dir>`: scaffolds a clean Dataview vault (`README.md`, `AGENTS.md`, `index.md`, `hot.md`, `log.md`, `GLOSSARY.md`, `_meta/voice.md`, gitignored `_meta/local.md`, `projects/wiki/`, `runbooks/`, `scripts/`, `.githooks`), sets `git config core.hooksPath .githooks` (and checks `core.longpaths=true` on Windows), and passes `wiki-check`.
     - `project-add --project <slug> --repo <owner/name> --repo-root <abs-path>`: creates `projects/<slug>/{PROJECT.md,TRAIN.md,briefs/{now,next,later,parked,shipped/}}`, registers `[[projects/<slug>/TRAIN]]` in `hot.md`, writes the gitignored `_meta/local.md` binding across Linux/macOS/Windows paths, previews target-repo `AGENTS.md` / `openspec` onboarding, and runs `doctor` + `reconcile`.
     - `upgrade --vault <dir>`: refreshes `scripts/` and `runbooks/adapters/` from the installed `wiki-delivery-sync` version without touching `projects/*`, `decisions/*`, `logs/*`, or `_meta/local.md`.
2. **Cross-Platform Parity (Linux, macOS, Windows):**
   - Support Windows drive/UNC path parsing in `_meta/local.md`, Windows path-hygiene rules (`%USERPROFILE%` expanded paths and `AppData` local/roaming directories) alongside Linux/macOS rules in `wiki-check.mjs`, `core.longpaths` preflight in `doctor` on `win32`, and bounded `EPERM`/`EBUSY` rename retry when Obsidian or OS indexers hold transient file handles.
3. **Dual-Audience Starter `README.md` & Getting Started Guide (`docs/getting-started.md` + starter vault `README.md`):**
   - **Short human + agent introduction (< 250 words) + Separation Rule of Thumb:** Plain-language explanation of the two-layer model, concrete value-add, and the 3-way separation rule of thumb (commit-coupled `<product-repo>` vs. cross-project `<wiki-repo>` vs. untracked OS-local config/records, plus the two-way intent-first pushback rule).
   - **GitHub + Obsidian link compatibility:** Use standard relative Markdown links (`[Label](relative/path.md#anchor)`) across static vault and starter docs (enforced by `wiki-check.mjs` alongside `[[<change_id>]]` brief links) so navigation works natively on both GitHub and Obsidian.
   - **Basic Mermaid visuals only:** High-level flowcharts (Two-Layer Architecture, 2-Touch Delivery Loop, and Separation Routing) linking out to deeper guides (`docs/openspec-workflow.md`, `docs/delivery-operations.md`, `concepts/release-train-framework.md`, `concepts/operator-prompting-guide.md`) instead of duplicating reference prose.
   - **Progressive AI-Agent Onboarding Prompts (Tiers 1–3):** Copy-paste starter prompts for Stage 1 (single-repo OpenSpec setup), Stage 2 (multi-project Obsidian Dataview wiki creation + repo registration), and Stage 3 (optional standalone Direct-CLI reviewer + harness adapter qualification), paired with explicit preview-before-write agent instructions.
4. **Downloadable Starter Artifact & Tests:**
   - Emit `delivery-wiki-starter.zip` during `dist/downloads/` build from the same `wiki-delivery-sync` scaffolder so non-CLI / GitHub template adopters get an identical clean vault.
   - Target Test Seams: `wiki.mjs` (`init`, `project-add`, `upgrade` `--dry-run` and idempotency), cross-platform path/hygiene unit tests (`linux` / `darwin` / `win32`), and packaging parity tests ensuring zero drift between `wiki-delivery-sync` and `delivery-wiki-starter.zip`.

## Hard Invariants

- Never turn the operational wiki into a second mutable task list; OpenSpec `tasks.md` inside each target repository remains the sole task authority.
- Never write or commit machine-local paths (`$HOME`, `<USER_HOME>`, `%USERPROFILE%`, `%APPDATA%`) into tracked vault or repository files; `_meta/local.md` must be verified gitignored and untracked before writing local bindings.
- Agent-guided setup must preview file creations/edits and obtain operator confirmation per root (`vault` vs. each `target repo`) before mutating existing files.

## Non-Goals

- Requiring Tier 3 (external reviewer `host.json` or terminal multiplexer panes) just to adopt Tier 1 (single-repo OpenSpec) or Tier 2 (multi-project vault).
- Maintaining a second hand-edited template repository separate from `wiki-delivery-sync`.

## Done Looks Like

- **Planning acceptance:** Proposal, design, and specs define `init`, `project-add`, `upgrade`, `delivery-wiki-starter.zip` packaging, cross-platform (`linux`/`darwin`/`win32`) path handling, and the dual-audience `README.md` + `docs/getting-started.md` layout without duplicating deep reference docs.
- **Execution acceptance:** A clean scratch run of `wiki.mjs init` + `project-add` across 2 mock repos passes `wiki-check --strict`, `doctor`, and `reconcile`; `delivery-wiki-starter.zip` builds cleanly and matches scaffolded output; all Linux/macOS/Windows unit tests and independent review pass with zero findings.

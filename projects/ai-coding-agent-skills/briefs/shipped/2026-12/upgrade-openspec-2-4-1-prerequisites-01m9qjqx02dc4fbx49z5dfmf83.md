---
title: Change Brief — Upgrade OpenSpec Baseline, CI, Docs & Skills to v2.4.1
type: brief
project: ai-coding-agent-skills
slug: upgrade-openspec-2-4-1-prerequisites
change_id: upgrade-openspec-2-4-1-prerequisites-01m9qjqx02dc4fbx49z5dfmf83
github_issue: 917
prs: "920, 921"
lane: shipped
status: shipped
stage: merged
priority: 95
depends_on: none
scope_paths: .github/workflows/ci.yml, AGENTS.md, README.md, CHANGELOG.md, .claude-plugin/marketplace.json, plugin.json, .agents/plugins/marketplace.json, .codex-plugin/plugin.json, .cursor-plugin/plugin.json, .cursor-plugin/marketplace.json, packages/delivery-wiki-cli/package.json, scripts/build-release-notes.mjs, docs-lab/start/environment-preparation.md, docs/claude-installation.md, docs/configurable-backends.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/getting-started.md, docs/openspec-installation.md, docs/openspec-metadata.md, docs/openspec-operator-runbook.md, docs/openspec-operator-tutorial.md, docs/openspec-workflow.md, docs/worker-runtime.md, skills/software-development/AGENTS.md, skills/software-development/openspec-delivery/SKILL.md, skills/software-development/openspec-delivery/references/delivery-policy.md, skills/software-development/openspec-next/SKILL.md, skills/delivery-operations/AGENTS.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, tests/agent-setup.test.mjs, tests/ci-supply-chain.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-wave-train.mjs, tests/delivery-operations.test.mjs, tests/delivery-runtime-setup.mjs, tests/openspec-cli-compatibility.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: ci-supply-chain, delivery-wiki, openspec-integration
next_action: "PR #920 merged at d154b9bf; archiving Wave 130 (#917, #918)"
worktree_head: d154b9bf81fa114245c6423d4f1669432b3233a9
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: d154b9bf
receipt_sha256: none
summary: "Upgraded OpenSpec CLI baseline, CI, docs, manifests, skills, specs, and live compatibility probe to v2.4.1 with openspec-delivery 1.28.0 and wiki-delivery-sync 1.24.0"
---

# Change Brief: Upgrade OpenSpec Baseline, CI, Docs & Skills to `v2.4.1`

## Goal

Upgrade the repository's pinned OpenSpec CLI baseline, CI verification workflow, current documentation, skill prerequisites, and live compatibility probe from OpenSpec `2.4.0` to **`v2.4.1`** (`https://github.com/Fission-AI/OpenSpec/releases/tag/v2.4.1`, `@fission-ai/openspec@2.4.1`), building on Wave 128 #905's `2.4.1` feature compatibility so the entire repository and CI run directly on `2.4.1`.

## Scope

1. **CI & Release Notes Pin Update (`.github/workflows/ci.yml`, `scripts/build-release-notes.mjs`, `tests/ci-supply-chain.test.mjs`):**
   - Pin `.github/workflows/ci.yml` to `@fission-ai/openspec@2.4.1` and assert `openspec --version = 2.4.1`.
   - Update `scripts/build-release-notes.mjs` and `tests/ci-supply-chain.test.mjs` to match `2.4.1`.
2. **Synchronized Current Documentation & Guides (`AGENTS.md`, `README.md`, `docs-lab/start/environment-preparation.md`, `docs/*.md`):**
   - Update all current OpenSpec `2.4.0` baseline references, install commands (`npm install --global --ignore-scripts @fission-ai/openspec@2.4.1`), tarball/release URLs (`https://github.com/Fission-AI/OpenSpec/releases/tag/v2.4.1`, `https://registry.npmjs.org/@fission-ai/openspec/-/openspec-2.4.1.tgz`), and `openspec 2.4.1` guidance across `AGENTS.md`, `README.md`, `docs-lab/start/environment-preparation.md`, `docs/claude-installation.md`, `docs/configurable-backends.md`, `docs/delivery-operations.md`, `docs/environment-preparation.md`, `docs/getting-started.md`, `docs/openspec-installation.md`, `docs/openspec-metadata.md`, `docs/openspec-operator-runbook.md`, `docs/openspec-operator-tutorial.md`, `docs/openspec-workflow.md`, and `docs/worker-runtime.md`.
   - Keep root `README.md <= 300` lines / `<= 16,000` bytes and preserve historical archive entries and `CHANGELOG.md` history untouched.
3. **Skills, Mechanical Companions & Harness Manifests:**
   - Update `2.4.0` references in `skills/software-development/openspec-delivery/{SKILL.md, references/delivery-policy.md}`, `skills/software-development/openspec-next/SKILL.md`, `skills/software-development/AGENTS.md`, and `skills/delivery-operations/wiki-delivery-sync/{references/local-environment-onboarding.md, scripts/wiki-env-probe.mjs}` (requiring `2.4.1+` baseline cleanly).
   - Bump affected skill and bundle versions across all root `AGENTS.md` `openspec-mechanical-companions` and harness manifests (`openspec-delivery` `1.27.0 -> 1.28.0`, `openspec-next` `0.11.3 -> 0.11.4`, `openspec-development` `1.27.0 -> 1.28.0` across `.claude-plugin/marketplace.json`, `plugin.json`, `.agents/plugins/marketplace.json`, `.codex-plugin/plugin.json`, `.cursor-plugin/plugin.json`, `.cursor-plugin/marketplace.json`; `wiki-delivery-sync` `1.23.0 -> 1.24.0`, `packages/delivery-wiki-cli/package.json` `1.23.0 -> 1.24.0`, `scaffold.mjs`, `delivery-operations` `1.30.0 -> 1.31.0`).
4. **Specs & Compatibility Verification (`openspec/specs/{ci-supply-chain, delivery-wiki, openspec-integration}`, `tests/openspec-cli-compatibility.mjs`, `npm run test:openspec`):**
   - Update delta specs for `ci-supply-chain`, `delivery-wiki`, and `openspec-integration` to `2.4.1` (keeping `openspec-delivery/SKILL.md <= 30,154 B` exact ratchet and projected `openspec/specs/delivery-wiki/spec.md <= 36,000 B` with `0` `headroomAlerts`).
   - Update `tests/openspec-cli-compatibility.mjs`, `tests/agent-setup.test.mjs`, `tests/delivery-operations.test.mjs`, `tests/delivery-operations-supervisor.test.mjs`, and `tests/delivery-runtime-setup.mjs`, and execute the live `npm run test:openspec` compatibility probe against host `openspec 2.4.1`.

## Hard Invariants

- Exact `openspec-delivery/SKILL.md` byte ratchet (`<= 30,154 B`, lowering ceiling if shrunk) and projected `openspec/specs/delivery-wiki/spec.md <= 36,000 B` (`0` `headroomAlerts`).
- Zero stale active `2.4.0` prerequisite pins outside `openspec/changes/archive/**` and historical `CHANGELOG.md` entries.
- Never auto-pass `--force` to `openspec init` or `openspec update`; keep `npm run test:openspec` passing live against `openspec 2.4.1`.

## Non-Goals

- Modifying `skills/autonomous-ai-agents/**` or `tests/review-direct-runtime.test.mjs` (owned by parallel Wave 130 `harden-windows-direct-reviewer-help-settlement-01m9qjqx6fg1crswba79btm0gc`).

## Done Looks Like

- CI, docs, skills, specs, and `npm run test:openspec` all pin and pass on OpenSpec `v2.4.1`, with synchronized plugin/harness manifests and `0` `headroomAlerts`.

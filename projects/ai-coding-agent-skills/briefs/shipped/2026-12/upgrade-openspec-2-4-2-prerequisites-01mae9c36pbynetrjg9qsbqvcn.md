---
title: Change Brief — Upgrade OpenSpec Baseline, CI, Docs & Skills to v2.4.2
type: brief
project: ai-coding-agent-skills
slug: upgrade-openspec-2-4-2-prerequisites
change_id: upgrade-openspec-2-4-2-prerequisites-01mae9c36pbynetrjg9qsbqvcn
github_issue: 994
prs: "995, 996"
lane: shipped
status: shipped
stage: shipped
worktree_head: a97e19313dd06b647838ac4460ed7ea5337fb09e
next_action: "Shipped via PRs #995 and #996 (Issue #994 closed)"
track: compatibility
priority: 95
depends_on: none
scope_paths: .github/workflows/ci.yml, AGENTS.md, README.md, CHANGELOG.md, .claude-plugin/marketplace.json, plugin.json, .agents/plugins/marketplace.json, .codex-plugin/plugin.json, .cursor-plugin/plugin.json, .cursor-plugin/marketplace.json, packages/delivery-wiki-cli/package.json, scripts/build-release-notes.mjs, docs-lab/, docs/, openspec/specs/, skills/software-development/AGENTS.md, skills/software-development/openspec-delivery/SKILL.md, skills/software-development/openspec-delivery/references/delivery-policy.md, skills/software-development/openspec-next/SKILL.md, skills/delivery-operations/AGENTS.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, tests/
scope_specs: ci-supply-chain, delivery-wiki, openspec-integration, release-train-supervision, local-skill-installation
updated: 2026-12-22
shipped_date: 2026-12-22
shipped_commit: a97e19313dd06b647838ac4460ed7ea5337fb09e
receipt_sha256: none
summary: "Upgraded OpenSpec baseline, CI, docs, skills, companions, and WSL2 live probe to v2.4.2 (#994)"
---

# Change Brief: Upgrade OpenSpec Baseline, CI, Docs & Skills to `v2.4.2`

## Goal

Upgrade the repository's pinned OpenSpec CLI baseline, CI verification workflow, current documentation, skill prerequisites, and live compatibility probe from OpenSpec `2.4.1` to **`v2.4.2`** (`https://github.com/Fission-AI/OpenSpec/releases/tag/v2.4.2`, `@fission-ai/openspec@2.4.2`, tag `f90c42794873165a306fc22c362b3eeeca9ab67c` -> commit `4f28a56a994ddbcdd647c1639036ab8c8b6d62a6`).

### Upstream Release `v2.4.2` Summary
- **PR `#2454` (`328b4e8`):** Refactors `skills/openspec-explore/SKILL.md` to less than half its previous length (~1,400 words vs ~3,300), moving change creation and un-initialized project recovery steps into two new reference files (`skills/openspec-explore/references/create-change.md` and `skills/openspec-explore/references/project-recovery.md`) while keeping store rules, custom schemas, Create lifecycle actions, and no-code-write guards intact.
- **NPM artifact:** `@fission-ai/openspec@2.4.2` (`https://registry.npmjs.org/@fission-ai/openspec/-/openspec-2.4.2.tgz`, integrity `sha512-Ys5uQAjCtEnMUw7PD3EfFNTd666hKZB3Rowby/a1/O4aZe3ACiO2rlYXH88XFn5QBRDbBebT3p5wfkejXYGRTQ==`).

## Scope

1. **Upstream Compatibility Probe & Skill Hash Pin (`tests/openspec-cli-compatibility.mjs`):**
   - Update `version` (`2.4.1 -> 2.4.2`), `commit` (`4f28a56a994ddbcdd647c1639036ab8c8b6d62a6`), tarball URL, and `sri` integrity hash.
   - Update `workflowSkills.explore` (`openspec-explore/SKILL.md` SHA-256 at `v2.4.2`) and update installation/file assertions for the newly added `skills/openspec-explore/references/{create-change.md, project-recovery.md}` files.
   - Verify whether any `routerFiles` hashes or CLI outputs changed in `v2.4.2` and run `npm run test:openspec` live against `@fission-ai/openspec@2.4.2`.
2. **CI & Release Notes Pin Update (`.github/workflows/ci.yml`, `scripts/build-release-notes.mjs`, `tests/ci-supply-chain.test.mjs`):**
   - Pin `.github/workflows/ci.yml` to `@fission-ai/openspec@2.4.2` (plus exact tarball/integrity if pinned) and assert `openspec --version = 2.4.2`.
   - Update `scripts/build-release-notes.mjs` and `tests/ci-supply-chain.test.mjs` to match `2.4.2`.
3. **Synchronized Current Documentation, Guides & Specs (`AGENTS.md`, `README.md`, `docs/*.md`, `docs-lab/**/*.md`, `openspec/specs/`):**
   - Update active OpenSpec `2.4.1` baseline pins, install commands (`npm install --global --ignore-scripts @fission-ai/openspec@2.4.2`), release/tarball URLs, and prerequisite references across root `AGENTS.md`, `README.md`, `docs/*.md`, `docs-lab/**/*.md`, and affected specs (`ci-supply-chain`, `delivery-wiki`, `openspec-integration`, `release-train-supervision`, `local-skill-installation`).
   - Preserve historical `openspec/changes/archive/**` records and historical `CHANGELOG.md` entries untouched; keep root `AGENTS.md` and `openspec/specs/*.md` within `check:candidate` byte caps with `0` `headroomAlerts`.
4. **Skills, Mechanical Companions, Harness Manifests & Tests:**
   - Update `2.4.1` baseline checks in `skills/software-development/{AGENTS.md, openspec-delivery/SKILL.md, openspec-delivery/references/delivery-policy.md, openspec-next/SKILL.md}` and `skills/delivery-operations/{AGENTS.md, release-train-supervisor/SKILL.md, release-train-supervisor/references/driver-safeguards.md, wiki-delivery-sync/SKILL.md, wiki-delivery-sync/scripts/wiki-env-probe.mjs}`.
   - Bump affected skill and bundle versions across `openspec-mechanical-companions` and harness manifests (`.claude-plugin/marketplace.json`, `plugin.json`, `.agents/plugins/marketplace.json`, `.codex-plugin/plugin.json`, `.cursor-plugin/plugin.json`, `.cursor-plugin/marketplace.json`, `packages/delivery-wiki-cli/package.json`), and update all matching assertions across `tests/*.{mjs,js}`.

## Hard Invariants

- Prerequisite host readiness: before dispatching live `npm run test:openspec` / Driver work under a `2.4.2` pin, operator upgrades global `@fission-ai/openspec` on the Supervisor host to `2.4.2` (never run `openspec init --force` or `openspec update --force` inside Driver/Supervisor turns).
- Preserve all byte ratchets (`openspec-delivery/SKILL.md`, root `AGENTS.md`, `openspec/specs/*.md`) with `0` `headroomAlerts` on `node scripts/check-candidate.mjs --json`.
- Leave `openspec/changes/archive/**` and prior `CHANGELOG.md` entries untouched; update only active prerequisites and add a new changelog entry.

## Non-Goals

- Altering upstream `openspec` behavior or changing unrelated `openspec-explore` prose in this repository.

## Done Looks Like

- CI, docs, skills, specs, manifests, tests, and `npm run test:openspec` all pin and pass on OpenSpec `v2.4.2` (`@fission-ai/openspec@2.4.2`), with `0` `headroomAlerts` and clean `openspec validate --all --strict`.

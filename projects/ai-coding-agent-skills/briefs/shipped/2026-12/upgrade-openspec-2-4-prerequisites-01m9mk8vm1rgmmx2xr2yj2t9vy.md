---
title: Change Brief — Upgrade OpenSpec Prerequisites to 2.4.0 (Presets, Dedicated Store Checkouts, Update Asks)
type: brief
project: ai-coding-agent-skills
slug: upgrade-openspec-2-4-prerequisites
change_id: upgrade-openspec-2-4-prerequisites-01m9mk8vm1rgmmx2xr2yj2t9vy
github_issue: 789
lane: shipped
status: shipped
stage: pr-open
prs: "791, 792"
worktree_head: 36cdaef436b23060a088e9478ccc279e016f7515
next_action: "Waiting for PR #791 CI and Aikido checks to settle"
track: product
priority: 96
depends_on: none
scope_paths: .github/workflows/ci.yml, skills/software-development/openspec-delivery, skills/software-development/openspec-next, skills/software-development/AGENTS.md, scripts/build-release-notes.mjs, docs/openspec-installation.md, docs/openspec-workflow.md, docs/openspec-metadata.md, docs/openspec-operator-tutorial.md, docs/openspec-operator-runbook.md, docs/claude-installation.md, docs/configurable-backends.md, docs/getting-started.md, docs/worker-runtime.md, openspec/specs/openspec-integration, openspec/specs/ci-supply-chain, tests/openspec-cli-compatibility.mjs, tests/openspec-cli-lifecycle.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-runtime-setup.mjs, tests/agent-setup.test.mjs, tests/ci-supply-chain.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md
scope_specs: openspec-integration, ci-supply-chain
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 30941fbf92e675bd2be8bf2988f93cb3b8c8c941
receipt_sha256: none
summary: "Adopted @fission-ai/openspec 2.4.0 with live Linux verification, fail-closed presets/dedicated-store governance, and update --dry-run --json asks support"
---

# Change Brief: Upgrade OpenSpec Prerequisites to `2.4.0` (Presets, Dedicated Store Checkouts, Update Asks)

## Goal

Adopt `@fission-ai/openspec` **`2.4.0`** ("Presets, dedicated store checkouts", released `2026-12-11T22:49:27Z`) across `grewety/ai-coding-agent-skills`—verifying live CLI compatibility in isolated scratch repositories, defining fail-closed governance boundaries for upstream **Presets** (`openspec preset add/update/extract`), **Dedicated Store Checkouts** (`checkout: dedicated`, `openspec store bind/unbind`, `--store <id>`), and **`openspec update --dry-run --json` `asks` reporting**, and synchronizing all prerequisite pins, CI workflows, specs, docs, release-note generators, and compatibility tests. **Fail-closed alternative:** if live scratch-repo verification of `openspec 2.4.0` reveals any breaking regression in `openspec validate --strict`, `openspec archive`, `openspec init`, or `openspec update` skill-package hygiene, record the exact blocker and retain `2.3.0` as the verified pin until resolved.

## Upstream Release Evidence (`Fission-AI/OpenSpec`, Verified 2026-12-12)

- **Release:** `v2.4.0 - Presets, dedicated store checkouts` (published `2026-12-11T22:49:27Z`, `https://github.com/Fission-AI/OpenSpec/releases/tag/v2.4.0`).
- **Git tags & commit:**
  - `refs/tags/v2.4.0` -> commit **`ba2f20bb44853bdd7a1147ee390c4de89c9338c5`**
  - `refs/tags/@fission-ai/openspec@2.4.0` (annotated `476883f44b197858f84c8a71386898f889e8d50d`, peeled **`ba2f20bb44853bdd7a1147ee390c4de89c9338c5`**)
- **npm package & integrity:**
  - Tarball: `https://registry.npmjs.org/@fission-ai/openspec/-/openspec-2.4.0.tgz`
  - SRI: `sha512-FJTFweSS7fTSRQkK3wPkQk7j+QbBqHi4RX30uGQMJpJVtffaPyM/sIdTXOKwyiNAYFZVV6lOeqqWO8fQVT7eRQ==`
  - Node engine: `>=22.20.0` (unchanged from `2.3.0`).
- **Functional changes affecting this repository:**
  1. **Opt-in Presets (`openspec preset add`, `openspec preset update`, `openspec preset extract`):** Shares a schema plus context, rules, operation guidance, and lifecycle actions from a git repo or local folder across projects. Older OpenSpec versions silently ignore preset links without warning; presets are opt-in and carry zero additional Git, GitHub, ticket, spend, or publication authority.
  2. **Opt-in Dedicated Store Checkouts (`checkout: dedicated`, `openspec store bind`, `openspec store unbind`, `--store <id>`):** Lets parallel worktrees/clones use separate checkouts of an external store so concurrent agent sessions do not collide on shared planning files; shared checkouts remain the default. Must still honor repository-local task/Git authority and fail closed on missing/broken store config.
  3. **Improved `openspec update --dry-run --json` (`asks`):** Reports whether an interactive update would prompt, letting non-interactive automation and skills avoid unexpected interactive prompts.
  4. **Fixed broken store configuration handling:** `/openspec` reports the configuration error and remediation guidance instead of silently skipping OpenSpec.

## Scope

1. **Live Scratch-Repo Verification & Compatibility Suite (`tests/openspec-cli-compatibility.mjs`, `tests/openspec-cli-lifecycle.mjs`, `tests/delivery-operations-supervisor.test.mjs`, `tests/delivery-runtime-setup.mjs`, `tests/agent-setup.test.mjs`, `tests/ci-supply-chain.test.mjs`):**
   - Update pinned release metadata to `@fission-ai/openspec@2.4.0`, tag `refs/tags/@fission-ai/openspec@2.4.0` (and note `v2.4.0`), commit `ba2f20bb44853bdd7a1147ee390c4de89c9338c5`, tarball SRI, and freshly verified SHA-256 hashes for the 7 required upstream workflow skills plus the optional `openspec` router.
   - Verify in isolated scratch fixtures (`HOME`, `USERPROFILE`, `XDG_CONFIG_HOME` isolated; never mutating real profiles):
     - `openspec init`, `openspec update --dry-run --json` (verifying `asks` field behavior), `openspec update` project-local isolation, `openspec validate --all --strict`, `openspec archive`, and CLI help/inspection of `openspec preset` and `openspec store` subcommands.
   - Update pinned CI install assertions in `.github/workflows/ci.yml` (`@fission-ai/openspec@2.4.0`) and `tests/ci-supply-chain.test.mjs`, plus `2.4.0` assertions in `tests/delivery-operations-supervisor.test.mjs`, `tests/delivery-runtime-setup.mjs`, `tests/agent-setup.test.mjs`, and `scripts/build-release-notes.mjs` (preserving intentional legacy-version synthetic fixtures).
2. **Governance Boundaries & Spec Deltas (`skills/software-development/openspec-delivery`, `skills/software-development/openspec-next`, `openspec/specs/openspec-integration`, `openspec/specs/ci-supply-chain`):**
   - Document fail-closed governance boundaries for opt-in **Presets** (must be operator-reviewed/pinned; older CLIs ignore preset links silently; preset rules/lifecycle actions grant zero Git/GitHub/ticket/spend/publication authority) and **Dedicated Store Checkouts** (opt-in parallel isolation only; broken store config fails closed rather than silently skipping OpenSpec; native repository `tasks.md` and Driver-only writes remain intact).
   - Author clean OpenSpec deltas under `openspec/changes/upgrade-openspec-2-4-prerequisites-01m9mk8vm1rgmmx2xr2yj2t9vy/specs/{openspec-integration,ci-supply-chain}/spec.md` (**NO YAML frontmatter**, `## MODIFIED Requirements` only; never edit `openspec/specs/**` directly; preserve existing `MUST`/`SHALL` keyword convention or use `switch-normative` if applicable; keep projected specs strictly `< 32,000 B`).
   - Bump affected skill/plugin versions cleanly in `SKILL.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, and `tests/release-notes.test.mjs`.
3. **Synchronized Prerequisite Pins & Mechanical Companions:**
   - Update `2.4.0` pins, commit/tag provenance, SRI hash, and opt-in presets / dedicated store checkout / `update --dry-run --json` `asks` guidance across `README.md`, `AGENTS.md`, `skills/software-development/AGENTS.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/openspec-metadata.md`, `docs/openspec-operator-tutorial.md`, `docs/openspec-operator-runbook.md`, `docs/claude-installation.md`, `docs/configurable-backends.md`, `docs/getting-started.md`, and `docs/worker-runtime.md`.

## Hard Invariants

- **Governance authority stays fail-closed:** Upstream Presets, Dedicated Store Checkouts, Lifecycle Actions, and `/openspec` router chaining MUST NOT bypass ULID naming (`change-name.mjs`), `charter-v1` review, frozen-plan approval, Driver-only writes, or separate `/openspec-delivery finish` authority.
- **Strict scratch-only CLI probes:** Run all `openspec 2.4.0` probes strictly inside isolated scratch directories with credential-free `HOME`/`USERPROFILE`/`XDG_CONFIG_HOME`; never mutate real installed user profiles.
- **No direct edits to `openspec/specs/**` (`main_spec_edits` rule):** Apply spec updates via OpenSpec deltas only, preserving `openspec/specs/openspec-integration/spec.md` and `openspec/specs/ci-supply-chain/spec.md` strictly `< 32,000 B` (and within all `check-candidate.mjs` byte/file caps).
- **Exact upstream provenance:** Record only live-verified tag, commit (`ba2f20bb44853bdd7a1147ee390c4de89c9338c5`), npm SRI, and per-file SHA-256 hashes from live `openspec 2.4.0` verification.
- **Public-repo hygiene:** Keep all tracked files free of machine-local paths, usernames, and private host configs.
- **Do NOT touch `scripts/spec-semantic-lint.mjs` or `tests/openspec-metadata.test.mjs`** (keeps this brief 100% file-disjoint with Wave 104-A `spec-semantic-lint-preamble-optins-and-w103-r1-polish-01m9mk2a50sep1dxx6axrebt9d` for parallel execution).

## Non-Goals

- Modifying archived changes under `openspec/changes/archive/` (immutable history).
- Enabling OpenSpec Presets or Dedicated Store Checkouts in `grewety/ai-coding-agent-skills` itself (both remain opt-in).
- Upgrading the operator's host machine global `openspec` binary (`2.2.0` -> `2.4.0`) or installed agent skills automatically without separate operator authorization.

## Done Looks Like

- `@fission-ai/openspec` `2.4.0` is live-verified against isolated scratch fixtures (`npm run test:openspec`, targeted `test-shard.mjs` covering compatibility/lifecycle/supervisor/supply-chain/packaging/release-notes tests, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` passing with `0` failures, `0` warnings, `0` `headroomAlerts`).
- All prerequisite pins (`2.4.0`, commit `ba2f20bb44853bdd7a1147ee390c4de89c9338c5`, SRI), CI workflow pins, specs, docs, release notes, and packaging tests are synchronized within all byte/file caps.

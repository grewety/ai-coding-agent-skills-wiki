---
title: Change Brief — Upgrade OpenSpec 2.3.0 Prerequisites and Lifecycle Actions Compatibility
type: brief
project: ai-coding-agent-skills
slug: upgrade-openspec-2-3-prerequisites
change_id: upgrade-openspec-2-3-prerequisites-01m8yfr4tw952dynqesd0byapg
github_issue: 211
prs: "212, 213"
lane: shipped
status: shipped
stage: archiving
worktree_head: 9515def
next_action: "Merge archive PR #213 when Windows CI finishes, clean up worktrees/Orca, and brief-ship"
priority: 6
depends_on: delivery-speed-ci-and-review-reliability-01m92f85zz6rpfzeq1rfh8yb6g
scope_paths: skills/software-development/openspec-delivery, skills/software-development/openspec-next, skills/software-development/AGENTS.md, scripts/build-release-notes.mjs, docs/openspec-installation.md, docs/openspec-workflow.md, docs/openspec-metadata.md, docs/openspec-operator-tutorial.md, docs/openspec-operator-runbook.md, docs/claude-installation.md, docs/configurable-backends.md, docs/worker-runtime.md, openspec/specs/openspec-integration, tests/openspec-cli-compatibility.mjs, tests/openspec-cli-lifecycle.mjs, tests/delivery-runtime-setup.mjs, tests/agent-setup.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, .claude-plugin/marketplace.json, README.md, AGENTS.md
scope_specs: openspec-integration
updated: 2026-12-05
shipped_date: 2026-12-05
shipped_commit: a755745
receipt_sha256: none
summary: "Adopted OpenSpec 2.3.0 with Lifecycle Actions fail-closed boundaries, project-local update isolation, verified tag and SRI pins, and archived change closure"
---

# Change Brief: Upgrade OpenSpec 2.3.0 Prerequisites and Lifecycle Actions Compatibility

## Goal

Adopt `@fission-ai/openspec` **`2.3.0`** ("Lifecycle Actions", released 2026-12-02) across `grewety/ai-coding-agent-skills`—verifying live CLI compatibility in isolated scratch repositories, defining fail-closed governance boundaries for upstream **Lifecycle Actions** (`openspec/config.yaml` + `openspec lifecycle actions`), aligning with the `openspec update` project-local isolation fix and upstream tag-naming change (`@fission-ai/openspec@2.3.0`), and synchronizing all prerequisite pins, documentation, release-note generators, and compatibility tests. **Fail-closed alternative:** if live scratch-repo verification of `openspec 2.3.0` reveals any breaking regression in `openspec validate --strict`, `openspec archive`, `openspec init`, or `openspec update` skill-package hygiene, record the exact blocker and retain `2.2.0` as the verified pin until resolved.

## Upstream Release Evidence (`Fission-AI/OpenSpec`, Verified 2026-12-03)

- **Release:** `v2.3.0 - Lifecycle Actions` (published `2026-12-02T23:48:05Z`, `https://github.com/Fission-AI/OpenSpec/releases/tag/%40fission-ai/openspec%402.3.0`).
- **Git tag & commit shift (breaking assumption in 2.2.0 probe):** Upstream no longer publishes a `v2.3.0` tag; the release tag is **`refs/tags/@fission-ai/openspec@2.3.0`** (annotated tag `c545c34a74d1e8ed7cdcbe3de2c2f431eb9119c0`, peeled commit **`1cd87c4e811dbfe6f3bd380fe111aafa2fee017e`**). `tests/openspec-cli-compatibility.mjs` and `docs/openspec-installation.md` currently assume `refs/tags/v${version}` / `--branch v2.2.0`.
- **npm package & integrity:**
  - Tarball: `https://registry.npmjs.org/@fission-ai/openspec/-/openspec-2.3.0.tgz`
  - SRI: `sha512-WhV/S7DBDKW0ukNjfIXV8nNpmUCK6u/1xGvpudWBgztnBNbwMsBCjuwL56InmIwhXQI9iEC8IWo9wrfrcLs6VQ==`
  - Node engine: `>=22.20.0` (unchanged from `2.2.0`).
- **Functional changes affecting this repository:**
  1. **Opt-in Lifecycle Actions (`openspec/config.yaml` & `openspec lifecycle actions`):** Lets projects define `auto` or `suggest` agent instructions before/after creating, implementing, or archiving a change. These are agent instructions (not background jobs or enforced CI gates) and must not override governed delivery boundaries.
  2. **Fixed `openspec update` project-local isolation:** Running `openspec update` in a project with project-scoped skills **no longer modifies global `~/.agents/skills`**. Directly affects `AGENTS.md`, `docs/openspec-installation.md`, and `tests/openspec-cli-compatibility.mjs` (`probeRepair`, which previously asserted joint project+global refresh from a project cwd).
  3. **Router & archive handoff consistency:** `/openspec` refuses to improvise when a required skill is missing (preserving completed steps and instructing how to add the missing skill); `openspec-update-change` now directs to the archive workflow rather than the CLI archive command; onboarding uses the standard archive workflow.

## Scope

1. **Live Scratch-Repo Verification & Compatibility Suite (`tests/openspec-cli-compatibility.mjs`, `tests/openspec-cli-lifecycle.mjs`, `tests/delivery-runtime-setup.mjs`, `tests/agent-setup.test.mjs`):**
   - Update pinned release metadata to `@fission-ai/openspec@2.3.0`, tag `refs/tags/@fission-ai/openspec@2.3.0`, commit `1cd87c4e811dbfe6f3bd380fe111aafa2fee017e`, tarball SRI, and fresh SHA-256 hashes for the 7 required workflow skills plus the optional `openspec` router (including all `references/` files).
   - Verify in isolated scratch fixtures (`HOME`, `USERPROFILE`, `XDG_CONFIG_HOME` isolated; never mutating real profiles):
     - `openspec init` (core and custom profiles, project and global scopes).
     - `openspec update` verifying the **2.3.0 project-local isolation fix** (updating a project-scoped checkout repairs project skills/references without modifying global `~/.agents/skills`, while global-scoped `openspec update` repairs global skills cleanly) and zero sibling-skill clobbering.
     - `openspec lifecycle actions` CLI inspection (default empty/opt-in and configured fixture) alongside `openspec new change`, `openspec validate --strict`, and `openspec archive`.
   - Update version-pin assertions across `tests/delivery-runtime-setup.mjs`, `tests/agent-setup.test.mjs`, and `scripts/build-release-notes.mjs` (preserving intentional legacy-version synthetic fixtures).
2. **Lifecycle Actions & Router Governance Boundaries (`skills/software-development/openspec-delivery`, `skills/software-development/openspec-next`, `openspec/specs/openspec-integration`):**
   - Document the fail-closed boundary between upstream **Lifecycle Actions** (`auto`/`suggest` hooks in `openspec/config.yaml`) and this repository's governed SDLC:
     - Lifecycle actions are opt-in agent guidance and grant **zero** additional Git, GitHub, ticket, spend, or publication authority.
     - Neither `auto` lifecycle actions nor `/openspec` router chaining may bypass ULID naming (`change-name.mjs`), `charter-v1` planning review, frozen-plan approval, Driver-only task/Git writes, or separately authorized `/openspec-delivery finish` publication/archive.
     - Update the `openspec update` guidance to reflect the 2.3.0 project-local isolation fix while keeping scratch preflight and backup guidance intact.
   - Bump affected skill/plugin versions cleanly and verify `openspec/specs/openspec-integration/spec.md` stays strictly `<= 45,000` bytes (currently `44,855` bytes — tighten existing wording or split/compact carefully rather than breaching the ceiling).
3. **Synchronized Prerequisite Pins & Mechanical Companions:**
   - Update `@fission-ai/openspec` `2.3.0` pins, tag/commit clone commands (`--branch "@fission-ai/openspec@2.3.0"`), SRI hash, Lifecycle Actions boundary notes, and `openspec update` isolation behavior across `README.md`, `AGENTS.md`, `skills/software-development/AGENTS.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/openspec-metadata.md`, `docs/openspec-operator-tutorial.md`, `docs/openspec-operator-runbook.md`, `docs/claude-installation.md`, `docs/configurable-backends.md`, `docs/worker-runtime.md`, `.claude-plugin/marketplace.json`, `tests/claude-packaging.test.mjs`, and `tests/well-known-skills.test.mjs`.

## Hard Invariants

- **Governance authority stays fail-closed:** Upstream Lifecycle Actions (`auto` or `suggest`) and `/openspec` router chaining MUST NOT bypass ULID naming (`change-name.mjs`), `charter-v1` review, frozen-plan approval, Driver-only writes, or separate `/openspec-delivery finish` authority.
- **Strict scratch-only CLI probes:** Run `openspec 2.3.0` installation, `openspec init`, `openspec update`, and `openspec lifecycle actions` probes strictly inside isolated scratch directories with credential-free `HOME`/`USERPROFILE`/`XDG_CONFIG_HOME`; never mutate real installed user profiles.
- **Byte & packaging ceilings:** Keep `openspec/specs/openspec-integration/spec.md <= 45,000` bytes (currently `44,855` bytes, leaving `145` bytes of headroom before tightening), keep `openspec-delivery <= 50` files, and update all `openspec-mechanical-companions` in the same change.
- **Exact upstream provenance:** Record only verified tag (`@fission-ai/openspec@2.3.0`), peeled commit (`1cd87c4e811dbfe6f3bd380fe111aafa2fee017e`), npm SRI, and per-file SHA-256 hashes from live verification; never fabricate hashes or claim unverified Windows/macOS live probe coverage.
- **Public-repo hygiene:** Keep all tracked files free of machine-local paths, usernames, and private host configs.

## Non-Goals

- Modifying archived changes under `openspec/changes/archive/` (immutable history).
- Adopting custom project Lifecycle Actions in `grewety/ai-coding-agent-skills`'s own `openspec/config.yaml` unless explicitly requested in a separate change (Lifecycle Actions remain opt-in).
- Upgrading the operator's host machine global `openspec` binary or installed agent skills automatically without separate operator authorization.

## Done Looks Like

- `@fission-ai/openspec` `2.3.0` is live-verified against isolated scratch fixtures (`npm run test:openspec`, `npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`), including `openspec update` project-local isolation and `openspec lifecycle actions` inspection.
- All prerequisite pins (`2.3.0`, tag `@fission-ai/openspec@2.3.0`, commit `1cd87c4e811dbfe6f3bd380fe111aafa2fee017e`, SRI), Lifecycle Actions governance boundaries, and `openspec update` notes are synchronized across skills, specs, docs, release notes, and packaging tests within all byte/file limits.

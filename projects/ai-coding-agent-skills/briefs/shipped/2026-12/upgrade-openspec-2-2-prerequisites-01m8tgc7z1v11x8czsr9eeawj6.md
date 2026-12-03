---
title: Change Brief — Upgrade OpenSpec 2.2.0 Prerequisites & /openspec Router Compatibility
type: brief
project: ai-coding-agent-skills
slug: upgrade-openspec-2-2-prerequisites
change_id: upgrade-openspec-2-2-prerequisites-01m8tgc7z1v11x8czsr9eeawj6
github_issue: 171
lane: shipped
status: shipped
stage: archiving
prs: "172, 173"
worktree_head: 6323085b
next_action: Watch archive PR #173 checks, squash-merge, install:local --update, brief-ship, and wave-recap
scope_paths: skills/software-development/openspec-delivery, skills/software-development/openspec-next, docs/openspec-installation.md, docs/openspec-workflow.md, docs/openspec-metadata.md, docs/openspec-operator-tutorial.md, docs/claude-installation.md, docs/configurable-backends.md, docs/worker-runtime.md, openspec/specs/openspec-integration, tests/openspec-cli-compatibility.mjs, tests/delivery-runtime-setup.mjs, tests/agent-setup.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, .claude-plugin/marketplace.json, README.md, AGENTS.md, skills/software-development/AGENTS.md
scope_specs: openspec-integration
depends_on: none
updated: 2026-12-02
shipped_date: 2026-12-02
shipped_commit: 2f38194
receipt_sha256: 6323085
summary: "Qualified @fission-ai/openspec 2.2.0 in isolated /tmp probes, defined /openspec router governance boundaries and global ~/.agents/skills update warning, and synchronized pins/docs/tests (PRs #172, #173)"
---

# Change Brief: Upgrade OpenSpec 2.2.0 Prerequisites & `/openspec` Router Compatibility

## Goal

Adopt `@fission-ai/openspec` `2.2.0` (released with Node `>=22.20.0`, the new `/openspec` / `$openspec` skill router, skill `references/` directory installation/repair on `openspec init` and `openspec update`, and Windows `openspec.exe` lock-retry installation) across `grewety/ai-coding-agent-skills`—verifying live CLI compatibility in isolated scratch repositories, defining safe boundaries between the upstream `/openspec` router and our governed delivery contract (`change-name.mjs` ULID naming, `propose-to-finish-ready`, `/openspec-next`, `/openspec-delivery finish`), and synchronizing all prerequisite pins, documentation, and compatibility tests. **Fail-closed alternative:** if live scratch-repo verification of `openspec 2.2.0` reveals any breaking change to `openspec validate --strict`, `openspec archive`, or `openspec update` skill-package hygiene, document the exact blocker and keep `2.1.1` as the verified minimum until resolved.

## Upstream Release Summary (`Fission-AI/OpenSpec v2.2.0`)

- **New `/openspec` (`$openspec` in Codex) skill router:** Installed automatically by `openspec init` and `openspec update` across both core and custom profiles (not selectable in `openspec config profile`). Dispatches plain-language requests across the 12 workflow skills and can chain steps in order while existing `/openspec-*` skills keep their names and behavior.
- **New `references/` folder for skills:** `openspec init` and `openspec update` install, refresh, repair, and remove skill `references/` directories alongside `SKILL.md`.
- **Windows install fix:** Retries up to 5 seconds when Windows still holds a file lock on `openspec.exe`.
- **Runtime engines:** `node >= 22.20.0` (unchanged from `2.1.1`).

## Scope

1. **Live Scratch-Repo Verification & Compatibility Suite (`tests/openspec-cli-compatibility.mjs`, `tests/delivery-runtime-setup.mjs`, `tests/agent-setup.test.mjs`):**
   - Verify `@fission-ai/openspec@2.2.0` in isolated scratch repositories (never mutating real user profiles or the repository's own `.openspec` state unless explicitly scoped): `openspec init` (core and custom profiles), `openspec update` (confirming `/openspec` router + `references/` repair and zero clobbering of sibling skills), `openspec new change`, `openspec validate --strict`, and `openspec archive`.
   - Update version-pin assertions and compatibility harness fixtures from `2.1.1` to `2.2.0` where applicable (preserving synthetic test fixtures that intentionally test legacy or pinned versions).
2. **Governance & Router Boundary Guidance (`skills/software-development/openspec-delivery`, `skills/software-development/openspec-next`, `openspec/specs/openspec-integration`):**
   - Clarify how the upstream `/openspec` (`$openspec`) router interacts with this repository's governed SDLC: project policy (`AGENTS.md`, `openspec/config.yaml`, ULID naming via `change-name.mjs`, Goal-First freeze/approval, and separate `/openspec-delivery finish` authority) always outranks router auto-chaining; multi-step router requests must still pause at every governance boundary (`propose-to-freeze`, execution approval, `finish`).
   - Confirm `openspec update` `references/` repair does not collide with or overwrite `openspec-delivery` / `openspec-next` installed skill packages.
   - Bump affected skill versions cleanly while preserving skill file-count (`<= 50`) and spec size (`<= 45,000`B) ceilings (keep `openspec/specs/openspec-integration/spec.md <= 45,000`B).
3. **Synchronized Prerequisite Pins & Documentation:**
   - Update `@fission-ai/openspec` prerequisite pins and router/`openspec update` notes across `README.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/openspec-metadata.md`, `docs/openspec-operator-tutorial.md`, `docs/claude-installation.md`, `docs/configurable-backends.md`, `AGENTS.md`, `skills/software-development/AGENTS.md`, `.claude-plugin/marketplace.json`, `tests/claude-packaging.test.mjs`, and `tests/well-known-skills.test.mjs`.

## Hard Invariants

- Never allow the upstream `/openspec` router's multi-step chaining to bypass ULID naming (`change-name.mjs`), `charter-v1` review, frozen-plan approval, or separate `finish` publication authority.
- Exercise `openspec 2.2.0` installation and `openspec update` only in isolated scratch directories during testing; never modify real installed user profiles.
- Keep `openspec/specs/openspec-integration/spec.md <= 45,000`B (currently near ceiling — keep delta concise or place router-boundary details in a linked spec if needed) and `openspec-delivery <= 50` files.
- Update all affected current documentation in the same change (root `AGENTS.md` Work Guidance).

## Non-Goals

- Modifying archived changes under `openspec/changes/archive/` (immutable history).
- Dropping explicit `/openspec-propose`, `/openspec-next`, or `/openspec-delivery finish` short-invocation commands.
- Upgrading the host machine's global `openspec` binary automatically without operator authorization.

## Done Looks Like

- `@fission-ai/openspec` `2.2.0` is verified against isolated scratch fixtures (`npm run test:openspec`, `npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`).
- All current prerequisite pins, `/openspec` router governance boundaries, and `openspec update` `references/` notes are synchronized across docs, skills, specs, and packaging tests.

---
title: Change Brief — External OpenSpec Store Support for Wiki & Supervisor
type: brief
project: ai-coding-agent-skills
slug: external-openspec-store-wiki-and-supervisor-support
change_id: external-openspec-store-wiki-and-supervisor-support-01m9ppadax6npdtkmk6y2wtehd
github_issue: "https://github.com/grewety/ai-coding-agent-skills/issues/885"
lane: shipped
status: shipped
stage: pr-checks
prs: "https://github.com/grewety/ai-coding-agent-skills/pull/886, https://github.com/grewety/ai-coding-agent-skills/pull/887"
next_action: "Waiting for PR #886 required checks and Aikido Security Deep Review"
worktree_head: c79b590969911b09eeac9f862f314eb3af9da326
priority: 80
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold-paths.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, CHANGELOG.md, .claude-plugin/marketplace.json, README.md, packages/delivery-wiki-cli/package.json, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: delivery-wiki, release-train-supervision
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: 3a44b3aeae694ceb1b334b8b03ebb28532b68a32
receipt_sha256: none
summary: "Zero-footprint external OpenSpec store support across wiki-delivery-sync 1.18.0 and release-train-supervisor 1.16.0 (#885, PR #886, Archive #887)"
---

# Change Brief: External OpenSpec Store Support for Wiki & Supervisor

## Goal

Enable the operational wiki (`wiki-delivery-sync`) and `release-train-supervisor` to coordinate delivery for external or forked repositories that must stay 100% free of `_meta/`, `AGENTS.md`, and `openspec/` files, by storing OpenSpec specs, active changes, and archives in a standalone OpenSpec store (`openspec store` / `--store <id>`) while keeping existing in-repo OpenSpec repositories (including `grewety/ai-coding-agent-skills` itself) completely unchanged.

## Problem Statement

Today, `wiki-delivery-sync` and `release-train-supervisor` assume every product repository hosts `openspec/changes/<change_id>/` and `openspec/specs/` inside the product worktree and expects a reciprocal `_meta/local.md` pointer:
1. `readOpenSpecChangeScope` in `wiki-overlap.mjs` throws `"Missing change directory in matching worktree"` as soon as a registered worktree exists without `<worktree>/openspec/changes/<change_id>`.
2. `readBindings` in `scaffold-paths.mjs` rejects any extra private-binding field (such as an external store id or store path) in `_meta/local.md`.
3. `wiki.mjs reconcile` and `wiki-env-probe.mjs` treat missing reciprocal `_meta/local.md` pointers as pending actions even when a project intentionally operates in zero-footprint mode against a foreign or forked repo.
4. `release-train-supervisor` lacks explicit dispatch guidance for passing `--store <id>` to `openspec-*` commands and pairing with `review-direct-worktree.mjs` without writing `_meta/`, `AGENTS.md`, or `openspec/` into the target repo.

## Scope

1. **Wiki Project & Private Binding Schema (`wiki-delivery-sync`):**
   - Support an optional `openspec_store` (store id) on `projects/<name>/PROJECT.md` (validated in `wiki-check.mjs`, portable public id only) and/or optional private store fields (`openspec_store`, `openspec_store_root`) in `_meta/local.md` (`readBindings` in `scaffold-paths.mjs`, `project-add` / `env-probe` in `scaffold.mjs` and `wiki-env-probe.mjs`).
   - Support an explicit zero-footprint / external-store posture (`openspec_mode: external-store` or `openspec_store` set) where missing reciprocal `_meta/local.md` inside the target repository is reported cleanly as intentional (`not-applicable` / `external-store`), never as drift or an unfinished setup blocker.
   - Resolve the external store path from `_meta/local.md` (`openspec_store_root`) or offline/local `openspec store list --json` output (injectable/mockable in tests). Fail closed with a clear diagnostic if a configured `openspec_store` cannot be resolved or collides.
2. **Overlap, Headroom & Readiness (`wiki-overlap.mjs`, `wiki.mjs`):**
   - In `readOpenSpecChangeScope` and `probeRepoHeadroom` / `lintNextBriefs`, when a project uses an external OpenSpec store, read `openspec/changes/<changeId>` and `openspec/specs/` from the resolved external store root instead of requiring `<worktree>/openspec/changes/<changeId>`.
   - Keep `openspec/`-absent product worktrees valid during `reconcile` and `wave-plan` when the project is configured for external store mode, while preserving strict `Missing change directory in matching worktree` checks for standard in-repo OpenSpec projects.
3. **Supervisor & Skill Guidance (`release-train-supervisor`, `wiki-delivery-sync` docs):**
   - Document and validate the external-store dispatch flow in `release-train-supervisor` (`SKILL.md`, `references/driver-safeguards.md`, `references/wave-train.md`) and `wiki-delivery-sync` (`SKILL.md`, `references/bootstrap-and-migration.md`, `references/local-environment-onboarding.md`, `docs/delivery-operations.md`):
     - Use `openspec store setup` + `--store <id>` (explicitly avoid `openspec store bind`, which requires in-repo `openspec/config.yaml`).
     - Root Supervisor in the wiki, launch Drivers in the fork's clean worktree with `--store <id>`, and verify changes with `review-direct-worktree.mjs` so fork PRs contain zero `_meta/`, `AGENTS.md`, or `openspec/` diffs.
4. **OpenSpec Deltas & Regression Tests:**
   - Update `openspec/specs/delivery-wiki/spec.md` and `openspec/specs/release-train-supervision/spec.md` deltas.
   - Add offline tests in `tests/delivery-operations*.test.mjs` and `tests/wiki-bootstrap-installers.test.mjs` covering external store binding validation, `wiki-overlap.mjs` external-store scope/headroom resolution, `reconcile`/`env-probe` external-store posture, fail-closed missing-store diagnostics, and unchanged behavior for standard in-repo OpenSpec projects.

### Pre-Approved Mechanical Companions

Version bumps and packaging/inventory synchronization for `wiki-delivery-sync` and `release-train-supervisor`:
`CHANGELOG.md`, `.claude-plugin/marketplace.json`, `README.md`, `skills/delivery-operations/AGENTS.md`, `docs/delivery-operations.md`, `packages/delivery-wiki-cli/package.json`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/wiki-bootstrap-installers.test.mjs`.

## Hard Invariants

- Standard in-repo OpenSpec projects (including `grewety/ai-coding-agent-skills` itself) behave 100% identically when no external store is configured.
- Zero files (`_meta/local.md`, `AGENTS.md`, `.openspec.yaml`, `openspec/`) are written into or required inside an external-store target repository.
- Never use `openspec store bind` on a zero-footprint target repository; always resolve via `--store <id>` or explicit store root.
- Preserve the `wiki-delivery-sync` file inventory cap (`<= 38` files preferred, hard limit `<= 42`) and per-script byte headroom (`< 36,000 B` for `wiki.mjs`, `< 37,000 B` for other split scripts).
- Public-repo hygiene: no machine-local paths or usernames in tracked files; `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm test`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass with zero `headroomAlerts`.

## Non-Goals

- Modifying `openspec-delivery` (`change-guard.mjs`, `delivery-preflight.mjs`, `protected-finish.mjs`, `records-maintenance.mjs`) for two-repo cryptographic custody (tracked separately in `openspec-delivery-external-store-custody-01m9ppadczt3qcyqteembbwysb`).
- Changing how `grewety/ai-coding-agent-skills` itself uses in-repo `openspec/`.
- Porting into `ai-coding-agent-skills-wiki`'s forked `scripts/` runtime (tracked in `projects/wiki/briefs/later/`).

## Done Looks Like

- A project registered in the wiki with `openspec_store` passes `doctor`, `reconcile`, `env-probe`, and `wave-plan` (both before and during active worktrees) with zero files added to the target fork checkout.
- `wiki-delivery-sync` and `release-train-supervisor` ship with updated specs, docs, and passing offline tests on all platforms with zero `headroomAlerts`.

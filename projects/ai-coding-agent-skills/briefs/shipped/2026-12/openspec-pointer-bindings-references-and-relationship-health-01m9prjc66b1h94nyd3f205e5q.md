---
title: Change Brief — OpenSpec Store Pointer Roots, Dedicated Bindings & Relationship Health
type: brief
project: ai-coding-agent-skills
slug: openspec-pointer-bindings-references-and-relationship-health
change_id: openspec-pointer-bindings-references-and-relationship-health-01m9prjc66b1h94nyd3f205e5q
github_issue: 889
lane: shipped
status: shipped
stage: archiving
prs: "894, 896"
next_action: "PR #894 merged at 02f80350; queued for batched wave closure archive PR"
worktree_head: 02f8035071077f4e25f8a45d6e02e611a5093ea5
priority: 85
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold-paths.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, docs/claude-installation.md, docs/openspec-workflow.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, README.md, packages/delivery-wiki-cli/package.json, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: 02f8035071077f4e25f8a45d6e02e611a5093ea5
receipt_sha256: edf37d98c19b405613ec6cd2d9098e27d7672c21
summary: "Added OpenSpec 2.4 .openspec-store pointer roots, dedicated store bindings, reference roots, and reconcile/doctor relationship-health validation in wiki-delivery-sync 1.19.0"
---

# Change Brief: OpenSpec Store Pointer Roots, Dedicated Bindings & Relationship Health

## Goal

Support OpenSpec 2.4's in-repo config-only store pointer roots (`openspec/config.yaml` with `store: <id>` or `store: { id, checkout: shared | dedicated }`), local dedicated store checkout bindings (`openspec/.local/store-checkout.yaml` from `openspec store bind`), cross-store `references:` declarations, standalone/npm OpenSpec CLI capability probing (`>= 2.4.0`), and `openspec doctor`-equivalent relationship-health verification across `wiki-delivery-sync`.

## Problem Statement

Layer 1 (`external-openspec-store-wiki-and-supervisor-support-01m9ppadax6npdtkmk6y2wtehd`) covers zero-footprint foreign repositories configured via `PROJECT.md` / `_meta/local.md` `openspec_store`. However, OpenSpec 2.4 also supports repositories that declare their store relationship inside `openspec/config.yaml` and `openspec/.local/store-checkout.yaml`:
1. **Config-only pointer roots (`store: <id>` or `store: { id, checkout }`):** When a repository has `openspec/config.yaml` declaring `store:` without local `openspec/specs/` or `openspec/changes/`, `wiki-delivery-sync` must automatically resolve planning artifacts from the declared shared or dedicated store checkout (and reject conflicts if `PROJECT.md` declares a different `openspec_store`).
2. **Dedicated checkout bindings (`openspec/.local/store-checkout.yaml`):** When `store.checkout === "dedicated"`, OpenSpec binds `<repo>/openspec/.local/store-checkout.yaml` (`{ version: 1, store, path, project }`) to the exact canonical project directory. `wiki-delivery-sync` must verify dedicated store bindings fail-closed against `store`, `path`, and canonical `project`, and document dedicated-store worktree binding / `--store` expectations in onboarding guides (while `scripts/worktree-lifecycle.mjs` propagation ships in parallel brief `openspec-repo-validators-and-worktree-store-binding-readiness-01m9pt4ff17pcycb4vf605j9cy`).
3. **Relationship-health wrong turns (`openspec doctor` parity):** OpenSpec 2.4 flags two silent misconfigurations that `wiki.mjs doctor`, `reconcile`, and `env-probe` currently do not detect:
   - `bothShapesPointer`: `openspec/config.yaml` declares `store:` while local `openspec/specs/` or `openspec/changes/` also exist (causing OpenSpec to silently ignore `store:`).
   - `inertPointerDeclarations`: a config-only pointer `openspec/config.yaml` also declares `references:`, `presets:`, or `lifecycle:` (which OpenSpec ignores or rejects because the target store's `openspec/config.yaml` governs).
4. **Cross-store `references:` & standalone CLI probe:** Projects and stores can declare `references: [<store-id> | { id, remote }]` in `openspec/config.yaml`, and operators may install OpenSpec via `openspec install` (standalone Node-free binary) rather than npm. `env-probe` and `doctor` need offline verification of `references:` store availability and `openspec` `>= 2.4.0` version readiness.

## Scope

1. **Pointer & Dedicated Binding Resolution (`scaffold-paths.mjs`, `wiki-overlap.mjs`):**
   - Parse `openspec/config.yaml` (or `.yml`) `store` pointer (`string` or `{ id, checkout: "shared" | "dedicated" }`) when a repository has a config-only `openspec/` directory.
   - For `checkout: "dedicated"`, read and validate `<repo>/openspec/.local/store-checkout.yaml` (`store`, `path`, and canonical `project` directory match; no symlink escape). Fail closed when dedicated binding is missing, unreadable, points to a mismatched `store` or `project`, or collides with `PROJECT.md` / `_meta/local.md`.
2. **Relationship-Health & `references:` Diagnostics (`wiki.mjs`, `wiki-env-probe.mjs`):**
   - Report `bothShapesPointer`, malformed `store:` pointer values, `inertPointerDeclarations` (`references`, `presets`, `lifecycle` on a pointer-only `openspec/config.yaml`), and unresolved/unavailable `references:` store IDs in `wiki.mjs doctor`, `reconcile`, and `env-probe`.
   - Probe installed `openspec` version and binary origin (standalone vs npm wrapper, `>= 2.4.0` capability check for `store`/`doctor`/`context`) in `wiki-env-probe.mjs` with injectable test runners and zero `shell: true` calls.
3. **Dedicated-Store Worktree Guidance (`SKILL.md`, `references/local-environment-onboarding.md`, `docs/delivery-operations.md`):**
   - Document pointer-root (`store: <id>` and `store: { id, checkout: dedicated }`) onboarding, `openspec/.local/store-checkout.yaml` canonical-directory verification, and linked-worktree `--store` / dedicated-binding propagation workflow.
4. **Specs, Docs & Offline Regression Tests:**
   - Update `delivery-wiki` spec, `SKILL.md` / onboarding docs, and offline tests in `tests/delivery-operations-briefs.test.mjs`, `tests/delivery-operations.test.mjs`, and `tests/wiki-bootstrap-installers.test.mjs`.

## Hard Invariants

- Standard in-repo OpenSpec projects and Layer-1 zero-footprint external-store projects behave identically.
- Preserve `wiki-delivery-sync` file inventory (`<= 38` files) and per-script byte caps (`wiki.mjs < 36,000 B`, other split scripts `< 37,000 B`), placing shared parsing helpers in `scaffold-paths.mjs`.
- Zero `shell: true` subprocess sinks and strict public-repo hygiene (`check-candidate.mjs` `0` failures, `0` warnings, `0` `headroomAlerts`).

## Non-Goals

- Auto-cloning missing `references:` remotes over the network (`doctor` and `env-probe` remain strictly read-only on OpenSpec stores).
- Modifying `scripts/worktree-lifecycle.mjs` or `native-delivery-portability` (owned by parallel brief `openspec-repo-validators-and-worktree-store-binding-readiness-01m9pt4ff17pcycb4vf605j9cy`).

## Done Looks Like

- `wiki-delivery-sync` (`doctor`, `reconcile`, `env-probe`, `overlap-check`, `wave-plan`) seamlessly supports `store: <id>` and `store: { id, checkout: dedicated }` repositories, catches `bothShapesPointer` and `inertPointerDeclarations` misconfigurations, verifies `references:` availability, and passes all offline tests on Linux, macOS, and Windows.

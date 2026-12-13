---
title: Change Brief — OpenSpec Store Pointer Roots, Dedicated Bindings & Relationship Health
type: brief
project: ai-coding-agent-skills
slug: openspec-pointer-bindings-references-and-relationship-health
change_id: openspec-pointer-bindings-references-and-relationship-health-01m9prjc66b1h94nyd3f205e5q
github_issue: null
lane: next
status: ready
priority: 75
depends_on: external-openspec-store-wiki-and-supervisor-support-01m9ppadax6npdtkmk6y2wtehd
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold-paths.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, scripts/worktree-lifecycle.mjs, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, CHANGELOG.md, .claude-plugin/marketplace.json, README.md, packages/delivery-wiki-cli/package.json, tests/delivery-operations-briefs.test.mjs, tests/worktree-lifecycle.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: delivery-wiki, native-delivery-portability
updated: 2026-12-13
---

# Change Brief: OpenSpec Store Pointer Roots, Dedicated Bindings & Relationship Health

## Goal

Support OpenSpec 2.4's in-repo config-only store pointer roots (`openspec/config.yaml` with `store: <id>` or `store: { id, checkout: shared | dedicated }`), local dedicated store checkout bindings (`openspec/.local/store-checkout.yaml` from `openspec store bind`), cross-store `references:` declarations, standalone/npm OpenSpec CLI capability probing (`>= 2.4.0`), and `openspec doctor`-equivalent relationship-health verification across `wiki-delivery-sync` and `worktree-lifecycle.mjs`.

## Problem Statement

Layer 1 (`external-openspec-store-wiki-and-supervisor-support-01m9ppadax6npdtkmk6y2wtehd`) covers zero-footprint foreign repositories configured via `PROJECT.md` / `_meta/local.md` `openspec_store`. However, OpenSpec 2.4 also supports repositories that declare their store relationship inside `openspec/config.yaml` and `openspec/.local/store-checkout.yaml`:
1. **Config-only pointer roots (`store: <id>` or `store: { id, checkout }`):** When a repository has `openspec/config.yaml` declaring `store:` without local `openspec/specs/` or `openspec/changes/`, `wiki-delivery-sync` must automatically resolve planning artifacts from the declared shared or dedicated store checkout (and reject conflicts if `PROJECT.md` declares a different `openspec_store`).
2. **Dedicated checkout bindings (`openspec/.local/store-checkout.yaml`) & linked worktrees:** When `store.checkout === "dedicated"`, OpenSpec binds `<repo>/openspec/.local/store-checkout.yaml` (`{ version: 1, store, path, project }`) to the exact canonical project directory. Linked Git worktrees created by `worktree-lifecycle.mjs` lack untracked `openspec/.local/store-checkout.yaml` (or would mismatch `binding.project`), causing `openspec` commands inside Driver worktrees to fail unless verified/propagated or passed explicitly.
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
3. **Linked Worktree Dedicated-Store Handling (`scripts/worktree-lifecycle.mjs`, docs):**
   - When `worktree-lifecycle.mjs create` runs on a repository with a verified `openspec/.local/store-checkout.yaml`, optionally propagate a worktree-bound `openspec/.local/store-checkout.yaml` (`project` set to the linked worktree's canonical path, self-ignored via `openspec/.local/.gitignore`) and clean it up safely on `retire`, or surface explicit `--store` guidance.
4. **Specs, Docs & Offline Regression Tests:**
   - Update `delivery-wiki` and `native-delivery-portability` specs, `SKILL.md` / onboarding docs, and offline tests in `tests/delivery-operations-briefs.test.mjs` and `tests/worktree-lifecycle.test.mjs`.

## Hard Invariants

- Standard in-repo OpenSpec projects and Layer-1 zero-footprint external-store projects behave identically.
- Preserve `wiki-delivery-sync` file inventory (`<= 38` files) and per-script byte caps (`wiki.mjs < 36,000 B`, other split scripts `< 37,000 B`), placing shared parsing helpers in `scaffold-paths.mjs`.
- Zero `shell: true` subprocess sinks and strict public-repo hygiene (`check-candidate.mjs` `0` failures, `0` warnings, `0` `headroomAlerts`).

## Non-Goals

- Auto-cloning missing `references:` remotes over the network (`doctor` and `env-probe` remain strictly read-only on OpenSpec stores).

## Done Looks Like

- `wiki-delivery-sync` (`doctor`, `reconcile`, `env-probe`, `overlap-check`, `wave-plan`) and `worktree-lifecycle.mjs` seamlessly support `store: <id>` and `store: { id, checkout: dedicated }` repositories, catch `bothShapesPointer` and `inertPointerDeclarations` misconfigurations, verify `references:` availability, and pass all offline tests on Linux, macOS, and Windows.

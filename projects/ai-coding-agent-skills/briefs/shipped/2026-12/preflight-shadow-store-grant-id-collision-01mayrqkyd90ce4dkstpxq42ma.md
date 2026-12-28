---
title: Change Brief — Allow registered vault shadow store_id in wave-train preflight openspec_store check
type: brief
project: ai-coding-agent-skills
slug: preflight-shadow-store-grant-id-collision
change_id: preflight-shadow-store-grant-id-collision-01mayrqkyd90ce4dkstpxq42ma
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/1167
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs, tests/delivery-operations-wave-train.mjs
scope_specs: release-train-supervision
lane: shipped
status: shipped
stage: shipped
track: loop-improvement
priority: 95
depends_on: none
prs: "1169, 1170"
next_action: none
worktree_head: 391260dea297bea3203b88923d4497a3834d7a2a
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: 119efef8
review_gates_required: none
receipt_sha256: none
summary: Verified grant-bound vault shadow stores in wave-train.mjs preflight with canonical containment and storeOwnership checks (release-train-supervisor 1.31.18, delivery-operations 1.50.1) (PR 1169, 1170)
---

# Change Brief: Allow registered vault shadow `store_id` in `wave-train` preflight `openspec_store` check

## Goal

Fix a real downstream delivery-wiki regression in `release-train-supervisor` (`checkStore` in `skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs:567-597`) where running `wave-train.mjs --preflight` on a project that uses a vault-hosted shadow OpenSpec store (`projects/<project>/openspec`) and carries `"store_id": "<project>"` in `grant.json` (registered via `openspec store register <vault>/projects/<project>`) fails `openspec_store` with `Unverified OpenSpec store` (`OpenSpec store root collides with repository or vault`).

## Problem Context (Sanitized)

- In `skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs:575-587`:
  - Line 575 injects `storeId` from `grant.json` into `selected = { ...binding, openspec_store: storeId }`.
  - Line 579 calls `paths.resolveStore(vault, profile, selected, registry)` before checking whether the project uses a vault shadow store (`owner.mode === "shadow-store"` at line 581).
  - `scaffold-paths.mjs:resolveStore` -> `verifyStore` -> `checkStorePath` rejects any external `openspec_store` whose registered root lies inside the vault (`Error: OpenSpec store root collides with repository or vault`), even though line 581 explicitly intends to accept vault-hosted shadow stores.
- **Synthetic reproduction:**
  1. Configure a vault project `demo-app` with shadow specs at `<vault>/projects/demo-app/openspec` and register `<vault>/projects/demo-app` via `openspec store register` under ID `demo-app`.
  2. Set `"store_id": "demo-app"` in `$RECORDS_ROOT/grant.json` (with no external `openspec_store` in `_meta/local.md`).
  3. Run `wave-train.mjs --preflight --project demo-app --root <vault> --records-root <records> --json`.
  4. Observe `openspec_store` fails with `Unverified OpenSpec store`.

## Scope

1. **Vault shadow-store detection before external-store collision check (`skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs`):**
   - In `checkStore()`, detect when `<vault>/projects/<project>/openspec` exists as a usable vault shadow store (and when `storeId` is present, verify `openspec store list --json` resolves `storeId` strictly to the canonical `<vault>/projects/<project>` root — never another project inside `<vault>`, never `<repo>`, and never an unregistered/unavailable store).
   - Return `{ id: "openspec_store", status: "pass", reason: "Verified vault shadow store" }` for valid registered vault shadow stores instead of failing on `checkStorePath`'s external-store vault collision check.
   - Preserve fail-closed behavior for genuine external-store collisions (pointing at `<repo>`, vault root, or another project inside `<vault>`), conflicting `grant.store_id` vs. `openspecStoreId`, and unusable/symlinked shadow store directories.
2. **Offline unit tests & packaging sync (`tests/delivery-operations-wave-train.mjs` & `release-train-supervisor` companions):**
   - Add offline deterministic tests in `tests/delivery-operations-wave-train.mjs` (preserving the exact 84-file `tests/*.test.mjs` shard inventory and fixture duration parity!) covering:
     - registered vault shadow store with matching `grant.store_id` -> `pass` (`Verified vault shadow store`),
     - genuine external store outside vault/repo -> `pass` (`Verified registered OpenSpec store`),
     - colliding store root pointing at `<repo>` or another project inside `<vault>` -> fail closed (`Unverified OpenSpec store`),
     - unusable / symlinked shadow store directory -> fail closed.
   - Bump `release-train-supervisor` and `delivery-operations` plugin bundle versions and synchronize all affected mechanical companions cleanly.

## Hard Invariants

- Keep `checkStorePath` strict for genuine external stores (non-vault roots).
- Never accept a colliding store root pointing at `<repo>`, `<vault>` root, or another project's directory inside `<vault>`.
- Preserve exact 84-file `tests/*.test.mjs` shard inventory and keep `wave-train.mjs < 46,000 B` / `900` lines.

## Non-Goals

- Modifying `wiki-delivery-sync` or `autonomous-implementation-review` scripts (kept disjoint for parallel Wave-42 execution alongside `oss-intake-readiness-labels-and-stale-pr-lifecycle-01maye6m0nrbr72mkdnrgyhnx8`).

## Done Looks Like

- `wave-train.mjs --preflight` passes `openspec_store` for both registered vault shadow stores with `grant.store_id` and external stores outside vault/repo, while failing closed on real collisions or unreadable/symlinked shadow dirs.
- All unit, packaging, documentation, and `check-candidate.mjs` gates pass cleanly.

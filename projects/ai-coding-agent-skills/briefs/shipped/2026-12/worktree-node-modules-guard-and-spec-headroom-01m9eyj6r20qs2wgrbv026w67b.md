---
title: Change Brief — Worktree node_modules Junction Guard and Delivery/Supervisor Spec Headroom Recovery
type: brief
project: ai-coding-agent-skills
slug: worktree-node-modules-guard-and-spec-headroom
change_id: worktree-node-modules-guard-and-spec-headroom-01m9eyj6r20qs2wgrbv026w67b
github_issue: 490
prs: [492, 493]
lane: shipped
status: shipped
stage: shipped
next_action: none
worktree_head: dbab3268d494fd7a3eabf5f18822393ecb9f69ac
track: loop-improvement
priority: 80
depends_on: none
scope_paths: scripts/worktree-lifecycle.mjs, tests/worktree-lifecycle.test.mjs
scope_specs: release-train-supervision, delivery-wiki
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: dbab3268d494fd7a3eabf5f18822393ecb9f69ac
receipt_sha256: none
summary: "Hardened worktree-lifecycle.mjs primary node_modules dependency preflight and copied-directory retirement (42/42 tests) and recovered >4,000 B headroom on release-train-supervision/spec.md (29,986 B) and delivery-wiki/spec.md (31,499 B) (Issue #490, PR #492 at fb3a1375, Archive PR #493 at dbab3268)"
---

# Change Brief: Worktree node_modules Junction Guard and Delivery/Supervisor Spec Headroom Recovery

## Goal

Eliminate two concrete operational cliffs exposed during Wave 56 (consolidating superseded Wave 56 friction stubs `wave-cli-error-01m9ekzv008fhym3ngqwrx9w2h` and `wave-headroom-near-miss-01m9ekzv00dw81ss5s8hnb2797`):

1. **Worktree `node_modules` dependency integrity & safe retirement (`scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`):**
   - During Wave 56, both linked-worktree Codex Drivers on Windows ended up with real `node_modules` directories (and a `node_modules/.cache` npm call emptied `yaml` from primary `node_modules`), causing `worktree-lifecycle.mjs retire` to fail twice with `Worktree node_modules is not a symlink or junction` and `Missing or linked path: .../node_modules/yaml`.
   - Harden `scripts/worktree-lifecycle.mjs`:
     - On `create` when linking/copying `node_modules`, verify that the primary checkout's `node_modules` actually contains required runtime packages (`package.json` dependencies such as `yaml` and `fflate`) instead of silently linking an empty/corrupt `node_modules` directory, failing closed with an actionable `Run npm ci in the primary checkout` message if incomplete.
     - On `retire --remove-copied-node-modules`, allow safe removal of an untracked real `node_modules` directory contained strictly inside the linked worktree (verifying `lstatSync` is a real non-symlink directory strictly inside the canonical worktree root, zero symlinks/junctions escaping the worktree) WITHOUT failing solely because the primary checkout's own `node_modules` was separately cleared or differs (keeping primary checkout files completely untouched!).
     - Ensure `retire` diagnostics clearly distinguish an unlinked real `node_modules` directory from a symlink/junction and preserve all existing symlink/junction/containment security invariants.
2. **Recover `>= 3,500 B` of headroom on `release-train-supervision/spec.md` and `delivery-wiki/spec.md`:**
   - On `10fd088c`, `openspec/specs/release-train-supervision/spec.md` sits at `33,866 B` against its `34,000 B` `AGENTS.md` cap (**only `134 B` left!**), and `openspec/specs/delivery-wiki/spec.md` sits at `35,356 B` against its `36,000 B` `AGENTS.md` cap (**only `644 B` left!**). The next feature touching either spec will exceed its cap immediately.
   - Author clean, semantic-preserving `## MODIFIED Requirements` delta specs under `openspec/changes/<change_id>/specs/release-train-supervision/spec.md` and `openspec/changes/<change_id>/specs/delivery-wiki/spec.md` that tighten verbose prose while preserving **100% of requirements, scenarios, invariants, fail-closed conditions, and exact contract terms**, bringing projected sizes to **`<= 30,000 B`** (`release-train-supervision`, `>= 4,000 B` headroom) and **`<= 31,500 B`** (`delivery-wiki`, `>= 4,500 B` headroom), verified via `check-candidate.mjs` `archive_projection`.

## Scope

1. Update `scripts/worktree-lifecycle.mjs` to validate primary `node_modules` package completeness on `create` and safely retire verified real untracked worktree `node_modules` directories under `--remove-copied-node-modules` without depending on mutable primary `node_modules` contents, with deterministic offline unit tests in `tests/worktree-lifecycle.test.mjs`.
2. Author semantic-preserving `MODIFIED` delta specs under `openspec/changes/<change_id>/specs/release-train-supervision/spec.md` and `openspec/changes/<change_id>/specs/delivery-wiki/spec.md` recovering `>= 4,000 B` of headroom on each spec while preserving every requirement, scenario, and fail-closed boundary.

## Hard Invariants

- Never weaken `worktree-lifecycle.mjs` symlink/junction/containment guards: `retire` MUST still refuse any symlink/junction inside or escaping the worktree and MUST NEVER mutate or delete anything inside the primary checkout's `node_modules`.
- Keep `scripts/worktree-lifecycle.mjs` clean under `check-candidate.mjs` `script_sast_sinks` (zero dynamic raw `fs` sink violations).
- Preserve 100% of requirements, scenario names, and fail-closed contract semantics in both `release-train-supervision` and `delivery-wiki` specs (zero dropped scenarios or weakened invariants).
- Do NOT touch `openspec/specs/**` directly, `openspec/changes/archive/**`, `skills/**`, `.github/**`, or any test shard files (`tests/delivery-operations.test.mjs`, `tests/protected-finish.test.mjs`, `tests/test-shard*.mjs`, `tests/fixture-*.json` — kept 100% disjoint for parallel Wave 57 execution).

## Non-Goals

- Changing `skills/**` package versions or bundled skill code (no `delivery-operations` bundle bump needed since only `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, and OpenSpec delta specs change).
- Changing `tests/test-shard*.mjs` or `scripts/shard-weights.json`.

## Done Looks Like

- `scripts/worktree-lifecycle.mjs` rejects empty/incomplete primary `node_modules` on `create` and cleanly retires real untracked worktree `node_modules` under `--remove-copied-node-modules` even if primary `node_modules` changed, with offline regression tests in `tests/worktree-lifecycle.test.mjs`.
- `check-candidate.mjs` `archive_projection` reports `release-train-supervision/spec.md <= 30,000 B` and `delivery-wiki/spec.md <= 31,500 B` with zero warnings and zero headroom alerts.
- `node --test tests/worktree-lifecycle.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `check-candidate.mjs` all pass.

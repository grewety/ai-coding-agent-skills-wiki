---
title: Change Brief — Fixture-Shard Delivery Operations and Protected Finish Windows CI Hotspots
type: brief
project: ai-coding-agent-skills
slug: fixture-shard-delivery-ops-and-protected-finish
change_id: fixture-shard-delivery-ops-and-protected-finish-01m9eyj6p2hbbgfn15bvge2pxg
github_issue: 489
prs: "491, 493"
lane: shipped
status: shipped
stage: awaiting-archive
next_action: "Merged in PR #491 at f5704542; awaiting batched Wave 57 archive after #490 merges"
worktree_head: f57045426825673330228e6b5a93cf2d3c341a52
track: loop-improvement
priority: 95
depends_on: none
scope_paths: tests/delivery-operations.test.mjs, tests/protected-finish.test.mjs, tests/test-shards.mjs, tests/fixture-durations.json, tests/fixture-shards.json, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: dbab3268d494fd7a3eabf5f18822393ecb9f69ac
receipt_sha256: none
summary: "Calibrated 4-worker fixture shards and complete per-test durations for delivery-operations.test.mjs (222.6s -> 110.0s hosted Windows) and protected-finish.test.mjs (Issue #489, PR #491 at f5704542, Archive PR #493 at dbab3268)"
---

# Change Brief: Fixture-Shard Delivery Operations and Protected Finish Windows CI Hotspots

## Goal

Eliminate the two remaining Windows single-file CI bottlenecks surfaced in Wave 56 telemetry so all 13 native matrix jobs finish comfortably under `4m00s` (`240s`, targeting `<= 3m45s` / `225s`) and restore substantial headroom under the `20%` (`180,000 ms`) two-lane balance ceiling:

1. **Fixture-shard `tests/delivery-operations.test.mjs`:** Wave 56 PR #486 recalibrated `delivery-operations.test.mjs` at `179,600 ms` (just `400 ms` below the `180,000 ms` single-file 20%-headroom limit in `tests/test-shard.test.mjs`, and `222,557 ms` in Wave 55 hosted run `48453230824`). Unlike `delivery-operations-briefs.test.mjs` and `delivery-operations-supervisor.test.mjs`, `delivery-operations.test.mjs` still runs its tests unsharded inside `tests/test-shards.mjs`. Register `delivery-operations.test.mjs` in the multi-worker fixture scheduler (`tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`) so its fixtures execute across parallel workers on Windows, macOS, and Ubuntu.
2. **Fixture-shard `tests/protected-finish.test.mjs`:** In Wave 56 PR #487 (run `48460018240`), 7 of 8 Windows shards finished in `2m31s–4m20s` and all 4 macOS shards finished in `2m12s–3m41s`, while `windows-latest (7/8)` (carrying `protected-finish.test.mjs` at `150,600 ms` + companion lane) spiked to `327s` (`5m27s`). Register `protected-finish.test.mjs` in the multi-worker fixture scheduler (`tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`) to cut its wall time across parallel workers while preserving 100% test coverage and fixture isolation.
3. **Update `tests/test-shard.test.mjs` and `native-test-scheduling` delta spec:** Add fixture-sharding worker-count and per-test duration sum invariants for both suites (matching the existing pattern for `delivery-operations-briefs.test.mjs`, `delivery-operations-supervisor.test.mjs`, `run-readonly-review.test.mjs`, and `low-touch-delivery.test.mjs`), and record the `MODIFIED` requirement delta under `openspec/changes/<change_id>/specs/native-test-scheduling/spec.md` (keeping `openspec/specs/**` untouched until archive).

## Scope

1. Update `tests/delivery-operations.test.mjs` and `tests/protected-finish.test.mjs` to register their tests via the shared fixture-sharding helper (`tests/test-shards.mjs`) with zero dropped, renamed, or weakened assertions and full per-fixture isolation.
2. Update `tests/test-shards.mjs`, `tests/fixture-durations.json`, and `tests/fixture-shards.json` with measured per-test durations and greedy-balanced worker shard arrays for `delivery-operations.test.mjs` and `protected-finish.test.mjs`.
3. Update `tests/test-shard.test.mjs` to assert fixture registration uniqueness, recorded duration completeness, and worker load balance for both suites, and author the `native-test-scheduling` OpenSpec delta spec under `openspec/changes/<change_id>/specs/native-test-scheduling/spec.md`.

## Hard Invariants

- Preserve 100% of existing tests, assertions, platform skips, and security/isolation guards in `tests/delivery-operations.test.mjs` and `tests/protected-finish.test.mjs` (zero tests dropped or weakened; exact inventory parity).
- Do NOT edit `scripts/shard-weights.json` (wait for post-split hosted PR spans in a subsequent calibration wave rather than inventing post-split hosted weights) or `.github/**`.
- Do NOT touch `openspec/specs/**`, `openspec/changes/archive/**`, `skills/**`, `scripts/worktree-lifecycle.mjs`, or `tests/worktree-lifecycle.test.mjs` (kept 100% disjoint for parallel Wave 57 execution).

## Non-Goals

- Changing `.github/workflows/**` shard counts or runner types.
- Inventing new hosted `shard-weights.json` values before real hosted CI runs measure the post-sharding spans.

## Done Looks Like

- `delivery-operations.test.mjs` and `protected-finish.test.mjs` run across parallel fixture workers via `tests/test-shards.mjs` with zero flakes and 100% test/assertion parity.
- `node --test tests/test-shard.test.mjs tests/native-test-scheduling.test.mjs tests/delivery-operations.test.mjs tests/protected-finish.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `check-candidate.mjs` pass with zero warnings and zero headroom alerts.
- Hosted PR CI demonstrates measurable wall-time reduction on both the `delivery-operations` and `protected-finish` Windows shards (all 13 jobs targeting `< 4m30s`).

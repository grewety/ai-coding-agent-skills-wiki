---
title: Change Brief — 6-Shard Windows, 3-Shard macOS CI and Delivery-Ops Test Split
type: brief
project: ai-coding-agent-skills
slug: ci-6win-3mac-sharding-and-delivery-ops-test-split
change_id: ci-6win-3mac-sharding-and-delivery-ops-test-split-01m9a4npvn25ec6fhgtaf7qwbx
github_issue: "#320"
lane: shipped
status: shipped
stage: implementing
next_action: Driver W21-A executing in linked worktree
track: loop-improvement
priority: 95
depends_on: none
scope_paths: .github/workflows/verify-skills.yml, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/delivery-operations.test.mjs, tests/workflow-hardening.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: ff47cf4
receipt_sha256: none
prs: "322, 323, 324"
summary: "Wave 21 shipped 6-shard Windows/3-shard macOS CI + 3-way delivery-operations test split (#322), zero repo headroom alerts + CLI --help + review guards (#323), combined archive (#324), and wiki wave-recap commit_paths + pitfalls audit parity (931e394)"
---

# Change Brief: 6-Shard Windows, 3-Shard macOS CI and Delivery-Ops Test Split

## Goal

Slash the 3-OS CI critical path in half (`11m13s -> <= 5m` across all Linux, macOS, and Windows jobs):
1. Split monolithic `tests/delivery-operations.test.mjs` (`~249s` alone on Windows, dominating `windows-latest (1/4)`!) into 2–3 focused, self-contained `tests/delivery-operations-*.test.mjs` suites so no single test file holds up an entire Windows shard.
2. Expand `.github/workflows/verify-skills.yml` matrix from `windows-latest` 4 shards -> **6 shards** (`1/6..6/6`) and `macos-latest` 2 shards -> **3 shards** (`1/3..3/3`), keeping `ubuntu-latest` unsharded (`2m26s–3m07s`).
3. Recalibrate `scripts/test-shard.mjs` Windows and macOS file duration weights from live Wave 20 PR #317/#318 CI job logs so all 6 Windows shards and all 3 macOS shards finish tightly balanced at **`<= 5m`**.

## Problem Statement

Observed across Wave 20 PRs (#317, #318):
- W20-A achieved near-perfect macOS 2-shard balance (`6m04s/6m50s` on #317, `6m42s/7m02s` on #318 — `1.05x–1.12x` spread), proving 2 macOS shards hit a ~6m45s physics floor (~13.5m total macOS CPU time). Adding a 3rd macOS shard drops macOS wall time to `~4m30s`.
- On Windows, `windows-latest (1/4)` took `8m47s` (#317) and `11m13s` (#318) and `windows-latest (2/4)` took `8m48s` (#318) while `windows-latest (3/4)` finished in `3m04s`–`3m37s` (`3.6x` skew). Splitting `tests/delivery-operations.test.mjs` and expanding Windows from 4 -> 6 shards drops all Windows shards to `<= 5m`.

## Scope

1. **Split monolithic `tests/delivery-operations.test.mjs`:**
   - Extract cohesive groups of tests from `tests/delivery-operations.test.mjs` into 2–3 `tests/delivery-operations-*.test.mjs` files sharing existing `tests/delivery-operations-fixture.mjs` helpers, with zero skipped or dropped test cases and zero behavior regressions.
   - Verify any test-inventory or shard assertions in `tests/test-shard.test.mjs` / `tests/workflow-hardening.test.mjs` stay green.
2. **CI Matrix expansion (`.github/workflows/verify-skills.yml`):**
   - Expand `windows-latest` to 6 shards (`1/6..6/6`) and `macos-latest` to 3 shards (`1/3..3/3`), preserving SHA-pinned actions, `persist-credentials: false`, `verify` aggregator coverage, and `tests/workflow-hardening.test.mjs` invariants.
3. **Shard weight recalibration (`scripts/test-shard.mjs`, `tests/test-shard.test.mjs`):**
   - Update Windows and macOS per-file weights (including the newly split `delivery-operations*.test.mjs` suites) from Wave 20 PR #317/#318 live timings so greedy bin packing balances all 6 Windows shards and all 3 macOS shards tightly (`<= 5m`).
   - Preserve `union === allTestFiles`, pairwise disjointness, determinism, and Ubuntu balance.

## Hard Invariants

- Never skips or drops any test case or test file across Linux, macOS, or Windows (`union === allTestFiles`, pairwise disjoint, deterministic).
- Preserves all CI supply-chain hardening invariants (`tests/ci-supply-chain.test.mjs`, `tests/workflow-hardening.test.mjs`).
- Does not touch `skills/**`, `packages/**`, `scripts/{run-readonly-review,archive-change,check-candidate}.mjs`, or `openspec/specs/{delivery-wiki,openspec-integration,worktree-readonly-review,pr-watch-snapshot}` (100% disjoint from sibling Wave 21 brief `openspec-delivery-file-headroom-and-cli-ergonomics-01m9a4npy1j93xpw0mk18fh4a5`).

## Non-Goals

- Changing skill implementations, package versions, or `openspec-delivery` / `wiki-delivery-sync` files.

## Done Looks Like

- All 6 `windows-latest` shards, all 3 `macos-latest` shards, and `ubuntu-latest` pass cleanly in CI tightly balanced around `<= 5m`.
- `tests/test-shard.test.mjs`, `tests/workflow-hardening.test.mjs`, `tests/ci-supply-chain.test.mjs`, and all split `tests/delivery-operations*.test.mjs` suites pass with zero dropped test cases.

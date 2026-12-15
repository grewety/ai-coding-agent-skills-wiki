---
title: Change Brief — CI macOS 4-Shard Expansion and Delivery-Ops Fixture Sharding
type: brief
project: ai-coding-agent-skills
slug: ci-macos-four-shards-and-delivery-ops-fixture-sharding
change_id: ci-macos-four-shards-and-delivery-ops-fixture-sharding-01m9c031kt7sm6w1t7g87ftn9x
github_issue: 390
prs: "#393, #394"
lane: shipped
status: shipped
stage: pr-checks
worktree_head: b07cf46eb09adbb674460ed9086ab1765524c1d5
next_action: "Waiting for PR #393 13-job native CI checks and Aikido settlement"
track: loop-improvement
priority: 98
depends_on: none
scope_paths: .github/AGENTS.md, .github/workflows/ci.yml, AGENTS.md, scripts/check-candidate.mjs, scripts/test-shard.mjs, tests/check-candidate.test.mjs, tests/ci-supply-chain.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-wave-train.mjs, tests/publishing.test.mjs, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/workflow-hardening.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: b3a4fdd
receipt_sha256: none
summary: "Expanded macOS CI to 4 shards (3m04s-4m27s vs 8m00s baseline, ~2x faster; 100ms projected spread) and fixture-sharded delivery-operations-supervisor/briefs (Windows 1/8 cut from 4m27s to 1m59s), merged PR #393 (4b3da66), combined archive PR #394 (b3a4fdd), 4-profile sync, and 181/181 live Pages parity in 3.22s"
---

# Change Brief: CI macOS 4-Shard Expansion and Delivery-Ops Fixture Sharding

## Goal

Cut native PR CI critical-path wall time nearly in half (~8m30s -> ~3m45s) by removing both remaining runtime bottlenecks measured in Wave 33:

1. **Expand `macos-latest` CI matrix from 2 shards to 4 shards (`.github/workflows/ci.yml`, `.github/AGENTS.md`, `scripts/test-shard.mjs`, `scripts/check-candidate.mjs`, `tests/test-shard.test.mjs`, `tests/check-candidate.test.mjs`, `tests/ci-supply-chain.test.mjs`, `tests/workflow-hardening.test.mjs`, `native-test-scheduling` delta):**
   - In Wave 33, Windows 8-shard max wall time dropped from `5m27s` to `4m17s` (`2m06s–4m17s` on PR #388 run `48184662393`) and Ubuntu stayed `2m55s–3m13s`, leaving `macos-latest (1/2)` and `(2/2)` as the sole CI critical path at `7m24s–8m43s` (PR #387) and `8m00s–8m14s` (PR #388, 14s skew = saturated 2-shard).
   - Expand `verify-native` matrix in `.github/workflows/ci.yml` from 2 to **4** `macos-latest` shards (`1/4`..`4/4`, well within GitHub Actions' 5-concurrent macOS runner limit for public repos).
   - Add `darwin/4` hotspot separation rules in `scripts/test-shard.mjs` (preserving existing `darwin/2` support if tested, or updating to `darwin/4` cleanly per tests & `native-test-scheduling` spec) so all 4 macOS shards balance tightly on `darwin` weights from `scripts/shard-weights.json`.
   - Update `scripts/check-candidate.mjs` `matrix_parity` checks, `.github/AGENTS.md`, and affected test assertions (`tests/test-shard.test.mjs`, `tests/check-candidate.test.mjs`, `tests/ci-supply-chain.test.mjs`, `tests/workflow-hardening.test.mjs`) to verify the 4-shard macOS matrix and balance invariants cleanly.

2. **Fixture-shard the two slowest unsharded test suites (`tests/test-shards.mjs`, `tests/delivery-operations-supervisor.test.mjs`, `tests/delivery-operations-briefs.test.mjs`):**
   - Wave 33 Claude R1 + live `w32-windows-timings.json` revealed that `delivery-operations-supervisor.test.mjs` (`249.3s`, 29 tests) and `delivery-operations-briefs.test.mjs` (`232.3s`) are the two slowest test files on Windows and set an irreducible single-file floor because they use plain `test()` instead of `fixtureTest()` + `registerFixtureShard()` and are absent from `shardCounts` in `tests/test-shards.mjs`.
   - Convert top-level tests in `tests/delivery-operations-supervisor.test.mjs` and `tests/delivery-operations-briefs.test.mjs` to `fixtureTest(...)` (preserving standalone `node --test tests/delivery-operations-supervisor.test.mjs` behavior via `fixtureTest`'s pass-through when unsharded) and register both in `shardCounts` in `tests/test-shards.mjs` (e.g., 3 fixture shards each) so native sharded runs parallelize them cleanly across worker processes on Windows, macOS, and Linux.
   - Verify both suites pass standalone (`node --test ...`) AND via `node tests/test-shards.mjs` / `npm run test:shard`.

## Problem Statement

Observed in Wave 33:
- After Windows 8-shard max wall time fell to `4m17s` on PR #388, `macos-latest (1/2, 2/2)` ran `8m00s–8m14s` (`7m24s–8m43s` on PR #387), doubling full native PR wall time.
- `delivery-operations-supervisor.test.mjs` (`249.3s`) and `delivery-operations-briefs.test.mjs` (`232.3s`) ran serially inside a single Node test worker, capping both Windows and macOS shard parallelism.

## Scope

1. 4-shard `macos-latest` CI matrix + `darwin/4` hotspot rules + `matrix_parity` and workflow/shard test updates + `native-test-scheduling` delta spec.
2. `fixtureTest` + `shardCounts` sharding for `tests/delivery-operations-supervisor.test.mjs` and `tests/delivery-operations-briefs.test.mjs` in `tests/test-shards.mjs`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 34 brief `cli-help-guard-and-review-parity-coverage-01m9c031p2bezdr4pfnr8mwpgb`).
- Preserve GitHub Actions SHA pinning, `persist-credentials: false`, and all `ci-supply-chain` / `workflow-hardening` security invariants.
- Preserve standalone `node --test tests/delivery-operations-supervisor.test.mjs` and `node --test tests/delivery-operations-briefs.test.mjs` execution (all tests run when invoked directly).
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `npm run check:candidate -- --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `scripts/worktree-lifecycle.mjs`, `scripts/run-readonly-review.mjs`, `scripts/verify-pages-parity.mjs`, `tests/worktree-lifecycle.test.mjs`, `tests/run-readonly-review.test.mjs`, `tests/pages-parity.test.mjs`, or `openspec/specs/worktree-readonly-review`.

## Done Looks Like

- `macos-latest` runs 4 tightly balanced shards in `.github/workflows/ci.yml` (`darwin/4`), `delivery-operations-supervisor.test.mjs` and `delivery-operations-briefs.test.mjs` fixture-shard cleanly in `tests/test-shards.mjs`, and all targeted + candidate gates pass.

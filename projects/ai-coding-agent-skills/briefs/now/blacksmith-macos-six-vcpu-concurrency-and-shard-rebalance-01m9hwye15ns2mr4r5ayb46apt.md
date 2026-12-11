---
title: Change Brief — Unlock 6-vCPU Blacksmith macOS Concurrency and Rebalance Darwin/2 Shards
type: brief
project: ai-coding-agent-skills
slug: blacksmith-macos-six-vcpu-concurrency-and-shard-rebalance
change_id: blacksmith-macos-six-vcpu-concurrency-and-shard-rebalance-01m9hwye15ns2mr4r5ayb46apt
github_issue: "#581"
lane: now
status: in-progress
stage: implementing
worktree_head: ea5279c9db1892393e344c60c73019b7688d8dfd
next_action: Driver W74-A implementing 6-vCPU macOS concurrency, darwin/2 rebalance, and spec delta
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/test-shard.mjs, tests/test-shards.mjs, tests/test-shard.test.mjs, tests/native-test-scheduling.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-11
---

# Change Brief: Unlock 6-vCPU Blacksmith macOS Concurrency and Rebalance Darwin/2 Shards

## Goal

Eliminate the remaining Blacksmith macOS `2/2` CI critical path observed on live Wave 73 runs (PR #579 `48727883219`: shard `1/2` `110 s` [`99 s` test step, `225 s` sum] vs shard `2/2` `168 s` [`158 s` test step, `267 s` sum]; `b6ecfe79` main `48728438459`: shard `1/2` `128 s` vs shard `2/2` `172 s` — a persistent `+44 s` to `+58 s` imbalance) and close PR #579 Claude Opus 5.5 R1 low findings #1 and #3:

1. **Raise sharded macOS fixture concurrency cap from `4` to `6` in `tests/test-shards.mjs`:**
   - Update `platformLimit` in `nativeFixtureConcurrency` (`tests/test-shards.mjs:23`) so sharded `darwin` runs allow up to `6` concurrent fixture processes (`Math.min(6, availableParallelism())`), unlocking all 6 vCPUs on `blacksmith-6vcpu-macos-latest` while still keeping hosted 3–4 vCPU macOS runners bounded at `availableParallelism()` (never oversubscribing hosted runners) and keeping unsharded runs capped at `4`.
   - Add `{ recursive: true, force: true, maxRetries: 6, retryDelay: 50 }` to `rmSync(root, ...)` in `tests/test-shards.mjs:420` so fixture runner teardown is resilient to macOS APFS / Windows `ENOTEMPTY`/`EBUSY`.
   - Update `tests/native-test-scheduling.test.mjs` for the sharded macOS `6`-process platform limit (e.g. `parallelism: 8` -> `6`, `parallelism: 3` -> `3`).
2. **Rebalance `darwin/2` cohorts in `scripts/test-shard.mjs` to eliminate the `+42 s` CPU-sum / `+44–58 s` wall-time skew on shard `2/2`:**
   - Replace the legacy 6-suite `blacksmithMacosCohorts[1]` bundle on `darwin/2` (which forced `protected-finish`, `low-touch-delivery`, `delivery-operations-briefs`, `delivery-runtime`, `review-direct-receipts`, and `item55-goal-first` onto shard `2/2` together) with balanced `darwin/2` separation rules (keeping `lineageSuites` apart and `reviewSuites` apart) so both Blacksmith macOS shards balance tightly on both summed CPU work (`<= 255 s` each across median weights, `<= 270 s` across the five recorded Blacksmith runs) and peak lane load, targeting live Blacksmith macOS shards `<= ~130 s` without changing `darwin/4`, `win32/6`, or `win32/8` assignments.
3. **Close PR #579 R1 low findings #1 & #3 in `tests/test-shard.test.mjs` and `openspec/specs/native-test-scheduling/spec.md`:**
   - Pin the exact `hostedWindowsSixShardCeilings` values via `assert.deepEqual` in `tests/test-shard.test.mjs` so accidental constant loosening cannot silently pass both scorer and test.
   - Author an OpenSpec spec delta for `openspec/specs/native-test-scheduling/spec.md` (`skip_specs` omitted / `false`) updating `Bounded native fixture concurrency` (sharded macOS limit `6` instead of `4`) and aligning the `Balanced macOS replay estimates` summed-work + peak ceilings with `tests/test-shard.test.mjs`, keeping projected `openspec/specs/native-test-scheduling/spec.md` strictly `<= 38,500 B`.

## Scope

1. `scripts/test-shard.mjs`
2. `tests/test-shards.mjs`
3. `tests/test-shard.test.mjs`
4. `tests/native-test-scheduling.test.mjs`
5. OpenSpec change artifacts including `specs/native-test-scheduling/spec.md` delta (`skip_specs` omitted / `false`)

## Hard Invariants

- All layouts (`win32/6`, `win32/8`, `darwin/2`, `darwin/4`) MUST remain 100% deterministic, disjoint, and cover all 75 test files with 0 drops/duplicates.
- `darwin/4`, `win32/6`, and `win32/8` assignments and ceilings MUST remain unchanged.
- Unsharded native runs MUST remain capped at `4`, `--serial` at `1`, and sharded `darwin` bounded by `Math.min(6, availableParallelism())`.
- Projected `openspec/specs/native-test-scheduling/spec.md` MUST stay `<= 38,500 B` (strictly `< 40,000 B`), and `scripts/test-shard.mjs` well below `49,500 B`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `.github/workflows/**`, `tests/delivery-operations*.mjs`, `tests/pages-parity.test.mjs`, `tests/ci-supply-chain.test.mjs`, `tests/implementer-sandbox.test.mjs`, or `tests/workflow-hardening.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 74).

## Done Looks Like

- `node --test tests/test-shard.test.mjs tests/native-test-scheduling.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero warnings, and live Blacksmith macOS `darwin/2` shards balance tightly (`<= ~135 s` peak).

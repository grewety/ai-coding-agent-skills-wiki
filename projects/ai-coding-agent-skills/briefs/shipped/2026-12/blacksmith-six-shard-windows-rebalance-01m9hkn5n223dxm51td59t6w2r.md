---
title: Change Brief — Rebalance 6-Shard Blacksmith Windows Partitioning and Calibrate Shard Weights
type: brief
project: ai-coding-agent-skills
slug: blacksmith-six-shard-windows-rebalance
change_id: blacksmith-six-shard-windows-rebalance-01m9hkn5n223dxm51td59t6w2r
github_issue: 554
lane: shipped
status: shipped
stage: merged
prs: "556, 559"
next_action: "Merged PR #556 at b5d4cbf6; awaiting batched Wave 70 archive"
worktree_head: b5d4cbf66130cde9f1ef4b629eaa2bf93ffdd556
track: loop-improvement
priority: 90
depends_on: none
scope_paths: scripts/test-shard.mjs, scripts/shard-weights.json, tests/test-shard.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: b5d4cbf66130cde9f1ef4b629eaa2bf93ffdd556
receipt_sha256: none
summary: "Extended hotspot-aware Windows partitioning to 6-shard Blacksmith runs (win32/6) with spread, headroom, and hotspot-separation tests (Issue #554, PR #556 at b5d4cbf6, Archive PR #559 at 8c07dcfb)."
---

# Change Brief: Rebalance 6-Shard Blacksmith Windows Partitioning and Calibrate Shard Weights

## Goal

Eliminate the `21–38s` Windows tail observed across all three Wave 69 live Blacksmith PR runs (PR #550 `2m37s`, PR #551 `2m52s`, PR #552 `2m36s` on `blacksmith-4vcpu-windows-2025 (4/6)` vs. `1m51s–2m19s` on the other 5 Windows shards and `1m56s–2m32s` on 2-shard macOS) and close the PR #550 Claude Opus 5.5 R1 review finding on `win32/6` load balance:

1. **Extend hotspot-aware Windows partitioning to 6-shard Blacksmith runs in `scripts/test-shard.mjs`:**
   - Currently `partitionWindowsJobs` hotspot-cohort separation only triggers for `win32/8`, leaving `win32/6` on the generic greedy partitioner (which packs multiple slow Windows suites onto shard `4/6`).
   - Support hotspot-aware load-balanced partitioning for `win32/6` (keeping `win32/8` fallback behavior intact) so all 6 Blacksmith Windows shards converge within a tight span (`<= ~2m 15s` projected, matching 2-shard macOS).
2. **Calibrate `scripts/shard-weights.json` (if warranted by Wave 69 Blacksmith timings) and add `win32/6` balance/headroom assertions in `tests/test-shard.test.mjs`:**
   - Add deterministic load-balance and hotspot-cohort spread assertions for `win32/6` in `tests/test-shard.test.mjs` (matching the rigor of `win32/8` and 2-shard macOS tests) proving complete 75-file coverage, zero duplicates, hotspot separation, and bounded max-shard skew.
3. **Author OpenSpec artifacts (`skip_specs: true`):**
   - Author OpenSpec change artifacts under `openspec/changes/blacksmith-six-shard-windows-rebalance-01m9hkn5n223dxm51td59t6w2r/` (`skip_specs: true`).

## Scope

1. `scripts/test-shard.mjs`
2. `scripts/shard-weights.json` (only if recalibration improves `win32/6` balance without degrading `win32/8`)
3. `tests/test-shard.test.mjs`
4. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Both `win32/6` (Blacksmith) and `win32/8` (GitHub-hosted fork fallback) MUST remain 100% deterministic, disjoint, and cover all 75 test files with 0 drops/duplicates.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Keep `scripts/test-shard.mjs` well below `49,500 B` with zero external npm dependencies.
- Do NOT touch `.github/workflows/**`, `scripts/check-candidate.mjs`, `scripts/fixture-duration-parity.mjs`, `tests/ci-supply-chain.test.mjs`, `tests/check-candidate.test.mjs`, or `tests/agy-implementer.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 70).

## Done Looks Like

- `win32/6` shard distribution separates hotspot cohorts with tight balance proven by new assertions in `tests/test-shard.test.mjs`, and live PR CI shows `blacksmith-4vcpu-windows-2025` shards completing with reduced tail skew.
- `node --test tests/test-shard.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero warnings.

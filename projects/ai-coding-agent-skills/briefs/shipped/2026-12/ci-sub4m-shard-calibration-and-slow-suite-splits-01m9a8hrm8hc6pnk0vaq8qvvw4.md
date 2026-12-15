---
title: Change Brief — CI Sub-4m Shard Calibration, Slow Suite Splits, and Workflow Parity Guard
type: brief
project: ai-coding-agent-skills
slug: ci-sub4m-shard-calibration-and-slow-suite-splits
change_id: ci-sub4m-shard-calibration-and-slow-suite-splits-01m9a8hrm8hc6pnk0vaq8qvvw4
github_issue: 325
prs: "328, 327, 329"
lane: shipped
status: shipped
stage: merged
worktree_head: d683757
next_action: "Merged at d683757; ready for combined Wave 22 archive PR after PR #327 merges"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: .github/workflows/ci.yml, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/item55-pr-fix-lineage.test.mjs, tests/review-direct.test.mjs, tests/publishing.test.mjs, tests/workflow-hardening.test.mjs, tests/ci-supply-chain.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 7e431d3
receipt_sha256: none
summary: "Wave 22 shipped: W22-A (#325 -> PR #328 d683757: split item55-pr-fix-lineage + review-direct, recalibrated 1/3/6 shards), W22-B (#326 -> PR #327 454da7e: archive_projection + matrix_parity, universal Win long-path supervisor, specs < 36 KB), combined archive PR #329 (7e431d3), and W22-C wiki (8dbc3c8)."
---

# Change Brief: CI Sub-4m Shard Calibration, Slow Suite Splits, and Workflow Parity Guard

## Goal

Drive the full 3-OS CI matrix tightly below `4m15s` per shard with near-1.1x balance and restore regression guards:
1. **Recalibrate `scripts/test-shard.mjs` from live Wave 21 1/3/6 CI timings (PR `#322` run `48004567328` & PR `#323` run `48008551093`):** Replace the distorted 35% flat-spread weights (`release-notes` 25.9s, `well-known-skills` 27.4s, `openspec-integration` 26.7s) with measured per-file durations so Windows (`3m09s–5m42s`, `1.8x` skew) and macOS (`2m54s–6m40s`, `2.3x` skew) tighten to `<= 4m15s` across all 6 Windows shards and all 3 macOS shards.
2. **Split the heaviest remaining monolithic test suites:** Split `tests/item55-pr-fix-lineage.test.mjs` (`90.9s` Windows / `135.8s` macOS) and `tests/review-direct.test.mjs` (`45.1s` Windows / `128.4s` macOS) into focused, self-contained `tests/*-*.test.mjs` suites with zero skipped or dropped test cases so no single suite bottlenecks a macOS or Windows shard.
3. **Restore shard hotspot-separation tests & fix misplaced spec scenario:** Restore pairwise hotspot-separation assertions in `tests/test-shard.test.mjs` (preventing slow suites from collapsing onto the same shard), move the misplaced `Calibrate Windows shard estimates` scenario in `openspec/specs/native-test-scheduling/spec.md` out of `Superseded verification cancellation` into `Deterministic native CI job shards`, and verify all `.github/workflows/ci.yml` matrix assertions across `tests/publishing.test.mjs`, `tests/workflow-hardening.test.mjs`, and `tests/ci-supply-chain.test.mjs`.

## Problem Statement

Observed across Wave 21 PRs (`#322`, `#323`) after expanding to 6 Windows / 3 macOS shards:
- Total Windows wall time dropped in half (`11m13s -> 5m24s` on `#322`, `5m42s` on `#323`), but shard spread remains wide (`windows (4/6)` `3m09s` vs `(6/6)` `5m42s`; `macos (3/3)` `2m54s` vs `(2/3)` `6m40s` on `#322` / `(1/3)` `5m00s` on `#323`).
- Wave 21 Claude Opus 5.5 R1/R2 flagged three concrete root causes: (a) the 35% even-spread heuristic distorted lightweight suite weights, (b) `tests/test-shard.test.mjs` dropped hotspot-separation assertions, and (c) `tests/item55-pr-fix-lineage.test.mjs` + `tests/review-direct.test.mjs` still dominate macOS and Windows shards.
- Wave 21 closure review also flagged the misplaced `Calibrate Windows shard estimates` scenario under `Superseded verification cancellation` in `openspec/specs/native-test-scheduling/spec.md`.

## Scope

1. Split `tests/item55-pr-fix-lineage.test.mjs` and `tests/review-direct.test.mjs` into 2 cohesive suites each (preserving 100% of test cases, shared fixtures, and behavior).
2. Recalibrate `windowsJobFileDurations` and `macosJobFileDurations` in `scripts/test-shard.mjs` from live Wave 21 PR `#322`/`#323` job timings + local measurements of the split suites without flat-spread distortion.
3. Restore hotspot-separation and minimum-spread assertions in `tests/test-shard.test.mjs`, and move `Calibrate Windows shard estimates` into `Deterministic native CI job shards` via OpenSpec delta in `native-test-scheduling`.

## Hard Invariants

- Never skips or drops any test case or test file across Linux, macOS, or Windows (`union === allTestFiles`, pairwise disjoint, deterministic).
- Preserves all CI supply-chain and workflow hardening invariants (`tests/publishing.test.mjs`, `tests/workflow-hardening.test.mjs`, `tests/ci-supply-chain.test.mjs`).
- Does not touch `skills/**`, `scripts/{check-candidate,run-readonly-review,archive-change}.mjs`, or `openspec/specs/{openspec-integration,worktree-readonly-review,contained-independent-review,release-train-supervision}` (100% disjoint from sibling Wave 22 brief `candidate-archive-projection-and-universal-win-longpath-01m9a8hrpdqk0zgwveantyv8ce`).

## Non-Goals

- Changing skill packages, version numbers, or `check-candidate.mjs` / `run-readonly-review.mjs`.

## Done Looks Like

- All 6 `windows-latest` shards and all 3 `macos-latest` shards pass cleanly in CI tightly balanced around `<= 4m15s`.
- `tests/test-shard.test.mjs` enforces hotspot separation, `openspec/specs/native-test-scheduling/spec.md` places shard calibration cleanly under `Deterministic native CI job shards`, and all split suites preserve 100% of test cases.

---
title: Change Brief — Recalibrate CI Shard Weights (Wave 57) and Split Protected-Finish Monolithic Fixtures
type: brief
project: ai-coding-agent-skills
slug: ci-shard-recalibration-w57-and-protected-finish-split
change_id: ci-shard-recalibration-w57-and-protected-finish-split-01m9f7g3xjt958xjbzc0hf7nap
github_issue: 494
lane: shipped
status: shipped
stage: pr-checks
prs: "497, 498"
worktree_head: 4d893e2f2a89e2b8d612a3cf8e8a91a612333837
next_action: "Waiting for PR #497 hosted CI and Aikido checks to settle"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/shard-weights.json, tests/protected-finish.test.mjs, tests/fixture-durations.json, tests/fixture-shards.json, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 852d367b38d2989aea5ebc0d25ed7a3d354f80b9
receipt_sha256: none
summary: "Recalibrated Windows/macOS CI shard weights with principled 1:2:3 linear recency across Waves 56-57 runs (48460018240, 48468286599, 48479797995; separating protected-finish.test.mjs and delivery-runtime.test.mjs on Windows) and split the 3 oversized protected-finish.test.mjs fixtures (22 -> 25 tests), cutting hosted Windows protected-finish.test.mjs from 152.5s/239.4s to 90.2s and windows-latest (1/8) to 2m46s (Issue #494, PR #497 at 9fcd2410, Archive PR #498 at 852d367b)."
---

# Change Brief: Recalibrate CI Shard Weights (Wave 57) and Split Protected-Finish Monolithic Fixtures

## Goal

Bring ALL 13 native CI matrix jobs comfortably under `4m00s` (`240s`, targeting `<= 3m45s`) using real post-sharding Wave 56/57 hosted CI spans:

1. **Split the 3 oversized monolithic fixtures in `tests/protected-finish.test.mjs`:** In Wave 57 PR #491 (`48468286599`) and PR #492 (`48479797995`), `delivery-operations.test.mjs` dropped from `222.6s` (W55) to `110.0s–128.2s`, cutting `windows-latest (1/8)` to `3m01s`. Meanwhile `windows-latest (7/8)` stayed the slowest job (`272s–300s`) because `protected-finish.test.mjs` (`139.0s–152.5s`) is still dominated by 3 monolithic fixtures (`finish advances verified closure in order and reconciles partial multi-worktree retirement`, `protected finish preserves explicit review proof through exact head, task child and committed archive replay`, and `protected finish and receipt provenance verify the checkbox child before one targeted delta`). Split independent sub-scenarios cleanly into separate `fixtureTest` cases with 100% assertion/guard parity and zero dropped coverage, measure updated per-test durations, and update `tests/fixture-durations.json` and greedy-balanced 4-worker `tests/fixture-shards.json`.
2. **Recalibrate `scripts/shard-weights.json` from Waves 56–57 hosted spans:** Replace the stale pre-sharding `delivery-operations.test.mjs` (`179,600 ms`) and `protected-finish.test.mjs` (`115,700 ms`) weights in `scripts/shard-weights.json` using the real hosted `TEST_SHARD_TIMINGS_MS` spans from Wave 56 PR #487 (`48460018240`), Wave 57 PR #491 (`48468286599`), and Wave 57 PR #492 (`48479797995`) (pre-fetched by Supervisor before Driver launch!) so `protected-finish.test.mjs` and `delivery-runtime.test.mjs` (`111s–123s`) are separated onto different Windows shards and every Windows/macOS shard stays well under the `20%` (`180,000 ms`) two-lane balance ceiling.
3. **Update `tests/test-shard.test.mjs` and `native-test-scheduling` delta spec:** Update the calibration replay table/ceiling assertions in `tests/test-shard.test.mjs` to match the Wave 56–57 calibration runs and record the `MODIFIED` requirement delta under `openspec/changes/<change_id>/specs/native-test-scheduling/spec.md` (keeping `openspec/specs/**` untouched until archive).

## Scope

1. Split oversized monolithic cases in `tests/protected-finish.test.mjs` into isolated `fixtureTest` cases with exact assertion/guard parity, updating `tests/fixture-durations.json` and `tests/fixture-shards.json`.
2. Recalibrate `scripts/shard-weights.json` from the 3 hosted runs (`48460018240`, `48468286599`, `48479797995`) and update `tests/test-shard.test.mjs` replay/ceiling invariants.
3. Author concise `MODIFIED` delta specs under `openspec/changes/<change_id>/specs/native-test-scheduling/spec.md`.

## Hard Invariants

- Preserve 100% of existing tests, assertions, platform skips, and security/isolation guards in `tests/protected-finish.test.mjs` (zero tests dropped or weakened; exact behavioral parity).
- Use ONLY real measured hosted `TEST_SHARD_TIMINGS_MS` spans from GitHub Actions runs (`48460018240`, `48468286599`, `48479797995`) for `scripts/shard-weights.json` — never invent synthetic hosted spans.
- Do NOT touch `.github/**`, `openspec/specs/**`, `openspec/changes/archive/**`, `skills/**`, `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, `scripts/check-candidate.mjs`, or `tests/check-candidate.test.mjs` (kept 100% disjoint for parallel Wave 58 execution).

## Non-Goals

- Changing `.github/workflows/**` shard counts or runner types.
- Modifying `tests/direct-edit-custody-fixtures.mjs` or `tests/delivery-operations.test.mjs`.

## Done Looks Like

- `protected-finish.test.mjs` worker peak drops materially with 100% assertion/guard parity and exact greedy-balanced 4-worker `fixture-shards.json`.
- `scripts/shard-weights.json` separates `protected-finish.test.mjs` and `delivery-runtime.test.mjs` across Windows shards with `>= 20%` headroom under the two-lane balance ceiling and all `tests/test-shard.test.mjs` replay assertions green.
- `node --test tests/test-shard.test.mjs tests/native-test-scheduling.test.mjs tests/protected-finish.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `check-candidate.mjs` pass with zero warnings and zero headroom alerts.
- Hosted PR CI completes all 13 native matrix jobs targeting `< 4m00s` (`240s`).

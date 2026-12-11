---
title: Change Brief — Recalibrate win32/6 Shard Weights from Live Blacksmith Timings
type: brief
project: ai-coding-agent-skills
slug: blacksmith-win32-six-shard-recalibration-from-live-timings
change_id: blacksmith-win32-six-shard-recalibration-from-live-timings-01m9hraw7zbh9ms5xdg0mgnjwf
github_issue: 567
lane: shipped
status: shipped
stage: merged
prs: "572, 573"
next_action: "Merged at cfb521cf (PR #572); awaiting batched Wave 72 archive"
worktree_head: cfb521cf05d122331f624cb217f7df91adc4b806
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: cfb521cf05d122331f624cb217f7df91adc4b806
receipt_sha256: none
summary: "Recalibrated win32/6 shard weights from live Wave 71 Blacksmith timings, cutting worst modeled peak by 22.18s (122.84s -> 100.66s) and live Blacksmith Windows peak to 149s while preserving Wave 57-59 and win32/8 ceilings"
---

# Change Brief: Recalibrate win32/6 Shard Weights from Live Blacksmith Timings

## Goal

Eliminate the remaining 40-50 s `win32/6` shard tail observed on Wave 71 Blacksmith CI runs (PR #563 shard `5/6` `2m35s` vs `1m44s-2m26s`; PR #565 shard `5/6` `2m44s` vs `1m55s-2m27s`), where live `TEST_SHARD_TIMINGS_MS` from PR #565 (`job 149756354337`) revealed `item55-pr-fix-lineage-task-guided.test.mjs` (`58.5 s`), `delivery-operations-briefs.test.mjs` (`46.1 s`), `worktree-lifecycle.test.mjs` (`37.6 s`), and `review-git-safety.test.mjs` (`22.3 s`) piling up together on shard `5/6` because `scripts/shard-weights.json` calibration spans still reflect legacy Wave 57-59 GitHub-hosted Windows runners rather than `blacksmith-4vcpu-windows-2025`:

1. **Collect live Wave 71 Blacksmith `TEST_SHARD_TIMINGS_MS` spans and recalibrate `scripts/shard-weights.json`:**
   - Extract full 75-file `TEST_SHARD_TIMINGS_MS` timings from Wave 71 Blacksmith Windows 6-shard runs (PR #563 run `48717129518`, PR #564 run `48716512369`, PR #565 run `48717735568`) and macOS 2-shard runs (or read saved spans / `gh run view --log`).
   - Recalibrate `scripts/shard-weights.json` `win32` (and `darwin` if drifted) estimates and add a Blacksmith Windows replay calibration span alongside existing Wave 57-59 spans so `win32/6` breaks up the `item55-pr-fix-lineage-task-guided` + `delivery-operations-briefs` + `worktree-lifecycle` + `review-git-safety` pile-up and lowers modeled Blacksmith `win32/6` peak substantially without degrading `win32/8` balance.
2. **Update `scripts/test-shard.mjs` and `tests/test-shard.test.mjs`:**
   - Ensure `win32/6` scoring accounts for the recalibrated Blacksmith replay spans cleanly (keeping `scripts/test-shard.mjs` well below `49,500 B`).
   - Update `tests/test-shard.test.mjs` replay ceilings to lock in the new Blacksmith `win32/6` peak bound while keeping Wave 57-59 and `win32/8` fallback guarantees verified.
3. **Author OpenSpec artifacts (`skip_specs: true`):**
   - Author OpenSpec change artifacts under `openspec/changes/blacksmith-win32-six-shard-recalibration-from-live-timings-01m9hraw7zbh9ms5xdg0mgnjwf/` (`skip_specs: true`).

## Scope

1. `scripts/shard-weights.json`
2. `scripts/test-shard.mjs`
3. `tests/test-shard.test.mjs`
4. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Both `win32/6` and `win32/8` MUST remain 100% deterministic, disjoint, and cover all 75 test files with 0 drops/duplicates.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Keep `scripts/test-shard.mjs` well below `49,500 B` with zero external npm dependencies.
- Do NOT touch `.github/workflows/**`, `scripts/check-candidate.mjs`, `scripts/matrix-parity.mjs`, `scripts/fixture-duration-parity.mjs`, `tests/check-candidate.test.mjs`, or `tests/workflow-hardening.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 72).

## Done Looks Like

- `node --test tests/test-shard.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero warnings, and modeled + live Blacksmith `win32/6` shards converge tightly (`<= ~2m20s` peak).

---
title: Change Brief — Separate Delivery Operations from Operator Workflow on Windows Shards and Recalibrate from Post-Split Wave 57-58 Runs
type: brief
project: ai-coding-agent-skills
slug: ci-win-shard-delivery-ops-operator-separation-and-w58-recalibration
change_id: ci-win-shard-delivery-ops-operator-separation-and-w58-recalibration-01m9fc42f0tpj3zb7b95sfes4m
github_issue: 499
lane: shipped
status: shipped
stage: pr-checks
prs: "502, 503"
worktree_head: 940e25f736f69862069b188c449d5134eccc009a
next_action: "Wait for PR #502 hosted CI and Aikido checks to settle, then merge and archive both changes"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/test-shard.mjs, scripts/shard-weights.json, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 4043336a
receipt_sha256: none
summary: "Separated delivery-operations.test.mjs and operator-workflow.test.mjs on win32/8 (cutting windows-latest 5/8 from 5m26s to 2m52s) and recalibrated scripts/shard-weights.json with principled 1:2:3 linear recency across all three post-sharding runs 48468286599/48479797995/48490642657 (156.6s Windows modeled peak, 30.4% headroom, 190.9s max replay; Issue #499, PR #502 at 0db608cf, Archive PR #503 at 4043336a)."
---

# Change Brief: Separate Delivery Operations from Operator Workflow on Windows Shards and Recalibrate from Post-Split Wave 57-58 Runs

## Goal

Eliminate the last Windows CI shard outlier (`windows-latest (5/8)` at `5m26s` in Wave 58 PR #497 `48490642657`) so all 13 native CI matrix jobs finish comfortably under `4m00s`–`4m15s`:

1. **Separate `delivery-operations.test.mjs` and `operator-workflow.test.mjs` on `win32/8` in `scripts/test-shard.mjs`:**
   - Wave 58 PR #497 (`48490642657`) proved the huge win from splitting `protected-finish.test.mjs`: `protected-finish.test.mjs` dropped from `152.5s`/`239.4s` down to **`90.2s`**, bringing `windows-latest (1/8)` to **`2m46s`** and `windows-latest (6/8)` (`delivery-runtime.test.mjs`) to **`2m38s`**.
   - However, `windows-latest (5/8)` spiked to `5m26s` because `delivery-operations.test.mjs` (`190.9s` under contention) and `operator-workflow.test.mjs` (`117.1s`) landed on the same Windows shard (`5/8`). Add `["delivery-operations.test.mjs", "operator-workflow.test.mjs"]` to `hotspotGroups` for `win32/8` in `scripts/test-shard.mjs` (and assert the separation independently in `tests/test-shard.test.mjs`).
2. **Recalibrate `scripts/shard-weights.json` from ALL-post-sharding Wave 57–58 hosted spans:**
   - Replace the pre-sharding Wave 56 run (`48460018240`, which still carried a `239.4s` pre-sharding `protected-finish.test.mjs` span) with the three post-sharding hosted runs:
     - Wave 57 PR #491 (`48468286599`)
     - Wave 57 PR #492 (`48479797995`)
     - Wave 58 PR #497 (`48490642657`, post-split `protected-finish.test.mjs` = `90.2s`!)
   - Pre-fetch all 75 Windows and 75 macOS `TEST_SHARD_TIMINGS_MS` spans from these 3 runs before Driver launch; use a clean, principled weighting formula (e.g., equal `1:1:1` or linear recency `1:2:3` across the 3 post-sharding runs) so every Windows shard leaves generous headroom (`<= 160s` modeled lane peak, `>= 25%` under `225s`) and every replay peak drops cleanly below `195s` (eliminating the pre-sharding `239.4s` outlier!).
3. **Update `tests/test-shard.test.mjs` and `native-test-scheduling` delta spec:**
   - Assert the new `delivery-operations.test.mjs` vs. `operator-workflow.test.mjs` Windows separation, update the calibration formula and 3-run replay ceilings for `48468286599`, `48479797995`, and `48490642657`, tighten the Delivery Operations companion-lane ceiling cleanly with comfortable margin, and record the concise `MODIFIED` delta under `openspec/changes/<change_id>/specs/native-test-scheduling/spec.md` (keeping projected `openspec/specs/native-test-scheduling/spec.md` well under `38,250 B`).

## Scope

1. Add `["delivery-operations.test.mjs", "operator-workflow.test.mjs"]` hotspot separation for `win32/8` in `scripts/test-shard.mjs`.
2. Recalibrate `scripts/shard-weights.json` from real hosted `TEST_SHARD_TIMINGS_MS` spans in runs `48468286599`, `48479797995`, and `48490642657`.
3. Update `tests/test-shard.test.mjs` assertions/replays and author concise `MODIFIED` delta specs under `openspec/changes/<change_id>/specs/native-test-scheduling/spec.md`.

## Hard Invariants

- Use ONLY real measured hosted `TEST_SHARD_TIMINGS_MS` spans from runs `48468286599`, `48479797995`, and `48490642657` — never invent synthetic spans.
- Preserve all existing Windows and macOS hotspot separations, exact inventory coverage, load spread ratios (`win32/8 <= 1.002`, `darwin/4 <= 1.001`, `darwin/2 <= 1.005`), and `>= 20%` Windows / `>= 8%` macOS two-lane headroom.
- Do NOT touch `.github/**`, `openspec/specs/**`, `openspec/changes/archive/**`, `skills/**`, `scripts/check-candidate.mjs`, `scripts/spec-semantic-lint.mjs`, `tests/check-candidate.test.mjs`, or `tests/protected-finish.test.mjs` (100% disjoint for parallel Wave 59 execution).

## Non-Goals

- Changing `.github/workflows/**` shard counts or runner types.
- Re-splitting fixtures in `tests/protected-finish.test.mjs` or `tests/delivery-operations.test.mjs`.

## Done Looks Like

- `delivery-operations.test.mjs` and `operator-workflow.test.mjs` occupy distinct Windows shards under `win32/8`, verified by an explicit independent assertion in `tests/test-shard.test.mjs`.
- `scripts/shard-weights.json` uses all three post-sharding runs (`48468286599`, `48479797995`, `48490642657`) with a principled formula and clean replay headroom across every run.
- `node --test tests/test-shard.test.mjs tests/native-test-scheduling.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `check-candidate.mjs` pass with zero warnings and zero headroom alerts.
- Hosted PR CI completes all 13 native matrix jobs cleanly without any `> 5m` Windows tail.

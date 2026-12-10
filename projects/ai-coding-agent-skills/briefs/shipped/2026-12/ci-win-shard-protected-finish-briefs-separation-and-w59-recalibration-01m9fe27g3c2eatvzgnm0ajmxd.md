---
title: Change Brief — Separate Protected Finish from Delivery Operations Briefs on Windows Shards and Recalibrate from Wave 57-59 Runs
type: brief
project: ai-coding-agent-skills
slug: ci-win-shard-protected-finish-briefs-separation-and-w59-recalibration
change_id: ci-win-shard-protected-finish-briefs-separation-and-w59-recalibration-01m9fe27g3c2eatvzgnm0ajmxd
github_issue: 504
lane: shipped
status: shipped
stage: merged
prs: "506, 508"
worktree_head: e984b33d4260cc3d1996faa694bbfc319ee03007
next_action: Merged to main (e984b33d); awaiting Driver B (#505) for batched archive PR
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/test-shard.mjs, scripts/shard-weights.json, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 7c8270b1
receipt_sha256: none
summary: "Separated protected-finish.test.mjs (4/8) and delivery-operations-briefs.test.mjs (7/8) on win32/8, recalibrated scripts/shard-weights.json with principled 1:2:3 linear recency across Wave 57-59 runs 48479797995/48490642657/48494840076 (166.5s Windows modeled peak, 26.0% headroom), and fixed the Wave 56-59 spec wording note; PR #506 passed first-push green CI in 4m56s with all 13 matrix jobs under 5m (Windows 2m19s-4m42s; Issue #504, PR #506 at e984b33d, Archive PR #508 at 7c8270b1)."
---

# Change Brief: Separate Protected Finish from Delivery Operations Briefs on Windows Shards and Recalibrate from Wave 57-59 Runs

## Goal

Eliminate the remaining `> 5m` Windows CI shard outlier (`windows-latest (7/8)` at `5m16s` in Wave 59 PR #502 `48494840076`) and bring all 13 native CI matrix jobs comfortably under `4m15s`–`4m30s`:

1. **Separate `protected-finish.test.mjs` and `delivery-operations-briefs.test.mjs` on `win32/8` in `scripts/test-shard.mjs`:**
   - Wave 59 PR #502 (`48494840076`) proved the `delivery-operations.test.mjs` vs. `operator-workflow.test.mjs` split: `windows-latest (5/8)` plummeted from `5m26s` down to **`2m52s`** (`-47%`!), with `4/8` (`2m49s`), `6/8` (`2m53s`), and `8/8` (`2m19s`) all under 3 minutes.
   - However, `windows-latest (7/8)` spiked to `5m16s` (`316s`) because two heavy 4-worker fixture-sharded suites — `protected-finish.test.mjs` (`158.9s`) and `delivery-operations-briefs.test.mjs` (`116.6s`) — landed on the same Windows shard (`7/8`).
   - Add `["protected-finish.test.mjs", "delivery-operations-briefs.test.mjs"]` to `hotspotGroups` for `"win32/8"` in `scripts/test-shard.mjs`, with an explicit independent assertion in `tests/test-shard.test.mjs`.
2. **Recalibrate `scripts/shard-weights.json` from the three newest post-sharding hosted runs (Waves 57–59):**
   - Advance the 3-run calibration window from `[48468286599, 48479797995, 48490642657]` to:
     - Wave 57 PR #492 (`48479797995`)
     - Wave 58 PR #497 (`48490642657`)
     - Wave 59 PR #502 (`48494840076`)
   - Pre-fetch all 75 Windows and 75 macOS `TEST_SHARD_TIMINGS_MS` spans from these 3 runs before Driver launch; apply a clean, principled integer weighting formula (e.g., `1:2:3` linear recency `Math.ceil((w57b + 2 * w58 + 3 * w59) / 600) * 100` or equal `1:1:1`) — never an ad-hoc overfit ratio — preserving generous Windows (`>= 20%` under `225s`) and macOS (`>= 8%` under `160s`) headroom and all existing load spread ratios.
3. **Update `tests/test-shard.test.mjs` and `native-test-scheduling` delta spec (including the Wave 56–59 baseline wording fix):**
   - Assert the new `protected-finish.test.mjs` vs. `delivery-operations-briefs.test.mjs` Windows separation, update the calibration formula and 3-run replay ceilings for `48479797995`, `48490642657`, and `48494840076`.
   - Fix the minor wording drift noted by Claude Opus 5.5 R1 on PR #502/#503 in `openspec/specs/native-test-scheduling/spec.md` (`Wave 56–57 hosted baselines` -> `Wave 56–59 hosted baselines`) while updating `Deterministic native CI job shards` concisely (keeping projected `openspec/specs/native-test-scheduling/spec.md` well under `38,250 B`).

## Scope

1. Add `["protected-finish.test.mjs", "delivery-operations-briefs.test.mjs"]` hotspot separation for `win32/8` in `scripts/test-shard.mjs`.
2. Recalibrate `scripts/shard-weights.json` from real hosted `TEST_SHARD_TIMINGS_MS` spans in runs `48479797995`, `48490642657`, and `48494840076`.
3. Update `tests/test-shard.test.mjs` assertions/replays and author concise `MODIFIED` delta specs under `openspec/changes/<change_id>/specs/native-test-scheduling/spec.md`.

## Hard Invariants

- Use ONLY real measured hosted `TEST_SHARD_TIMINGS_MS` spans from runs `48479797995`, `48490642657`, and `48494840076` — never invent synthetic spans.
- Preserve all existing Windows and macOS hotspot separations, exact inventory coverage, load spread ratios (`win32/8 <= 1.002`, `darwin/4 <= 1.001`, `darwin/2 <= 1.005`), and `>= 20%` Windows / `>= 8%` macOS two-lane headroom.
- Do NOT touch `.github/**`, `openspec/specs/**`, `openspec/changes/archive/**`, `skills/**`, `tests/item55-pr-fix-lineage-*.mjs`, `tests/fixture-durations.json`, or `tests/fixture-shards.json` (100% disjoint for parallel Wave 60 execution).

## Non-Goals

- Changing `.github/workflows/**` shard counts or runner types.
- Refactoring fixture internals in `tests/item55-pr-fix-lineage-*.mjs` (owned by sibling Wave 60 brief).

## Done Looks Like

- `protected-finish.test.mjs` and `delivery-operations-briefs.test.mjs` occupy distinct Windows shards under `win32/8`, verified by an explicit independent assertion in `tests/test-shard.test.mjs`.
- `scripts/shard-weights.json` uses runs `48479797995`, `48490642657`, and `48494840076` with a principled formula and clean replay headroom across every run.
- `node --test tests/test-shard.test.mjs tests/native-test-scheduling.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `check-candidate.mjs` pass with zero warnings and zero headroom alerts.
- Hosted PR CI completes all 13 native matrix jobs cleanly without any `> 5m` Windows tail.

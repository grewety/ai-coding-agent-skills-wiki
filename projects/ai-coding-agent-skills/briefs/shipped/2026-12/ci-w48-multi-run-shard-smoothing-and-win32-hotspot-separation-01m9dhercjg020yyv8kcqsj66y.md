---
title: Change Brief — CI Multi-Run Shard Weight Smoothing, Win32 Hotspot Separation, and Protected-Finish Lane Guard
type: brief
project: ai-coding-agent-skills
slug: ci-w48-multi-run-shard-smoothing-and-win32-hotspot-separation
change_id: ci-w48-multi-run-shard-smoothing-and-win32-hotspot-separation-01m9dhercjg020yyv8kcqsj66y
github_issue: 463
prs: "464, 465"
lane: shipped
status: shipped
stage: pr-checks
worktree_head: cf7f20dc
next_action: "Monitoring PR #464 CI and Aikido checks"
track: loop-improvement
priority: 99
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: d09af3bd
receipt_sha256: none
summary: "Wave 49 shipped 3-wave rolling smoothed shard weights (W46+W47+W48), Win32/8 hotspot separation restoring the 8-heaviest distinct-shards invariant and separating Briefs from Delivery Runtime, Protected-Finish secondary-lane guard, and native-test-scheduling delta (PR #464 at b9bf71ac: 13/13 green 0 flakes, Windows peak 5m09s->4m09s (-60s), summed peak 436.6s->307.1s (-129.5s), macOS 2m43s-3m43s), archive PR #465 (d09af3bd, 24s CI, 0-finding Claude closure), 4-profile sync, Publish skills (48328819620, build 3m13s + deploy 10s), and 181/181 live Pages parity"
---

# Change Brief: CI Multi-Run Shard Weight Smoothing, Win32 Hotspot Separation, and Protected-Finish Lane Guard

## Goal

Eliminate the single-run shard-weight overfitting that caused Wave 48 PR `#461` (`run 48314786847`) to breach the 5-minute hosted CI target (`windows-latest (7/8)` hit `5m09s` / `436.6s` sumMs and `windows-latest (2/8)` hit `5m00s` / `392.4s` sumMs while 6 other Windows shards ran `2m09s–3m17s` and averaged `235.8s` sumMs repo-wide), target a `>= 60–90s` Windows CI peak wall-time reduction, and close both Wave 48-A Claude Opus 5.5 R1 low advisories (`fbe3990d`):

1. **Replace single-run weight overwrites with 3-wave rolling smoothed weights in `scripts/shard-weights.json` (all 75 `win32` and 75 `darwin` files):**
   - Across the 3 consecutive hosted runs — Wave 46 PR `#453` (`run 48295065248`), Wave 47 PR `#458` (`run 48302114308`), and Wave 48 PR `#461` (`run 48314786847`) — subprocess-heavy Windows suites exhibited `2x–3.2x` run-to-run variance (`review-incremental.test.mjs`: `79.8s -> 43.9s -> 139.4s` [3.17x]; `run-readonly-review.test.mjs`: `144.3s -> 49.3s -> 123.8s` [2.93x]; `delivery-operations-briefs.test.mjs`: `162.7s -> 71.7s -> 60.7s` [2.68x]; `delivery-runtime.test.mjs`: `92.7s -> 136.1s -> 59.7s` [2.28x]; `operator-workflow.test.mjs`: `94.0s -> 91.7s -> 163.1s` [1.78x]; `protected-finish.test.mjs`: `157.2s -> 202.9s -> 114.7s` [1.77x]).
   - Overwriting `scripts/shard-weights.json` from a single hosted run caused W47 single-run dips (`43.9s` / `49.3s`) to pack `operator-workflow` + `review-incremental` + `delivery-operations` onto `windows-latest (7/8)` (`5m09s`) and `item55-task-guided` + `run-readonly-review` + `wiki-bootstrap-installers` onto `windows-latest (2/8)` (`5m00s`).
   - Compute deterministic 3-wave upper-smoothed weights (e.g., `Math.ceil(((mean(w46, w47, w48) + max(w46, w47, w48)) / 2) / 100) * 100`, or clean 3-run median/mean blend verified against all 3 hosted datasets in `$RECORDS_ROOT/waves/wave-2026-12-09-w{46,47,48}/w{46,47,48}-pr{453,458,461}-timings.json`) for all 75 `win32` and 75 `darwin` files (taking care with `low-touch-delivery.test.mjs`, whose post-W47 split hosted spans are `104,729 ms` W47 and `73,343 ms` W48 on Windows and `73,008 ms` W47 and `81,467 ms` W48 on macOS rather than pre-split W46).

2. **Add `win32/8` hotspot separation in `scripts/test-shard.mjs` for high-variance Windows subprocess suites:**
   - Prevent `operator-workflow.test.mjs`, `review-incremental.test.mjs`, `run-readonly-review.test.mjs`, and `item55-pr-fix-lineage-task-guided.test.mjs` from co-locating into `5m+` Windows shards while preserving existing `win32/8` and `darwin/4` hotspot separations.
   - Verify via replay against **all three** hosted Windows datasets (`w46`, `w47`, `w48`) that the new `win32/8` partition cuts the worst-case replayed Windows shard peak cleanly below the 5-minute ceiling (eliminating both the `436.6s` `7/8` spike and the `392.4s` `2/8` spike).

3. **Close Wave 48-A Claude Opus 5.5 R1 Low #1 & #2 (`tests/test-shard.test.mjs` and `specs/native-test-scheduling/spec.md`):**
   - **Low #1 (`tests/test-shard.test.mjs`):** Replace the brittle `0.9%` cliff above `protected-finish.test.mjs`'s single-file floor with an explicit secondary-lane co-location guard on the `protected-finish` shard (asserting its companion lane stays well below the peak so co-location regressions are caught directly) plus multi-run replay assertions covering the 3-wave smoothed weights and `win32/8` hotspot separation.
   - **Low #2 (`specs/native-test-scheduling/spec.md`):** Restore `'preserving all named hotspot separations'` in `'Balanced four-shard macOS CI estimates'`, document the 3-wave rolling smoothed calibration rule (`PR #453` + `PR #458` + `PR #461`, excluding pre-split `low-touch-delivery.test.mjs`), and record Wave 48 PR `#461` hosted ranges (`2m09s–5m09s` Windows, `2m08s–3m43s` macOS) while keeping merged `openspec/specs/native-test-scheduling/spec.md` comfortably below the `34,500 B` headroom cap.

## Problem Statement

Observed in Wave 48 PR `#461` (`run 48314786847`, `w48-pr461-timings.json`) and Wave 48-A Claude Opus 5.5 R1 review (`fbe3990d`):
- `windows-latest (7/8)` hit `5m09s` (`436.6s` sumMs) and `windows-latest (2/8)` hit `5m00s` (`392.4s` sumMs) — breaching the 5-minute hosted CI target — while the other 6 Windows shards finished in `2m09s–3m17s`.
- Single-run shard-weight calibration overfits to `2x–3.2x` Windows runner variance (`review-incremental` 3.17x, `run-readonly-review` 2.93x, `delivery-operations-briefs` 2.68x), causing wave-to-wave shard ping-pong.
- `tests/test-shard.test.mjs` sat `1,750 ms` (`0.9%`) above `protected-finish.test.mjs`'s single-file floor without guarding its secondary lane against co-location regressions (W48-A Low #1).
- `specs/native-test-scheduling/spec.md` dropped `'preserving all named hotspot separations'` from the four-shard macOS scenario (W48-A Low #2).

## Scope

1. Update `scripts/shard-weights.json` (75 `win32` + 75 `darwin` 3-wave smoothed weights), `scripts/test-shard.mjs` (`win32/8` hotspot separation), and `tests/test-shard.test.mjs` (secondary-lane guard, multi-run replay checks, healthy headroom).
2. Add coherent OpenSpec change artifacts updating `specs/native-test-scheduling/spec.md`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps.
- Standalone `node --test tests/test-shard.test.mjs` passes 100% with zero skipped tests.
- Do NOT run extra multi-pass `NODE_V8_COVERAGE` profiling loops beyond the required verification gates.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `tests/low-touch-delivery.test.mjs`, `scripts/worktree-lifecycle.mjs`, or `tests/worktree-lifecycle.test.mjs`.

## Done Looks Like

- `scripts/shard-weights.json` uses deterministic 3-wave smoothed weights (`PR #453` / `PR #458` / `PR #461`, post-split W47–W48 for `low-touch-delivery.test.mjs`), `scripts/test-shard.mjs` separates the high-variance Windows hotspot suites on `win32/8`, `tests/test-shard.test.mjs` guards `protected-finish`'s secondary lane and replays all 3 hosted Windows runs cleanly without `5m+` spikes, `specs/native-test-scheduling/spec.md` restores `'preserving all named hotspot separations'` and stays well under `34,500 B`, and `check-candidate` passes with `0` headroomAlerts.

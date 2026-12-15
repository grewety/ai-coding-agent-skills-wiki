---
title: Change Brief — CI Wave 47 Shard Recalibration, Win32 Hotspot Separation, and Low-Touch Mode Guard
type: brief
project: ai-coding-agent-skills
slug: ci-w47-shard-recalibration-and-low-touch-mode-guard
change_id: ci-w47-shard-recalibration-and-low-touch-mode-guard-01m9ddd7rvcc1g8v3cq06xttch
github_issue: 460
lane: shipped
status: shipped
stage: pr-checks
prs: "461, 462"
worktree_head: fbe3990d5298c226a7156f31120f9f489d9dac80
next_action: "Watching PR #461 checks (Verify skills 13-runner matrix + Aikido) before squash merge and archive"
track: loop-improvement
priority: 98
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/low-touch-delivery.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 2b77c599
receipt_sha256: none
summary: "Wave 48 shipped W48-B wiki empty-briefs reconcile drift test & dangling-link doc (10af3b07, 82/82 dual-CWD, wiki-check 48314830047 green), W48-A PR #461 at 2682c796 (13/13 green 0 flakes, { mode: 0o600 } guard, Wave 47 150-weight calibration, win32/8 8/8 4m42s->3m08s, macOS 2m08s-3m43s), archive PR #462 (2b77c599, 25s focused CI, 3/3 Claude Opus 5.5 R1 approvals), 4-profile local sync, Verify skills (48316973706), Publish skills (48316973621, build 2m54s + deploy 10s), and 181/181 live Pages byte parity."
---

# Change Brief: CI Wave 47 Shard Recalibration, Win32 Hotspot Separation, and Low-Touch Mode Guard

## Goal

Recalibrate CI shard scheduling from live Wave 47 PR `#458` (`run 48302114308`, where `low-touch-delivery.test.mjs` plunged `167.2s -> 104.7s` Win32 (`-62.5s`, #1 -> #6) and macOS peak dropped `4m37s -> 3m43s` (`-54s`), while `windows-latest (8/8)` hit `4m42s` because `item55-pr-fix-lineage-goal-first.test.mjs` `138.9s` and `delivery-runtime.test.mjs` `136.1s` landed on the same shard) and close all 5 Wave 47-A Claude Opus 5.5 R1 low advisories (`a23faa8d`) plus Archive PR `#459` Claude R1 Low #1 (`9eceaef9`):

1. **Pass `{ mode: 0o600 }` in the standalone `low-touch-delivery.test.mjs` seal test (`tests/low-touch-delivery.test.mjs:872`, W47-A Low #1):**
   - Pass `{ mode: 0o600 }` when writing `paths.host` so POSIX hosts with `umask 002` never fail `trustedJson` with `'Untrusted configuration ownership'`.

2. **Recalibrate all 75 `win32` and 75 `darwin` weights in `scripts/shard-weights.json` from hosted PR `#458` (`run 48302114308`, `$RECORDS_ROOT/waves/wave-2026-12-09-w47/w47-pr458-timings.json`) & fix `win32/8` + `darwin/4` hotspot separation (`scripts/test-shard.mjs`, W47-A Low #2 & #4):**
   - Replace the locally-projected `low-touch-delivery.test.mjs` weights (`95,900 ms` Win32 / `35,500 ms` macOS) with their real hosted PR `#458` spans (`104,729 ms` Win32 / `73,008 ms` macOS — directly closing W47-A Low #2) alongside all 75 `win32` and 75 `darwin` measured spans (100ms ceiling increments citing PR `#458` run `48302114308`).
   - Add `win32/8` hotspot separation so `item55-pr-fix-lineage-goal-first.test.mjs` (`138.9s`) and `delivery-runtime.test.mjs` (`136.1s`) do not co-locate on the same Windows shard (breaking the `4m42s` `windows-latest (8/8)` spike while `windows-latest (1/8)` and `(3/8)` finish in `2m19s`/`2m20s`).
   - Align `scripts/test-shard.mjs:22` `darwin/4` hotspot constraints and comment verbatim by explicitly separating `protected-finish.test.mjs` and `review-direct-runtime.test.mjs` on `darwin/4` (or correcting the comment if load-driven placement is intended, closing W47-A Low #4).

3. **Restore healthy replay headroom & per-OS wall-clock ranges (`tests/test-shard.test.mjs` and `specs/native-test-scheduling/spec.md`, W47-A Low #3 & #5, Archive PR `#459` Low #1):**
   - Update `tests/test-shard.test.mjs` bounds and assertions for PR `#458` hosted spans (preserving `>= 8%` `darwin/4` and `darwin/2` headroom and tightening `win32/8` modeled peak/headroom cleanly).
   - Update `specs/native-test-scheduling/spec.md` coherently with Wave 47 PR `#458` calibration data, hosted `low-touch-delivery.test.mjs` confirmation (`104,729 ms` Win32 / `73,008 ms` macOS), and explicit per-OS hosted wall-clock ranges in `'Credit the hosted performance target'` (`2m19s–4m42s` Windows, `3m03s–3m43s` macOS) so baselines remain auditable from the spec alone.

## Problem Statement

Observed in Wave 47 PR `#458` (`run 48302114308`, `w47-pr458-timings.json`), Wave 47-A Claude R1 review (`a23faa8d`), and Archive PR `#459` Claude closure review (`9eceaef9`):
- `tests/low-touch-delivery.test.mjs:872` creates `paths.host` without `{ mode: 0o600 }`, risking `Untrusted configuration ownership` failures on POSIX hosts with `umask 002` (Low #1).
- `low-touch-delivery.test.mjs` weights (`95.9s` Win32 / `35.5s` macOS) were locally projected; hosted PR `#458` measured `104,729 ms` Win32 and `73,008 ms` macOS (Low #2).
- `windows-latest (8/8)` spiked to `4m42s` (`390.0s` sumMs) by co-locating `item55-pr-fix-lineage-goal-first.test.mjs` (`138.9s`) and `delivery-runtime.test.mjs` (`136.1s`) on one shard.
- `scripts/test-shard.mjs:22` claims four mutually exclusive `darwin/4` anchors without an explicit constraint separating `protected-finish.test.mjs` from `review-direct-runtime.test.mjs` (Low #4).
- `'Credit the hosted performance target'` dropped explicit per-OS wall-clock ranges (W47-A Low #5 & Archive Low #1).

## Scope

1. Pass `{ mode: 0o600 }` when writing `paths.host` in the standalone seal test in `tests/low-touch-delivery.test.mjs`.
2. Recalibrate all 75 `win32` and 75 `darwin` spans in `scripts/shard-weights.json` from hosted PR `#458` (`run 48302114308`), update `scripts/test-shard.mjs` (`win32/8` hotspot separation + `darwin/4` explicit pair/comment alignment) and `tests/test-shard.test.mjs`.
3. Add coherent OpenSpec change artifacts updating `specs/native-test-scheduling/spec.md` (restoring explicit per-OS wall-clock ranges and recording PR `#458` calibration).

## Hard Invariants

- Zero skill package edits and zero skill version bumps.
- Standalone `node --test tests/low-touch-delivery.test.mjs` and `tests/test-shard.test.mjs` pass 100% with zero coverage loss.
- Do NOT run extra multi-pass `NODE_V8_COVERAGE` profiling loops beyond the required verification gates.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, or `openspec/specs/worktree-readonly-review`.

## Done Looks Like

- `{ mode: 0o600 }` is set on `paths.host` in `tests/low-touch-delivery.test.mjs`, all 150 `win32`/`darwin` weights reflect hosted PR `#458` (`run 48302114308`), `win32/8` separates `item55-pr-fix-lineage-goal-first.test.mjs` and `delivery-runtime.test.mjs`, `darwin/4` anchor separation matches its comment, explicit per-OS wall-clock ranges are restored in `native-test-scheduling`, and all targeted + candidate gates pass with 0 headroomAlerts.

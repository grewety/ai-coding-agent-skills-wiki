---
title: Change Brief — CI Windows Fixture Pre-Warm and Wave 34 Shard Recalibration
type: brief
project: ai-coding-agent-skills
slug: ci-windows-csc-prewarm-and-shard-recalibration
change_id: ci-windows-csc-prewarm-and-shard-recalibration-01m9c2j6pk1yqpsc30hcspa1x1
github_issue: 395
prs: "397, 398, 399"
lane: shipped
status: shipped
stage: pr-checks
worktree_head: 0e960ebe3160385376708dac99e284c9a632cc8d
next_action: "Awaiting PR #398 CI + Aikido checks to settle for merge and combined archive PR"
track: loop-improvement
priority: 98
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/fixture-durations.json, tests/fixture-shards.json, tests/review-direct-fixture.mjs, tests/delivery-operations.test.mjs, tests/review-incremental.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 952be826c71f9b8d8b0e5586bb281aa00814ff06
receipt_sha256: none
summary: "Wave 35 shipped Windows csc.exe pre-warm + Wave 34 shard recalibration + delivery-ops/review-incremental fixture sharding (PR #398, all 13 CI jobs <= 4m14s, 0 flakes), CLI --help hardening + Pages parity isolation + symmetric Windows matrix parity (PR #397), combined archive PR #399 (952be82, 41s CI, 0-finding Claude closure), 4-profile sync, Publish skills, 181/181 live Pages parity (3.20s), and wiki session-rotation empty-diagnostic unification + real wave-plan subprocess test (fca6832, 68/68 dual-CWD tests)"
---

# Change Brief: CI Windows Fixture Pre-Warm and Wave 34 Shard Recalibration

## Goal

Eliminate the Windows `csc.exe ETIMEDOUT` flake observed in Wave 34 PR `#393` and tighten native 13-job CI wall time from `4m51s` max (`1m59s–4m51s` Windows, `3m04s–4m27s` macOS) down to `~3m30s` across all 13 runners:

1. **Eliminate the Windows `csc.exe` thundering-herd flake (`tests/test-shards.mjs`, `tests/review-direct-fixture.mjs`):**
   - In Wave 34 PR `#393` (run `48191767778`), `windows-latest (3/8)` failed with `spawnSync C:\Windows\Microsoft.NET\Framework\v4.0.30319\csc.exe ETIMEDOUT` in two `review-direct-receipts.test.mjs` tests because parallel fixture-shard workers started simultaneously with no pre-built `review-direct-windows-fixture.exe` in `AI_SKILLS_GIT_TEMPLATES`, triggering concurrent `.NET csc.exe` compilations + Defender AV scans against a 30s timeout.
   - Pre-warm `review-direct-windows-fixture.exe` once in `tests/test-shards.mjs` on `win32` alongside `AI_SKILLS_GIT_TEMPLATES` setup before spawning parallel worker processes (only when a shard runs a test suite that needs it, or cheaply once per `win32` sharded run), and raise the fallback `csc.exe` timeout in `tests/review-direct-fixture.mjs` (e.g., `60000` ms) with safe atomic cache population so concurrent invocations never race or corrupt the cached binary.

2. **Recalibrate `scripts/shard-weights.json` (`darwin` & `win32`) from Wave 34 PR `#393` live 12-shard timings (`$RECORDS_ROOT/waves/wave-2026-12-08-w34/w34-pr393-timings.json`):**
   - Wave 34 cut macOS critical path nearly in half (`8m00s` -> `3m04s–4m27s`) and cut `windows-latest (1/8)` from `4m27s` to `1m59s`, revealing new skew: `macos-latest` ranged `3m04s–4m27s` (`1m23s` skew) and `windows-latest` ranged `1m59s–4m51s` (`2m52s` skew, with `7/8` at `4m51s`).
   - Update `darwin` and `win32` entries in `scripts/shard-weights.json` (100ms increments, citing Wave 34 run `48191767778` in `scripts/test-shard.mjs`) and refine hotspot separation rules in `scripts/test-shard.mjs` / balance guards in `tests/test-shard.test.mjs` so both `darwin/4` and `win32/8` converge tightly.

3. **Calibrate per-fixture durations and shard remaining top unsharded files (`tests/fixture-durations.json`, `tests/fixture-shards.json`, `tests/test-shards.mjs`, `tests/delivery-operations.test.mjs`, `tests/review-incremental.test.mjs`):**
   - Close Wave 34-A Claude Opus 5.5 R2 Low #1 and #2 by adding calibrated per-fixture durations in `tests/fixture-durations.json` and shard metadata in `tests/fixture-shards.json` for `delivery-operations-briefs.test.mjs` and `delivery-operations-supervisor.test.mjs` so their 3 fixture shards load-balance by real duration instead of 100ms defaults.
   - Fixture-shard `tests/delivery-operations.test.mjs` (`172.4s` on Win32, #3 slowest Win32 file) and/or `tests/review-incremental.test.mjs` (`164.1s` on macOS, #1 slowest macOS file) where cleanly shardable with `fixtureTest(...)` + `registerFixtureShard(...)` (preserving standalone `node --test` execution).

## Problem Statement

Observed in Wave 34 PR `#393` (run `48191767778`) and Claude Opus 5.5 R2 review (`b07cf46`):
- Concurrent `csc.exe` compilation without pre-warming caused a transient `ETIMEDOUT` failure on `windows-latest (3/8)`.
- After expanding macOS to 4 shards and fixture-sharding two delivery-operations suites, live CI timings shifted significantly (`windows-latest 1/8` `1m59s` vs `7/8` `4m51s`; `macos-latest 2/4` `3m04s` vs `1/4` `4m27s`).
- `delivery-operations-briefs.test.mjs` and `delivery-operations-supervisor.test.mjs` lack calibrated entries in `tests/fixture-durations.json` and `tests/fixture-shards.json`.

## Scope

1. Windows `review-direct-windows-fixture.exe` pre-warming + timeout/atomic-cache hardening in `tests/test-shards.mjs` and `tests/review-direct-fixture.mjs`.
2. Wave 34 PR `#393` `darwin` & `win32` weight recalibration in `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, and `native-test-scheduling` delta spec (if needed).
3. Calibrated `tests/fixture-durations.json` / `tests/fixture-shards.json` entries for `delivery-operations-briefs.test.mjs` and `delivery-operations-supervisor.test.mjs`, plus fixture-sharding `tests/delivery-operations.test.mjs` and/or `tests/review-incremental.test.mjs` (preserving standalone `node --test`).

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 35 brief `cli-help-hardening-parity-isolation-and-matrix-symmetry-01m9c2j6rhmda8y1r0zhzvr7yv`).
- Standalone `node --test <file>` execution continues to run every test in any newly fixture-sharded file.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `npm run check:candidate -- --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/verify-pages-parity.mjs`, `tests/pages-parity.test.mjs`, `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, or `openspec/specs/worktree-readonly-review`.

## Done Looks Like

- `review-direct-windows-fixture.exe` is pre-warmed once before Windows worker fan-out, `scripts/shard-weights.json` (`darwin` & `win32`) reflects PR `#393` live timings with tight shard balance, `tests/fixture-durations.json` & `tests/fixture-shards.json` calibrate the delivery-operations suites, and all targeted + candidate gates pass.

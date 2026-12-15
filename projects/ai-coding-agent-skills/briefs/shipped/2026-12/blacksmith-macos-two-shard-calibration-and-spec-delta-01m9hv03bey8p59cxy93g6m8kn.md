---
title: Change Brief — Calibrate Blacksmith macOS 2-Shard Weights with Spec Delta and Shared Ceilings
type: brief
project: ai-coding-agent-skills
slug: blacksmith-macos-two-shard-calibration-and-spec-delta
change_id: blacksmith-macos-two-shard-calibration-and-spec-delta-01m9hv03bey8p59cxy93g6m8kn
github_issue: 574
lane: shipped
status: shipped
stage: merged
prs: "579, 580"
worktree_head: b6ecfe7921748afdaa2e872a9b5bc5a60f7a3949
next_action: "PR #579 merged at b6ecfe79; preparing Wave 73 batched Archive PR"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: b6ecfe7921748afdaa2e872a9b5bc5a60f7a3949
receipt_sha256: ea5279c9db1892393e344c60c73019b7688d8dfd
summary: "Calibrated Blacksmith darwin/2 shard weights (123.2s/123.2s median, 139.3s worst replay), synced native-test-scheduling spec delta (36,502 B), and shared hostedWindowsSixShardCeilings"
---

# Change Brief: Calibrate Blacksmith macOS 2-Shard Weights with Spec Delta and Shared Ceilings

## Goal

Eliminate the new Blacksmith CI critical path on macOS (`blacksmith-6vcpu-macos-latest (2/2)` hit `160 s` and `(1/2)` hit `151 s` on Wave 72 PR #572 run `48723594760`, slower than all 6 Windows shards at `101 s–149 s`) while cleanly closing PR #572 Claude Opus 5.5 R2 low findings #3 and #5 (plus Wave 72-A R1's spec-delta requirement):

1. **Add an OpenSpec spec delta for `openspec/specs/native-test-scheduling/spec.md`:**
   - Update `Calibrate macOS shard estimates` and `Calibrate Windows shard estimates` (or add a companion Blacksmith calibration scenario) so `darwin/2` and `win32/6` explicitly use runner-specific Blacksmith median weights (rounded up to `100 ms`) while preserving the hosted Wave 57–59 three-run smoothing rule for `darwin/4` and `win32/8` fallback layouts (closing PR #572 R2 low finding #5 and Wave 72-A R1 medium #1).
   - Keep `openspec/specs/native-test-scheduling/spec.md` comfortably below the `45,000 B` cap (`<= 38,500 B`).
2. **Calibrate `blacksmithMacos` in `scripts/shard-weights.json` and `scripts/test-shard.mjs`:**
   - Extract live Blacksmith macOS 2-shard `TEST_SHARD_TIMINGS_MS` spans across recent Blacksmith runs (e.g. PR #563 `48717129518`, PR #564 `48716512369`, PR #565 `48717735568`, PR #570 `48720658192`, PR #572 `48723594760` — note `TEST_SHARD_TIMINGS_MS` is space-separated, not `=`-separated!).
   - Calibrate `darwin/2` to balance Blacksmith macOS shards tightly (`<= ~140 s` peak, eliminating the `151 s / 160 s` imbalance) without degrading `darwin/4` hosted replay balance or `win32/6` / `win32/8` assignments.
3. **Deduplicate `hostedWindowsSixShardCeilings` between `scripts/test-shard.mjs` and `tests/test-shard.test.mjs`:**
   - Export or share the single source of truth for hosted `win32/6` replay ceilings (closing PR #572 R2 low finding #3) so `scripts/test-shard.mjs` and `tests/test-shard.test.mjs` cannot drift apart silently, and add Blacksmith `darwin/2` replay assertions to `tests/test-shard.test.mjs`.

## Scope

1. `scripts/shard-weights.json`
2. `scripts/test-shard.mjs`
3. `tests/test-shard.test.mjs`
4. OpenSpec change artifacts including `specs/native-test-scheduling/spec.md` delta (`skip_specs` omitted / `false`)

## Hard Invariants

- All layouts (`win32/6`, `win32/8`, `darwin/2`, `darwin/4`) MUST remain 100% deterministic, disjoint, and cover all 75 test files with 0 drops/duplicates.
- `win32/8` and `darwin/4` hosted fallback behavior and ceilings MUST remain intact.
- Keep `scripts/test-shard.mjs` well below `49,500 B` with zero external npm dependencies and `openspec/specs/native-test-scheduling/spec.md` strictly `< 40,000 B`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `.github/workflows/**`, `tests/delivery-operations-fixture.mjs`, `tests/delivery-operations-supervisor.test.mjs`, or `tests/workflow-hardening.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 73).

## Done Looks Like

- `node --test tests/test-shard.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero warnings, and modeled + live Blacksmith `darwin/2` shards balance tightly (`<= ~140 s` peak).

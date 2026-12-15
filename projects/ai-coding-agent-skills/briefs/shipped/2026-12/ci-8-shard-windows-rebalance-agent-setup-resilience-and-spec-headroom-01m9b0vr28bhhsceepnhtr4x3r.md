---
title: Change Brief — 8-Shard Windows CI Rebalance, Agent-Setup Flake Hardening, and Integration Spec Headroom
type: brief
project: ai-coding-agent-skills
slug: ci-8-shard-windows-rebalance-agent-setup-resilience-and-spec-headroom
change_id: ci-8-shard-windows-rebalance-agent-setup-resilience-and-spec-headroom-01m9b0vr28bhhsceepnhtr4x3r
github_issue: 360
prs: "363, 362, 364"
lane: shipped
status: shipped
stage: merged-pending-archive
worktree_head: cb3d310b61f683e864d1b3777d03f004a8b035bc
next_action: "PR #363 squash-merged (cb3d310); awaiting PR #362 merge for combined Wave 28 OpenSpec archive"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: .github/workflows/ci.yml, scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/ci-supply-chain.test.mjs, tests/agent-setup.test.mjs
scope_specs: native-test-scheduling, openspec-integration
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 2bfdefd
receipt_sha256: none
summary: "Wave 28 shipped 8-shard Windows CI (2m38s-4m39s) + agent-setup flake hardening + openspec-integration headroom (#363, cb3d310), pr-watch-snapshot aggregate runner-outage classification + delivery-wiki headroom + release-train-supervisor 1.11.3 (#362, 74ccb37), combined OpenSpec archive (#364, 2bfdefd), and wiki session-rotation startup-verify polling + Conflict Playbook polish (fd1392b)"
---

# Change Brief: 8-Shard Windows CI Rebalance, Agent-Setup Flake Hardening, and Integration Spec Headroom

## Goal

Eliminate the remaining >5m CI shard tail on Windows and macOS, harden the transient `tests/agent-setup.test.mjs` Windows runner flake observed on PR #353, and restore comfortable byte headroom in `openspec/specs/openspec-integration/spec.md`:

1. **Expand Windows CI to 8 shards & calibrate `win32`/`darwin` weights from Wave 27 live timings (`.github/workflows/ci.yml`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `tests/ci-supply-chain.test.mjs`, `native-test-scheduling` delta):**
   - Wave 27 live `TEST_SHARD_TIMINGS_MS` across PR `#352` (`run 48071126217`) and PR `#353` (`run 48073800005`) showed 4 of 6 Windows shards exceeding 5m (`windows (2/6)` `6m03s–6m23s` with `delivery-operations-supervisor.test.mjs` `259–272s`; `windows (4/6)` `5m13s–5m32s` with `low-touch-delivery.test.mjs` `225–235s` + `operator-workflow.test.mjs` `169–176s`; `windows (6/6)` `5m52s` with `item55-pr-fix-lineage-goal-first.test.mjs` `255s` + `review-incremental.test.mjs` `220s`; `windows (3/6)` `5m47s` with `protected-finish.test.mjs` `283s` + `delivery-runtime.test.mjs` `179s`) and `macos (1/3)` at `5m03s–5m23s`.
   - Expand Windows CI matrix in `.github/workflows/ci.yml` from 6 shards to **8 shards** (`1/8`..`8/8`), recalibrate `win32` and `darwin` weights in `scripts/shard-weights.json` / `scripts/test-shard.mjs` using Wave 27 observed timings, and keep the top 8 Windows hotspots on distinct shards so every Windows shard targets `<4m30s` and every macOS shard targets `<4m30s`.
   - Update `tests/test-shard.test.mjs`, `tests/ci-supply-chain.test.mjs` (if asserting matrix labels/counts), and `native-test-scheduling` delta spec.
2. **Harden `tests/agent-setup.test.mjs` against transient Windows runner flakes (`tests/agent-setup.test.mjs`):**
   - On PR `#353` (`job 147503446708`), `tests/agent-setup.test.mjs` failed twice transiently on the same Windows runner: (a) `EBUSY: resource busy or locked, rmdir '...\\agent-setup-...\\workspace'` inside `removeFixture(root)` teardown, and (b) `Windows shim probe settles the descendant on timeout` exited both attempts in `230ms` total without reaching the 5000ms timeout witness.
   - Add bounded `EBUSY`/`EPERM` retry handling in `removeFixture` (or Windows cleanup helper) and harden the Windows shim timeout test's cold-launch retry/diagnostics so transient Windows runner process-launch delays do not cause spurious CI reruns while preserving strict fail-closed timeout and descendant-termination assertions.
3. **Restore `openspec/specs/openspec-integration/spec.md` headroom (`<= 33,000 B`) and close W27-A Claude R1 low advisories (`openspec-integration` delta spec):**
   - `openspec/specs/openspec-integration/spec.md` currently sits at `33,988 B` (only 12 B below its 34,000 B soft target). Compact verbose prose across `openspec-integration` via a delta spec down to `<= 33,000 B` (`>= 1,000 B` free headroom) while preserving every requirement and fail-closed scenario.
   - Close W27-A Claude R1 Low #1 (`--repo` wording `"when supplied"` + explicit WHEN/THEN scenario for script-checkout default and fail-closed `--repo`) and Low #2 (restore explicit `"combine only passing projections"`).

## Problem Statement

Observed in Wave 27:
- Total Windows test work (~2,600s across 6 shards) pushed 4/6 Windows shards to `5m13s–6m23s`, and `macos (1/3)` hit `5m23s`.
- `tests/agent-setup.test.mjs` caused a preventable Windows shard failure on PR `#353` (`EBUSY` on `rmdir` + 230ms immediate shim probe exit) that passed cleanly on rerun.
- `openspec/specs/openspec-integration/spec.md` has only 12 B left below 34,000 B and two W27-A R1 wording advisories.

## Scope

1. Expand Windows CI from 6 to 8 shards in `.github/workflows/ci.yml` + recalibrate `scripts/shard-weights.json` / `scripts/test-shard.mjs` + tests + `native-test-scheduling` delta.
2. Harden `tests/agent-setup.test.mjs` for Windows `EBUSY` teardown and cold-launch shim probe resilience.
3. Compact `openspec-integration` via delta spec to `<= 33,000 B` post-archive while closing W27-A R1 Low #1 and #2.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 28 brief `pr-watch-snapshot-aggregate-runner-outage-and-delivery-wiki-headroom-01m9b0vr4bbj5xpbftsbgtzfrz`).
- `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and projected `openspec-integration/spec.md <= 33,000 B`.
- `tests/agent-setup.test.mjs` preserves strict fail-closed timeout (`>= 5000ms`) and descendant-termination (`ESRCH`) assertions.

## Non-Goals

- Modifying `skills/delivery-operations/release-train-supervisor`, `tests/pr-watch-snapshot.test.mjs`, `openspec/specs/pr-watch-snapshot`, or `openspec/specs/delivery-wiki`.

## Done Looks Like

- `.github/workflows/ci.yml` runs 8 balanced Windows shards + 3 balanced macOS shards + 1 Ubuntu shard, `tests/agent-setup.test.mjs` handles Windows `EBUSY` cleanup and cold-launch retries cleanly, projected `openspec-integration/spec.md` is `<= 33,000 B` with both W27-A R1 lows resolved, and all gates pass.

---
title: "Change Brief — CI speed: rebalance Windows test shards and calibrate Wave 55-56 suites"
type: brief
project: ai-coding-agent-skills
slug: ci-windows-shard-rebalance-and-tick-calibration
change_id: ci-windows-shard-rebalance-and-tick-calibration-01mb3jrkxzq9677g490kw94mhc
github_issue: "1243"
track: loop-improvement
priority: 12
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, openspec/specs/native-test-scheduling/spec.md, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/workflow-hardening.test.mjs
scope_specs: native-test-scheduling
lane: shipped
status: shipped
stage: review
prs: "1249, 1251"
next_action: "Watch rebased PR #1249 CI checks (624bd3f1 onto b71799db), merge via Refinery, archive, and brief-ship"
worktree_head: 624bd3f1d218528065678cb2a31ffcdc45c1fe5c
updated: 2026-12-30
shipped_date: 2026-12-30
shipped_commit: 26febba17c580f5c3b309e77b2ed295ed42651ff
review_gates_required: none
receipt_sha256: none
summary: "Rebalance Blacksmith Windows and macOS test shards and calibrate Wave 55-56 suites (#1243)"
---

# Change Brief: CI speed: rebalance Windows test shards and calibrate Wave 55-56 suites

> Wave 56 recap critical-path finding (`logs/wave-recaps/ai-coding-agent-skills/wave-56.md`): PR #1241 Windows shard `3/12` ran `16m58s` while shards `11/12` and `12/12` finished in `4m04s`–`4m25s` and Ubuntu finished in `2m59s`, because Wave 55–56 test files (`tests/wave-train-runner-tick.mjs`, `tests/wave-train-runner-derivation.mjs`, `tests/openspec-policy-context.mjs`) lack measured Blacksmith weights in `scripts/shard-weights.json`.

## Goal

Calibrate the unmeasured Wave 55–56 test suites in `scripts/shard-weights.json` (across `win32`, `darwin`, and Blacksmith `win32/12` / `darwin/2` layouts) using observed Wave 56 Blacksmith CI timings so all 12 Windows shards balance evenly and peak CI duration drops from ~17 minutes toward ~7–9 minutes on every Wave 57+ PR.

## Scope

- Add measured `win32` / `darwin` / Blacksmith shard weights for uncalibrated Wave 55–56 test files (including `tests/wave-train-runner-tick.mjs`, `tests/wave-train-runner-derivation.mjs`, `tests/openspec-policy-context.mjs`, and any other uncalibrated test suites) in `scripts/shard-weights.json`.
- Update `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `tests/test-shards.mjs`, and `tests/workflow-hardening.test.mjs` (and `openspec/specs/native-test-scheduling/spec.md` if threshold/replay assertions change) so shard balancing distributes heavy native/tick suites evenly across all 12 Windows shards without breaking six-shard or twelve-shard replay parity ceilings.
- Keep `check:candidate` (`shard_inventory`, `matrix_parity`, `fixture_duration_parity`) passing with zero uncalibrated/stale entries.

## Hard Invariants

- Never drop, skip, or weaken any test file or platform shard coverage to lower CI duration.
- Preserve deterministic partition output for identical repository inputs across Linux, macOS, and Windows.
- Keep `scope_paths` disjoint from `release-train-supervisor` and `wiki-delivery-sync` so this runs in parallel with Wave 57 slots.

## Non-Goals

- Modifying `tests/wave-train-runner-tick.mjs` or `skills/delivery-operations/` (owned by Phase 3 and P0.1 in parallel).

## Done Looks Like

- `scripts/shard-weights.json` calibrates all Wave 55–56 test suites; `npm test`, `tests/test-shard.test.mjs`, and `npm run check:candidate -- --base origin/main --json` pass cleanly, and PR CI Windows shard peak drops cleanly below 10 minutes.

---
title: Change Brief — Rebalance Windows runner test shards and Blacksmith weight calibration
type: brief
project: ai-coding-agent-skills
slug: rebalance-windows-runner-test-shards
change_id: rebalance-windows-runner-test-shards-01mazrtpbr3sdn2zwye87d58z8
github_issue: null
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/delivery-operations-supervisor-runner-boundary.test.mjs, tests/delivery-operations-wave-train.mjs, tests/test-shard.test.mjs
scope_specs: none
lane: later
status: brief
stage: brief
track: loop-improvement
priority: 6
depends_on: watchdog-event-cursor-and-zero-secret-discovery-01maye6m0ns8nzpyqzzxvh9sc7
prs: []
next_action: Ready to promote after Wave-46 watchdog-event-cursor settles test inventory
worktree_head: null
updated: 2026-12-28
---

# Change Brief: Rebalance Windows runner test shards and Blacksmith weight calibration

## Goal

Cut Windows PR CI critical-path wall time in half by splitting or rebalancing `delivery-operations-supervisor-runner-boundary.test.mjs` (`665s` peak on Blacksmith Windows shard `7/12` in Wave-45 PR `1183` run `52399320030`) and recalibrating `scripts/shard-weights.json` (plus macOS `1/2` / `2/2` if skewed) after Wave-46 settles the runner/watchdog test inventory.

## Observed Evidence (Wave-45)

- In Wave-45 PR `1183` (`52399320030`), Windows Blacksmith shard `7/12` (`delivery-operations-supervisor-runner-boundary.test.mjs` plus companions) took `665s` (`11m05s`), shard `1/12` took `527s`, and shard `4/12` took `434s`, whereas shards `2/12`, `3/12`, `5/12`, `6/12`, `8/12`–`12/12` finished in `219s`–`352s`.
- Because `delivery-operations-wave-train.mjs` subtests (`testRunnerPipeline`, `testBeforeClaim`) also spawn real Node/Git fixtures per subtest and hit Windows NTFS `owner.json` latency, calibrating `scripts/shard-weights.json` and isolating heavy runner suites prevents future PRs from stalling on a single ~11-minute Windows tail shard.

## Scope & Acceptance Criteria

1. Measure per-file Windows and macOS test durations against the post-Wave-46 `main` baseline.
2. Split `testRunnerPipeline` or move heavy subtest groups into a separate calibrated runner shard file if needed so no Windows Blacksmith shard exceeds ~`360s` (`~40%` reduction from `665s`), updating `scripts/shard-weights.json`, `scripts/test-shard.mjs`, and `tests/test-shard.test.mjs` ceilings accordingly.
3. Verify `node scripts/check-candidate.mjs --base origin/main --json` (`shard_inventory` and `fixture_duration_parity`) passes with `failures: []`.

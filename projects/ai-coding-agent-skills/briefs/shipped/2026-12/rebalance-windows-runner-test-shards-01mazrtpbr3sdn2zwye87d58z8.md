---
title: Change Brief — Rebalance Windows runner test shards and Blacksmith weight calibration
type: brief
project: ai-coding-agent-skills
slug: rebalance-windows-runner-test-shards
change_id: rebalance-windows-runner-test-shards-01mazrtpbr3sdn2zwye87d58z8
github_issue: 1188
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/delivery-operations-supervisor-runner-boundary.test.mjs, tests/delivery-operations-supervisor-runner-preclaim.test.mjs, tests/delivery-operations-supervisor-lifecycle.test.mjs, tests/delivery-operations-wave-train.mjs, tests/test-shard.test.mjs
scope_specs: none
lane: shipped
status: shipped
stage: shipped
shipped_date: 2026-12-29
track: loop-improvement
priority: 8
depends_on: watchdog-event-cursor-and-zero-secret-discovery-01maye6m0ns8nzpyqzzxvh9sc7
prs: "1191, 1192"
shipped_commit: 1f388d91
review_gates_required: none
receipt_sha256: none
next_action: none
worktree_head: 3db1f6c5
summary: Rebalanced Supervisor fixtures (149 -> 160 titles across existing 12 suites) and win32/12 shards in PR 1191 and archived in PR 1192; cut Blacksmith Windows CI peak from 904s to 492s.
updated: 2026-12-29
---

# Change Brief: Rebalance Windows runner test shards and Blacksmith weight calibration

## Goal

Cut Windows PR CI critical-path wall time in half by splitting or rebalancing `delivery-operations-supervisor-runner-boundary.test.mjs` (`665s` peak on Blacksmith Windows shard `7/12` in Wave-45 PR `1183` run `52399320030`) and recalibrating `scripts/shard-weights.json` (plus macOS `1/2` / `2/2` if skewed) after Wave-46 settles the runner/watchdog test inventory.

## Observed Evidence (Wave-45 & Wave-46)

- In Wave-45 PR `1183` (`52399320030`), Windows Blacksmith shard `7/12` (`delivery-operations-supervisor-runner-boundary.test.mjs` plus companions) took `665s` (`11m05s`), shard `1/12` took `527s`, and shard `4/12` took `434s`, whereas shards `2/12`, `3/12`, `5/12`, `6/12`, `8/12`–`12/12` finished in `219s`–`352s`.
- In Wave-46 PR `1186` (`52442292922`), Windows Blacksmith shard `6/12` (`delivery-operations-supervisor-runner-preclaim.test.mjs`) took `904s` (`15m04s`), shard `9/12` (`delivery-operations-supervisor-lifecycle.test.mjs`) took `563s` (`9m23s`), shard `7/12` took `518s` (`8m38s`), and shard `1/12` took `451s` (`7m31s`), while shards `2/12`, `3/12`, `8/12`, `10/12`, `11/12`, `12/12` finished in `199s`–`255s`.
- Because `delivery-operations-wave-train.mjs` subtests (`testRunnerPipeline`, `testPreclaimRecovery`, `testParallelFailure`, `testBeforeClaim`) spawn real Node/Git fixtures per subtest and hit Windows NTFS `owner.json` / `icacls.exe` latency, calibrating `scripts/shard-weights.json` and splitting/isolating heavy runner suites onto balanced Windows shards prevents future PRs from stalling on 9–15 minute Windows tail shards.

## Scope & Acceptance Criteria

1. Measure per-file Windows and macOS test durations against the post-Wave-46 `main` baseline.
2. Split `testRunnerPipeline` or move heavy subtest groups into a separate calibrated runner shard file if needed so no Windows Blacksmith shard exceeds ~`360s` (`~40%` reduction from `665s`), updating `scripts/shard-weights.json`, `scripts/test-shard.mjs`, and `tests/test-shard.test.mjs` ceilings accordingly.
3. Verify `node scripts/check-candidate.mjs --base origin/main --json` (`shard_inventory` and `fixture_duration_parity`) passes with `failures: []`.

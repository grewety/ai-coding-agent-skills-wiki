---
title: Change Brief — Rebalance Blacksmith Windows shard 1/12 pipeline-policy test load
type: brief
project: ai-coding-agent-skills
slug: rebalance-win-shard-1-pipeline-policy
change_id: rebalance-win-shard-1-pipeline-policy-01mb08tmb0bqpsgga209235vks
github_issue: "1196"
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs, tests/test-shards.mjs, tests/fixture-durations.json, tests/fixture-shards.json, tests/delivery-operations-supervisor-runner.test.mjs, tests/delivery-operations-pipeline-policy.mjs, openspec/specs/native-test-scheduling/spec.md
scope_specs: native-test-scheduling
lane: shipped
status: shipped
stage: finishing
track: loop-improvement
priority: 10
depends_on: none
prs: "1197, 1198"
next_action: "PR #1197 created; watching CI checks and native timings (#1196)"
worktree_head: ed83e78ff800a5362ca07d7d8f324a1ab57a8a57
updated: 2026-12-29
shipped_date: 2026-12-29
shipped_commit: d6308b15
review_gates_required: none
receipt_sha256: none
summary: "Factored 15 pipeline-policy cases into 11 isolated groups (160 -> 171 Supervisor titles) and rebalanced win32/12 shards in PR 1197 (archived in PR 1198); cut Blacksmith Windows CI peak from 786s to 519s (shard 1/12 786s -> 416s)."
---

# Change Brief: Rebalance Blacksmith Windows shard 1/12 pipeline-policy test load

## Goal

Bring Blacksmith `windows-2025` CI peak back down from `786s` (`13m06s`, measured on PR #1194 run `52464123191` shard `1/12`) toward the `~492s–504s` target of the rest of the 12-shard matrix.

## Measured Evidence (PR #1194, Run `52464123191`)

- `blacksmith-4vcpu-windows-2025 (1/12)`: **`786s`** (contains `delivery-operations-supervisor-runner.test.mjs`, which now runs `tests/delivery-operations-pipeline-policy.mjs`, plus `pages-parity.test.mjs`)
- Next-slowest Windows shards: `5/12` `504s`, `4/12` `482s`, `6/12` `460s`, `7/12` `459s`, `9/12` `435s`
- Fastest Windows shards: `2/12` `194s`, `3/12` `272s`, `10/12` `279s`, `11/12` `311s`, `12/12` `319s`

## Scope

1. Update `scripts/shard-weights.json` (and `tests/fixture-durations.json` / `tests/fixture-shards.json` if adding a standalone calibrated suite or moving `delivery-operations-pipeline-policy` / splitting `runner` fixtures across `1/12` vs `2/12`), preserving all 12 `delivery-operations*.test.mjs` invariants, `windowsAnchors`, and historical replay ceilings in `openspec/specs/native-test-scheduling/spec.md` and `tests/test-shard.test.mjs`.
2. Re-measure on Blacksmith Windows CI to confirm critical-path reduction (`786s -> ~500s`).

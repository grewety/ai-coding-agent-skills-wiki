---
title: "Change Brief — Split Supervisor test suite across two outer Windows CI shards"
type: brief
project: ai-coding-agent-skills
slug: split-supervisor-suite-across-windows-shards
change_id: split-supervisor-suite-across-windows-shards-01max9hsfk06yktj204q5dwqxr
github_issue: "1128"
scope_paths: scripts/fixture-duration-parity.mjs, scripts/shard-weights.json, scripts/test-shard.mjs, tests/check-candidate.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-supervisor-runner.test.mjs, tests/delivery-operations-wave-train.mjs, tests/test-shards.mjs, tests/test-shard.test.mjs, tests/workflow-hardening.test.mjs, tests/fixture-durations.json, tests/fixture-shards.json
scope_specs: none
lane: shipped
status: shipped
stage: shipped
track: loop-improvement
priority: 10
depends_on: none
prs: "1129, 1130"
next_action: none
worktree_head: 1e6cbd031e3f2c2a2d6246d5f64698ebdaae2814
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: cc0462e0f3e78afe902e52fcd33ff7ba28c58afb
review_gates_required: none
receipt_sha256: none
summary: Split Supervisor suite across two outer Windows CI shards (3/6 -> 7m52s, 5/6 -> 11m03s, cutting critical path -5m52s / -34.7% from 16m55s with 143/143 registrations and 1914/1914 assertions preserved)
---

# Change Brief: Split Supervisor test suite across two outer Windows CI shards

## Goal

Cut the Windows CI critical path (`Verify skills (blacksmith-4vcpu-windows-2025 (3/6))`) from `16m55s` (`1015s`) down to `<10m` (`~8–9m`) so Windows CI matches peer OS turnaround without skipping or weakening any test.

Live hosted telemetry from PR `#1126` (`run 52211127674`, job `161455138973`):
- Wave 34 (`#1125`) cut Windows shard `3/6` from `21m50s` (`1310s`) to `16m55s` (`1015s`; `delivery-operations-supervisor.test.mjs` = `971.81s`), while peer Windows shards finished in `2m58s–5m10s`, macOS in `3m07s–3m17s`, and Ubuntu in `2m32s`.
- The four internal fixture workers inside `delivery-operations-supervisor.test.mjs` are already mathematically balanced (`682.5s` each across `2,730s` of total Supervisor work), so further intra-file rebalancing cannot break the single-runner 4-vCPU floor.
- Splitting the Supervisor runner workload across two outer `*.test.mjs` files scheduled onto two different Windows shards (for example, keeping non-runner + half of the `runner:` cases in `tests/delivery-operations-supervisor.test.mjs` on shard `3/6` and moving the other half of the `runner:` cases to `tests/delivery-operations-supervisor-runner.test.mjs` on an under-utilized Windows shard such as `1/6` or `6/6`) halves the critical-path Windows wall time from `~17m` to `~8–9m`.

## Scope

1. Split `tests/delivery-operations-supervisor.test.mjs` into two balanced outer test files (`tests/delivery-operations-supervisor.test.mjs` and `tests/delivery-operations-supervisor-runner.test.mjs`), preserving every test, assertion, runner inventory check, and fixture isolation 1-to-1.
2. Update `tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`, `scripts/shard-weights.json` (adding an additive calibration record from PR `#1126` `run 52211127674` and scheduling the new outer test file onto an under-utilized Windows shard while preserving historical calibration run IDs/spans), and `tests/test-shard.test.mjs` so `fixture_duration_parity`, `shard_inventory`, `matrix_parity`, and `tests/test-shard.test.mjs` all pass.

## Hard Invariants

- Never skip tests, relax assertions, or suppress genuine CI/security findings to shorten CI runtime.
- Preserve every scenario and assertion across both outer Supervisor test files (verified by exact title inventory checks).
- Zero edits to `skills/**` or `openspec/specs/**` (no skill version bumps needed).
- Zero new `headroomAlerts` in `node scripts/check-candidate.mjs --base origin/main --json`.

## Non-Goals

- Changing skill runtime behavior or bumping skill/marketplace versions.
- Modifying `openspec/specs/**`.

## Done Looks Like

- Supervisor runner tests execute across two outer `*.test.mjs` files assigned to two distinct Windows CI shards, with all parity and shard tests passing and projected/measured Windows critical path cut from `16m55s` to `<10m`.

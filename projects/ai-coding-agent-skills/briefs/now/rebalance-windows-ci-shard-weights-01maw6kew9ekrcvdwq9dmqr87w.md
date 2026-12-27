---
title: Change Brief — Rebalance Windows CI test shard 4/6 critical path
type: brief
project: ai-coding-agent-skills
slug: rebalance-windows-ci-shard-weights
change_id: rebalance-windows-ci-shard-weights-01maw6kew9ekrcvdwq9dmqr87w
github_issue: "1105"
scope_paths: scripts/test-shard.mjs, scripts/shard-weights.json, tests/test-shards.mjs, tests/test-shard.test.mjs, tests/fixture-shards.json
scope_specs: none
lane: now
status: active
stage: implementing
prs: []
next_action: "Phase 2 Task-Guided execution (#1105)"
worktree_head: 4e1f41274fff51837c18628a7924442ae6b5eeef
updated: 2026-12-27
track: loop-improvement
priority: 8
depends_on: none
---

# Change Brief: Rebalance Windows CI test shard 4/6 critical path

## Goal

Cut ~3–3.5 minutes off the critical path of every code PR by rebalancing Windows CI shard 4/6 (`blacksmith-4vcpu-windows-2025 (4/6)`), which consistently runs **6m35s–6m54s** while shards 1–3 and 5–6 finish in **2m14s–3m32s** (observed across Wave-27 PR `#1095` and Wave-28 PRs `#1099` and `#1101`).

## Scope

1. Inspect per-suite Windows shard 4/6 timings from recent `Verify skills` workflow logs and identify the slow test file(s) concentrated in shard 4/6.
2. Rebalance shard weights / calibration entries in `scripts/test-shard.mjs` (and/or split the single heaviest Windows test file if one file dominates >4m on its own) so all 6 Windows shards converge near ~3–4m wall time.
3. Verify `shard_inventory`, `matrix_parity`, and `check-candidate.mjs` pass cleanly with zero coverage loss.

## Hard Invariants

- Never skip, delete, or weaken any test case or platform shard coverage.
- Keep `shard_inventory` calibrated cleanly across Linux, macOS, and Windows.

## Non-Goals

- Reducing the Windows shard count or disabling Windows CI checks.

## Done Looks Like

- Windows CI shards 1/6 through 6/6 finish within a tight wall-time band (~3–4m), cutting ~3+ minutes off PR critical-path merge latency.

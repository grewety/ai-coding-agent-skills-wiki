---
title: Change Brief — Rebalance macOS/Windows heavy CI shards and split oversized test files
type: brief
project: ai-coding-agent-skills
slug: rebalance-ci-heavy-shards-and-split-fixtures
change_id: rebalance-ci-heavy-shards-and-split-fixtures-01mbarv207v9e662csat0zce79
github_issue: null
track: loop-improvement
priority: 15
depends_on: none
scope_paths: scripts/test-shard.mjs, scripts/shard-weights.json, tests/test-shards.mjs, tests/fixture-durations.json, tests/fixture-shards.json, tests/review-candidate.test.mjs, .github/workflows/ci.yml
scope_specs: native-test-scheduling, ci-supply-chain
lane: later
status: brief
stage: brief
prs: []
next_action: Review shard timings from Wave 67 and promote when ready
worktree_head: null
updated: 2027-01-02
---

# Change Brief: Rebalance macOS/Windows heavy CI shards and split oversized test files

> **Wave 67 Evidence:** Even after `#1321` rebalanced `macos` and `#1322` trimmed fixture runtime, PR #1325 failed `verify` once (`macos (2/2)` `304s > 300s`) before passing (`275s`), PR #1327 reached `292s` on `macos (2/2)` (`8s` below the `300s` limit), PR #1323 reached `290s` on `windows (4/12)`, and `windows (2/12)` (`wave-train-runner-tick.test.mjs` `205s` span) and `windows (11/12)` (`259–264s`) run near the `300s` shared-runner jitter cliff.

## Goal

Keep every macOS and Windows `Verify skills` shard comfortably under `250s` despite `+35–50s` shared-runner variance: split heavyweight suites (`tests/review-candidate.test.mjs` / multi-suite files) or add calibrated shard parallelism in `.github/workflows/ci.yml` + `scripts/test-shard.mjs` + `scripts/shard-weights.json`, and warn in local `check:candidate` when projected shard headroom drops below `30s`.

## Scope

- `scripts/test-shard.mjs`, `scripts/shard-weights.json`, `tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`, `.github/workflows/ci.yml`, and heavyweight test splits as needed.

## Hard Invariants

- Retain every existing test assertion (`2,679+` tests) without relaxing timeouts into silent skips or lowering assertion coverage.

## Non-Goals

- Raising the CI `verify` limit past `300s` or bypassing native macOS/Windows verification.

## Done Looks Like

- Re-calibrated macOS and Windows shards pass consistently around `<= 240s` per shard with `>= 50s` jitter headroom below the `300s` cap.

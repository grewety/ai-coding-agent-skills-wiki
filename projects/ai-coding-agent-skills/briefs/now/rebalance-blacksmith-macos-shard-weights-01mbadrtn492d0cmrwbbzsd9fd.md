---
title: Change Brief — Rebalance Blacksmith macOS test shard weights under 300s
type: brief
project: ai-coding-agent-skills
slug: rebalance-blacksmith-macos-shard-weights
change_id: rebalance-blacksmith-macos-shard-weights-01mbadrtn492d0cmrwbbzsd9fd
github_issue: 1321
track: loop-improvement
priority: 11
depends_on: none
scope_paths: scripts/shard-weights.json, scripts/test-shard.mjs, tests/test-shard.test.mjs, openspec/specs/native-test-scheduling/spec.md
scope_specs: native-test-scheduling
lane: now
status: brief
stage: pr-open
prs: [1323]
next_action: "Watch PR #1323 CI checks and merge once green"
worktree_head: e38d84b093d9283c4bdffa627778d85dcec8e355
updated: 2027-01-02
---

# Change Brief: Rebalance Blacksmith macOS test shard weights under 300s

> **Wave 66 CI Evidence:** PR `#1319` (`Verify skills` run `53251720752`) passed all 15 OS test shards on first run, yet `verify` failed (`321.0s > 300s` cap) because `blacksmithMacos.weightsMs` in `scripts/shard-weights.json` recorded `review-incremental.test.mjs` at `36,100 ms` (actual `145,339 ms`) and `review-candidate.test.mjs` below `10,800 ms` (actual `131,264 ms`), scheduling both on `macos-latest (1/2)` (`308.9s` test span) while `macos-latest (2/2)` finished in `188.0s` (`199.0s` job wall).

## Goal

Update `scripts/shard-weights.json` (`calibration.blacksmithMacos`) and macOS shard balancing in `scripts/test-shard.mjs` so both Blacksmith macOS shards stay balanced with `> 40s` headroom below the `300s` `CI_BLACKSMITH_JOB_MAX_SECONDS` limit (putting `review-incremental.test.mjs` and `review-candidate.test.mjs` on opposite shards), and add a deterministic unit guard in `tests/test-shard.test.mjs` asserting the measured macOS peak shard span stays within bounds.

## Scope

- `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `openspec/specs/native-test-scheduling/spec.md` (plus hosted macOS CI timing calibration from run `53251720752`).

## Hard Invariants

- Preserve exact `npm run test:shard` CLI contract, deterministic test-file coverage (every discovered test runs on exactly one shard), and existing Windows 12-shard ceilings.

## Non-Goals

- Changing `.github/workflows/verify-skills.yml` runner counts or relaxing `CI_BLACKSMITH_JOB_MAX_SECONDS: 300`.

## Done Looks Like

- `blacksmith-6vcpu-macos-latest (1/2)` and `(2/2)` each complete test execution within ~`20s` of each other (`<= 260s` job wall under normal runner load), and `node --test tests/test-shard.test.mjs` passes across Linux, macOS, and Windows.

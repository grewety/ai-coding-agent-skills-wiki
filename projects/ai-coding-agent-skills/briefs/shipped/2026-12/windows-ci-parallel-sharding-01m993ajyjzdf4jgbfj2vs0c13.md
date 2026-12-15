---
title: Change Brief — Shard and Accelerate Windows CI Verification
type: brief
project: ai-coding-agent-skills
slug: windows-ci-parallel-sharding
change_id: windows-ci-parallel-sharding-01m993ajyjzdf4jgbfj2vs0c13
github_issue: 277
prs: "280, 281, 282, 283"
lane: shipped
status: shipped
stage: archive-pending
worktree_head: d79e84073d9bc3a45bb283ef2b054541d024d490
next_action: "PR #281 merged at d79e8407; pending Wave 14 combined archive PR"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: .github/workflows/ci.yml, scripts/test-shard.mjs, package.json
scope_specs: native-test-scheduling
updated: 2026-12-07
shipped_date: 2026-12-07
shipped_commit: 29c0fbdd12917bb0a5a9869d55d1534d348e855b
receipt_sha256: none
summary: Shard and Accelerate Windows CI Verification
---

# Change Brief: Shard and Accelerate Windows CI Verification

## Goal

Cut `Verify skills (windows-latest)` wall-clock time on GitHub Actions from ~25 minutes down to **<= 10 minutes** without dropping a single test or weakening cross-OS coverage, eliminating the single largest critical-path bottleneck in every wave.

## Problem Statement

Observed across Waves 10–13 (e.g., PR #275 run `47903823359`):
- `Verify skills (ubuntu-latest)`: **3m 04s**
- `Verify skills (macos-latest)`: **13m 00s**
- `Verify skills (windows-latest)`: **25m 32s**

Because `verify` waits for all 3 OS jobs before a PR becomes `CLEAN`, Windows CI alone adds ~15–22 minutes of dead wait time to every implementation PR.

## Scope

1. Profile per-file test durations on `windows-latest` and add a deterministic shard runner (`scripts/test-shard.mjs`, wired via `package.json`) that balances test files across `N` shards (`1..N`, default `3` on `windows-latest`, `2` on `macos-latest` if helpful) using duration-weighted deterministic partitioning so no test file is ever skipped or duplicated.
2. Update `.github/workflows/ci.yml` so `windows-latest` runs balanced parallel shards feeding into the existing `verify` aggregator job (preserving the fast-path `openspec/` / docs-only bypass and keeping `ubuntu-latest` single-job fast).
3. Add a unit test verifying shard completeness (`union(shards) === allTestFiles`, `pairwiseDisjoint`, deterministic ordering, non-empty shards).

## Hard Invariants

- Every test file executed by `npm test` today MUST execute in exactly one shard on every full CI run (zero dropped tests).
- Required check name `verify` stays unchanged so branch protection and `PROJECT.md` rules keep working without admin changes.
- Keep `openspec/`-only fast-path CI (`< 60s`) untouched.
- All GitHub Actions pins remain full 40-char commit SHAs on Node.js 24 releases.

## Non-Goals

- Disabling or skipping tests on Windows.
- Changing test semantics or weakening assertions.

## Done Looks Like

- `Verify skills (windows-latest)` runs balanced parallel shards completing in `<= 10–12 minutes` wall-clock on PR CI.
- Deterministic shard-partition unit tests pass locally and across all 3 OSes.
- `openspec validate --all --strict`, `validate:openspec --require-issue`, `npm run build`, and `verify` + Aikido pass cleanly.

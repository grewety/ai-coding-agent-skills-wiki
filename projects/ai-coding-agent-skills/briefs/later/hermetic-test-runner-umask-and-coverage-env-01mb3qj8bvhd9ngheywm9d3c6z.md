---
title: "Change Brief — Enforce hermetic umask and NODE_V8_COVERAGE child-env isolation in test suites"
type: brief
project: ai-coding-agent-skills
slug: hermetic-test-runner-umask-and-coverage-env
change_id: hermetic-test-runner-umask-and-coverage-env-01mb3qj8bvhd9ngheywm9d3c6z
github_issue: null
scope_paths: tests/test-shards.mjs, tests/openspec-metadata.test.mjs, tests/test-shard.test.mjs, scripts/test-shard.mjs
scope_specs: native-test-scheduling
lane: later
status: brief
stage: brief
priority: 14
depends_on: ci-windows-shard-rebalance-and-tick-calibration-01mb3jrkxzq9677g490kw94mhc
prs: []
next_action: "Groom and promote after 1243 merges"
worktree_head: null
updated: 2026-12-30
---

# Change Brief — Enforce hermetic umask and NODE_V8_COVERAGE child-env isolation in test suites

> Eliminated during Wave 57: stops Drivers from losing 10–25 min hitting inherited WSL `umask 002` failures and `NODE_V8_COVERAGE` child-env leakage on `--experimental-test-coverage`.

## Goal

1. Make temporary-checkout ownership tests / shared test runner (`tests/test-shards.mjs`) normalize/guard inherited group-writable umask (`002` under default Ubuntu/WSL2 shells) cleanly so temporary fixtures always have deterministic private modes without weakening owner/group security assertions in production code.
2. Isolate `NODE_V8_COVERAGE` cleanly when spawning isolated child subprocess tests under `node --test --experimental-test-coverage` so matched baseline/candidate V8 coverage gates pass cleanly without custom `/tmp` preload workarounds.

## Scope

- `tests/test-shards.mjs` (runner setup / child env helpers), strict child-env test helpers in `tests/`, and `openspec/specs/native-test-scheduling/spec.md` if behavior contracts apply.

## Hard Invariants

- Production private-directory / checkout ownership checks MUST stay fail-closed and completely unchanged (`record-io.mjs`, `wiki-runtime.mjs`, `agent-configuration.mjs`).
- Zero weakened test assertions; strict isolated-env tests still verify no unexpected user/ambient env variables leak.

## Non-Goals

- Weakening POSIX permissions or ACL security guards on real records/worktrees.

## Done Looks Like

- `npm test` and `npm test -- --experimental-test-coverage --test-reporter=lcov` pass with zero failures under a default WSL2 `umask 002` shell without manual `umask 022` or `/tmp` preload flags.

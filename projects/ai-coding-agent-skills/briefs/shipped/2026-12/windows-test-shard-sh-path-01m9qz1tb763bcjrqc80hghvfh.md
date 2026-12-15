---
title: Change Brief — Ensure Windows sh.exe PATH Resolution in Direct node --test Fixture Helpers
type: brief
project: ai-coding-agent-skills
slug: windows-test-shard-sh-path
change_id: windows-test-shard-sh-path-01m9qz1tb763bcjrqc80hghvfh
github_issue: 931
lane: shipped
status: shipped
stage: merged
prs: "934, 937"
next_action: "Merged PR #934 at b53eec0b; awaiting batched archive PR after #932/#933 merge"
worktree_head: b53eec0b0da67d2b9071870a8bc79372bd9c6e7f
gate: full-delivery
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/test-shard.mjs, tests/test-shards.mjs, tests/delivery-operations-fixture.mjs, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: e217fd50ff6851651730e23d525dfca9991cffcf
receipt_sha256: none
summary: "Shared Windows Git sh.exe PATH fallback helper across scripts/test-shard.mjs and tests/test-shards.mjs spawnFixtureSync while preserving custom env isolation and nonstandard layout skip guard (#931, PR #934, Archive #937)."
---

# Change Brief: Ensure Windows sh.exe PATH Resolution in Direct node --test Fixture Helpers

Supersedes raw Wave 132 friction stub `` `wave-cli-error-01m9pb6000h6edqyhyjrggvw14` `` recorded in `logs/wave-recaps/ai-coding-agent-skills/wave-2026-12-13-w132.json` (`cli_error`).

## Goal

1. Eliminate `spawnSync sh ENOENT` failures when running `node --test` directly on Windows (outside `scripts/test-shard.mjs`), where PR `#844` (`377bf355`) wrapped `testChildEnvironment()` only around `scripts/test-shard.mjs:508-521` and left `spawnFixtureSync` in `tests/test-shards.mjs:172-195` (used by `tests/delivery-operations-fixture.mjs` and `npm test`) without Git-for-Windows `bin`/`usr\bin` `PATH` fallback.
2. Share one helper for Windows `sh.exe` / Git-for-Windows `PATH` fallback (only appending missing standard Git `bin`/`usr\bin` directories when `sh` is not already resolvable on `PATH`) across both `scripts/test-shard.mjs` and `tests/test-shards.mjs`, while preserving `tests/test-shard.test.mjs` shard-hint invariants (`tests/test-shard.test.mjs:1014`).

## Scope

1. Extract or share the Windows Git-for-Windows `PATH` enrichment helper between `scripts/test-shard.mjs` (`testChildEnvironment()`) and `tests/test-shards.mjs` (`spawnFixtureSync`), with explicit tests verifying behavior when `PATH` omits `sh.exe` on Windows as well as preserving negative tests that intentionally override `PATH` to simulate missing tools.
2. Verify direct `node --test tests/delivery-operations*.test.mjs`, `node --test tests/test-shard.test.mjs`, `npm test`, and `node scripts/test-shard.mjs` all pass cleanly on Windows without regressions on Linux/macOS.

## Hard Invariants

- Do not mask real missing-executable errors when a test explicitly strips or overrides `PATH` via custom `env` to test failure behavior.
- Never hardcode machine-local usernames or absolute user paths in tracked repo files.
- Keep `tests/test-shard.test.mjs` shard assignment / hint ordering intact.

## Non-Goals

- Do not alter runtime skill behavior or `docs/` / `docs-lab/` files (remains file-disjoint with `docs-lab-promotion-and-docs-dedup-01m9qyqvmrjxctnqabm0t1z3vp`).

## Done Looks Like

- Direct `node --test` invocations of delivery-operations and fixture suites pass on Windows with zero `spawnSync sh ENOENT` failures alongside `npm test` and full CI across Linux, macOS, and Windows.

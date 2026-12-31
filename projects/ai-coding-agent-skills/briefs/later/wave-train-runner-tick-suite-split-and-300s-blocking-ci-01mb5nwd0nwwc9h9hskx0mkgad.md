---
title: "Change Brief — Split wave-train-runner-tick.test.mjs below 270s on Windows 9/12 and enforce blocking 300s CI wall ceiling"
type: brief
project: ai-coding-agent-skills
slug: wave-train-runner-tick-suite-split-and-300s-blocking-ci
change_id: wave-train-runner-tick-suite-split-and-300s-blocking-ci-01mb5nwd0nwwc9h9hskx0mkgad
github_issue: null
track: loop-improvement
priority: 8
depends_on: none
scope_paths: tests/wave-train-runner-tick.test.mjs, tests/wave-train-runner-tick-custody.test.mjs, tests/wave-train-runner-tick-closeout.test.mjs, scripts/shard-weights.json, scripts/check-candidate.mjs, scripts/limits.json, .github/workflows/ci.yml, .github/AGENTS.md, tests/test-shard.test.mjs, tests/ci-supply-chain.test.mjs, tests/check-candidate.test.mjs, openspec/specs/ci-supply-chain/spec.md, openspec/specs/native-test-scheduling/spec.md
scope_specs: ci-supply-chain, native-test-scheduling
lane: later
status: brief
stage: brief
prs: []
next_action: Dual-model brief review before promotion to next/
worktree_head: null
updated: 2026-12-31
---

# Change Brief: Split `tests/wave-train-runner-tick.test.mjs` Below `270s` on Windows `9/12` & Enforce Blocking `300s` CI Ceiling

> **Measured Triggers (Waves 59–60):** After `#1261` balanced 14 of 15 Blacksmith shards into `1m41s–4m16s`, `Verify skills (blacksmith-4vcpu-windows-2025 (9/12))` (`tests/wave-train-runner-tick.test.mjs`, `1,853` lines) still took **`10m44s` (`644s`)** on `PR #1272`, **`9m31s` (`571s`)** on `main 52932976135`, and **`10m40s` (`640s`)** on `PR #1273`, dominating total PR/CI latency and keeping `.github/workflows/ci.yml`'s `300s` Blacksmith duration guardrail advisory instead of blocking.

## Goal

1. Split `tests/wave-train-runner-tick.test.mjs` cleanly into balanced, independent `tests/wave-train-runner-tick*.test.mjs` suites and rebalance `scripts/shard-weights.json` (plus `tests/test-shard.test.mjs` keeping historical replay digests intact) so every Blacksmith shard on Linux, macOS, and Windows completes cleanly under `<= 270s` (`<= 300s` ceiling).
2. Flip `.github/workflows/ci.yml` `verify` observed Blacksmith `<= ciBlacksmithJobMaxSeconds` (`300s`) check from advisory warning to blocking failure (while keeping retryable Windows transient tolerance bounded and preserving all `filter=all` / `job.id` dedupe / `BLACKSMITH_MATRIX` / `verify-fast` invariants), and update `tests/ci-supply-chain.test.mjs`, `scripts/check-candidate.mjs` / `tests/check-candidate.test.mjs`, and specs.

## Scope

- Split `tests/wave-train-runner-tick.test.mjs` along clean domain boundaries (no test deletions, no weakened assertions, preserving positive `maxRetries` on every recursive `rmSync`) into standalone `tests/wave-train-runner-tick*.test.mjs` suites (`<= 240s` per shard on Windows).
- Update `scripts/shard-weights.json` (calibrated from live Windows/macOS/Linux `TEST_SHARD_TIMINGS_MS` measurements) and `tests/test-shard.test.mjs` (preserving historical `52749950330` / `52834254255` replay digests separately from the new inventory).
- Flip `.github/workflows/ci.yml` `verify` `> ciBlacksmithJobMaxSeconds` check to blocking, update `.github/AGENTS.md` fast/shard notes, `tests/ci-supply-chain.test.mjs`, `scripts/check-candidate.mjs` / `tests/check-candidate.test.mjs`, and `openspec/specs/{ci-supply-chain,native-test-scheduling}/spec.md` (keeping both specs `< 38,250` bytes).

## Hard Invariants

- Zero dropped test cases or weakened assertions from `tests/wave-train-runner-tick.test.mjs`, and preserve positive `maxRetries` on every recursive `rmSync`.
- Never falsify historical CI replay digests in `tests/test-shard.test.mjs`.
- Keep `verify` `permissions: { actions: read }` only, zero `${{ }}` in `run:`, both specs `< 38,250` bytes, and prove `<= 270s` across all 15 Blacksmith shards on live PR CI before merge.

## Non-Goals

- Changing `release-train-supervisor` runtime code (`skills/delivery-operations/**`) or adding new Blacksmith runner seats.

## Done Looks Like

- All 15 Blacksmith PR CI shards finish cleanly in `<= 270s` (cutting full PR CI from `~11m` to `~4.5m`), `verify` enforces the `<= 300s` Blacksmith ceiling as a blocking check, and full 3-OS CI passes cleanly.

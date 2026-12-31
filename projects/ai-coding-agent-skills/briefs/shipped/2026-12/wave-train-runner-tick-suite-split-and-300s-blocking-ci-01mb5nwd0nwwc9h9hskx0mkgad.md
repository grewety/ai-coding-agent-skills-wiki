---
title: "Change Brief — Split wave-train-runner-tick.test.mjs below 270s on Windows 9/12 and enforce blocking 300s CI wall ceiling"
type: brief
project: ai-coding-agent-skills
slug: wave-train-runner-tick-suite-split-and-300s-blocking-ci
change_id: wave-train-runner-tick-suite-split-and-300s-blocking-ci-01mb5nwd0nwwc9h9hskx0mkgad
github_issue: "1276"
track: loop-improvement
priority: 8
depends_on: none
scope_paths: tests/wave-train-runner-tick.test.mjs, tests/wave-train-runner-tick-custody.test.mjs, tests/wave-train-runner-tick-guards.test.mjs, tests/wave-train-runner-tick-closeout.test.mjs, tests/wave-train-runner-tick-settlement.test.mjs, tests/wave-train-runner-tick-recovery.test.mjs, tests/wave-train-runner-tick-helpers.mjs, scripts/test-shard.mjs, scripts/shard-weights.json, scripts/check-candidate.mjs, scripts/limits.json, scripts/AGENTS.md, .github/workflows/ci.yml, .github/AGENTS.md, AGENTS.md, tests/test-shards.mjs, tests/test-shard.test.mjs, tests/native-test-scheduling.test.mjs, tests/workflow-hardening.test.mjs, tests/ci-supply-chain.test.mjs, tests/check-candidate.test.mjs, openspec/specs/ci-supply-chain/spec.md, openspec/specs/native-test-scheduling/spec.md
scope_specs: ci-supply-chain, native-test-scheduling
lane: shipped
status: shipped
stage: pr-open
prs: "1279, 1282"
next_action: "Watch PR #1279 CI (rebalance2 b3d8693b) and verify <= 270s across 15 Blacksmith shards (#1276)"
worktree_head: b3d8693b1d9398c79b2310befa042f3653e94fc4
updated: 2026-12-31
brief_review_status: approved
brief_review_by: codex-gpt-6.3-astra
brief_review_at: 2026-12-31
brief_review_sha256: ec8419a8650a58cd814a3bceee5104ab6d00bf6558b791b5a3e521f88b9e6dd1
brief_review_family: gpt
brief_review_2_status: approved
brief_review_2_by: agy-gemini-4-neon-high
brief_review_2_at: 2026-12-31
brief_review_2_sha256: ec8419a8650a58cd814a3bceee5104ab6d00bf6558b791b5a3e521f88b9e6dd1
brief_review_2_family: gemini
shipped_date: 2026-12-31
shipped_commit: 17d51b2dd3f4f9ef79cbfa0ca1521e445bf39eb0
review_gates_required: none
receipt_sha256: none
summary: "Split wave-train-runner-tick suite and enforced blocking 300s Blacksmith CI ceiling (#1276, PR #1279)"
---

# Change Brief: Split `tests/wave-train-runner-tick.test.mjs` Below `270s` on Windows `9/12` & Enforce Blocking `300s` CI Ceiling

> **Measured Triggers (Waves 59–60):** After `#1261` balanced 14 of 15 Blacksmith shards into `1m41s–4m16s`, `Verify skills (blacksmith-4vcpu-windows-2025 (9/12))` (`tests/wave-train-runner-tick.test.mjs`, `1,853` lines) still took **`10m44s` (`644s`)** on `PR #1272`, **`9m31s` (`571s`)** on `main 52932976135`, and **`10m40s` (`640s`)** on `PR #1273`, dominating total PR/CI latency and keeping `.github/workflows/ci.yml`'s `300s` Blacksmith duration guardrail advisory instead of blocking.

## Goal

1. Split `tests/wave-train-runner-tick.test.mjs` cleanly into balanced, standalone `tests/wave-train-runner-tick*.test.mjs` suites (sharing fixtures via non-test `tests/wave-train-runner-tick-helpers.mjs`) and update `scripts/test-shard.mjs`, `tests/test-shards.mjs`, `scripts/shard-weights.json`, `tests/test-shard.test.mjs`, and `tests/native-test-scheduling.test.mjs` so every Blacksmith shard on Linux, macOS, and Windows completes cleanly under `<= 270s` (`<= 300s` hard ceiling) while preserving immutable historical `52749950330`/`52834254255` replay digests.
2. Flip `.github/workflows/ci.yml` `verify` observed Blacksmith `<= ciBlacksmithJobMaxSeconds` (`300s`) check from advisory warning to blocking failure (retaining existing highest-`run_attempt` selection on rerun and `5 × 3s` `completed_at` polling with zero `> 300s` grace exemptions), update `verify-fast` (`17 -> 19` focused offline suites, adding both split tick suites unconditionally), and synchronize `scripts/check-candidate.mjs` (selecting the refreshed active calibration without altering historical evidence, keeping advisory `200,000`/`240,000 ms` replay thresholds clearly distinct from the `270s` PR acceptance / `300s` blocking CI ceiling), `tests/workflow-hardening.test.mjs`, `tests/ci-supply-chain.test.mjs`, `tests/check-candidate.test.mjs`, `.github/AGENTS.md`, `scripts/AGENTS.md`, `AGENTS.md`, and specs.

## Scope

- Split `tests/wave-train-runner-tick.test.mjs` along clean domain boundaries (preserving every test, assertion, isolated child-process execution, bounded concurrency, and positive `maxRetries` on every recursive `rmSync`) into `tests/wave-train-runner-tick.test.mjs`, `tests/wave-train-runner-tick-custody.test.mjs`, and `tests/wave-train-runner-tick-closeout.test.mjs` (plus optional `tests/wave-train-runner-tick-helpers.mjs`).
- Update `scripts/test-shard.mjs` (separating all three tick suites onto distinct Windows shards without altering historical replay), `tests/test-shards.mjs` (marking all three Linux standalone), `scripts/shard-weights.json` (calibrated from post-split live Windows/macOS/Linux `TEST_SHARD_TIMINGS_MS` readings), `tests/test-shard.test.mjs`, and `tests/native-test-scheduling.test.mjs`.
- Update `.github/workflows/ci.yml` (`verify` blocking on `> ciBlacksmithJobMaxSeconds`, `verify-fast` `17 -> 19` suites), `scripts/check-candidate.mjs` / `scripts/limits.json` / `tests/check-candidate.test.mjs`, `tests/workflow-hardening.test.mjs`, `tests/ci-supply-chain.test.mjs`, `.github/AGENTS.md`, `scripts/AGENTS.md`, `AGENTS.md`, and `openspec/specs/{ci-supply-chain,native-test-scheduling}/spec.md` (performing lossless consolidation of superseded historical prose in `native-test-scheduling/spec.md`, currently `38,177 B`, so both specs stay `< 38,250 B` without dropping invariants).
- Note sequencing/rebase discipline: if Supervisor/test-suite changes land concurrently or earlier, rebase and recalibrate from live PR `TEST_SHARD_TIMINGS_MS` on the combined head before finalizing blocking `300s` acceptance.

## Hard Invariants

- Zero dropped test cases or weakened assertions from `tests/wave-train-runner-tick.test.mjs`, zero fast-path coverage regression (`verify-fast` includes all 3 tick suites, `19` total), and positive `maxRetries` preserved on every recursive `rmSync`.
- Never falsify historical `52749950330` or `52834254255` CI replay digests in `tests/test-shard.test.mjs`.
- Keep `verify` `permissions: { actions: read }` only, zero `${{ }}` in `run:`, both specs `< 38,250` bytes via lossless consolidation, and prove `<= 270s` across all 15 Blacksmith shards on live PR CI before merge (falling back to further splitting if any shard exceeds `270s`).

## Non-Goals

- Changing `release-train-supervisor` runtime code (`skills/delivery-operations/**`) or adding new Blacksmith runner seats.

## Done Looks Like

- All 15 Blacksmith PR CI shards finish cleanly in `<= 270s` (cutting full PR CI from `~11m` to `~4.5m`), `verify` enforces the `<= 300s` Blacksmith ceiling as a blocking check, `verify-fast` runs all `19` suites, and full 3-OS CI passes cleanly.

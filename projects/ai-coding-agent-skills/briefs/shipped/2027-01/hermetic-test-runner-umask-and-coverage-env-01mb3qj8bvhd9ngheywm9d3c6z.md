---
title: "Change Brief — Enforce hermetic umask and NODE_V8_COVERAGE child-env isolation in test suites"
type: brief
project: ai-coding-agent-skills
slug: hermetic-test-runner-umask-and-coverage-env
change_id: hermetic-test-runner-umask-and-coverage-env-01mb3qj8bvhd9ngheywm9d3c6z
github_issue: 1289
scope_paths: tests/test-shards.mjs, tests/test-shard.test.mjs, tests/openspec-cli-compatibility.mjs, tests/openspec-metadata.test.mjs, tests/git-environment.test.mjs, tests/wave-train-runner-tick-helpers.mjs, tests/native-test-scheduling.test.mjs, tests/delivery-operations-supervisor.test.mjs, openspec/specs/test-runner-isolation, scripts/check-candidate.mjs, tests/check-candidate.test.mjs, CONTRIBUTING.md
scope_specs: test-runner-isolation
lane: shipped
status: shipped
stage: pr-open
priority: 14
depends_on: none
prs: "1313, 1314"
next_action: "PR #1313 opened (d5a0e79e); watching CI checks (verify, Aikido)."
worktree_head: d5a0e79e5b6f5efda730ed39e15f54bacea87ad5
updated: 2027-01-02
brief_review_status: approved
brief_review_by: codex-gpt-6.3-astra
brief_review_at: 2026-12-31
brief_review_sha256: 9a3c8632f23c16760cb02ea616ce2f9a2cc638d2befe0b807a1a15247289bad7
brief_review_family: gpt
brief_review_2_status: approved
brief_review_2_by: agy-gemini-4-neon-high
brief_review_2_at: 2026-12-31
brief_review_2_sha256: 9a3c8632f23c16760cb02ea616ce2f9a2cc638d2befe0b807a1a15247289bad7
brief_review_2_family: gemini
shipped_date: 2027-01-02
shipped_commit: e5f3bdfff79e3beec9532713fc3406c1ac4f0775
review_gates_required: none
receipt_sha256: none
summary: Normalized permissive POSIX umask in test-shards and isolated child NODE_V8_COVERAGE while enforcing strict candidate delta-matching for new capability promotions.
---

# Change Brief — Enforce hermetic umask and NODE_V8_COVERAGE child-env isolation in test suites

> Observed during Waves 57–58: stops Drivers from losing 10–25 min hitting inherited WSL `umask 002` failures (`runNativeFixtures()` creating `0775` dirs) and `NODE_V8_COVERAGE` child-env leakage on `--experimental-test-coverage`.

## Goal

1. Normalize permissive POSIX `umask` (e.g., to `0o022` when inherited mask allows group/other write, never relaxing stricter inherited masks like `0o077`) in `tests/test-shards.mjs` (both parallel `testFiles()` and `runNativeFixtures()`), and create `runNativeFixtures()` directories/files with explicit `0o700` / `0o600` modes so temporary fixtures always have deterministic private modes while preserving intentional permission-negative test cases.
2. Preserve `NODE_V8_COVERAGE` collection in top-level test workers (`testFiles()` / `isolatedRunnerEnvironment()` / `runNativeFixtures()`) so `--experimental-test-coverage --test-reporter=lcov` produces non-empty valid LCOV and comparable baseline/candidate aggregate V8 coverage, while stripping `NODE_V8_COVERAGE` cleanly inside nested child-Node spawners and strict child-env test assertions (`tests/test-shards.mjs`, `tests/test-shard.test.mjs`, `tests/openspec-cli-compatibility.mjs`, `tests/openspec-metadata.test.mjs`, `tests/git-environment.test.mjs`, `tests/wave-train-runner-tick-helpers.mjs`, `tests/delivery-operations-supervisor.test.mjs`) and ensuring effective child-env isolation covers direct Node spawns (such as `tests/delivery-operations-supervisor-evaluation.test.mjs:206`, `runner-boundary.test.mjs:508,608`, `runner-recovery.test.mjs:692,808`) without mutating the 171 registered fixtures.

## Scope

- `tests/test-shards.mjs`, `tests/test-shard.test.mjs`, `tests/openspec-cli-compatibility.mjs`, `tests/openspec-metadata.test.mjs`, `tests/git-environment.test.mjs`, `tests/wave-train-runner-tick-helpers.mjs`, `tests/native-test-scheduling.test.mjs`, `tests/delivery-operations-supervisor.test.mjs`, and new ADDED-Requirements capability `openspec/specs/test-runner-isolation/spec.md` (promoted before publication per G1; `scope_specs` stays `none` pre-ship to pass `wave-plan --readiness-lint` and updates to `test-runner-isolation` at `brief-ship` for `wave-recap` drift audit).
- H1 covers `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs` and `CONTRIBUTING.md`. Allow a new capability only when one unambiguous active delta yields the exact current spec, including its identity, purpose and all requirements. Keep rejecting edits to existing capabilities, partial or mismatched promotions and unsafe inputs.

## Hard Invariants

- Production private-directory / checkout ownership checks MUST stay fail-closed and completely unchanged (`record-io.mjs` x2 copies, `wiki-runtime.mjs`, `agent-configuration.mjs` x2 copies).
- Preserve all 171 tests in `tests/delivery-operations-supervisor*.test.mjs` and zero weakened strict child-env equality assertions; top-level workers keep coverage collection intact while nested subprocesses isolate `NODE_V8_COVERAGE`.

## Non-Goals

- Weakening POSIX permissions or ACL security guards on real records/worktrees, modifying `scripts/test-shard.mjs` (at `927` lines) or `openspec/specs/native-test-scheduling/spec.md` (at `38,199 B`), or bypassing `tests/test-shards.mjs` for arbitrary ad-hoc single-file `node --test <file>` invocations.

## Done Looks Like

- `npm test` and `npm test -- --experimental-test-coverage --test-reporter=lcov` (producing non-empty valid LCOV and comparable aggregate V8 coverage) pass under both `umask 002` and `umask 022` without manual `umask 022` or `/tmp` preload flags.

---
title: Change Brief — Speed Up macOS and Windows CI — Native Test Runner Concurrency
type: brief
project: ai-coding-agent-skills
slug: native-test-runner-concurrency
change_id: native-test-runner-concurrency-01m9533wfzbg818cq6wemhw5v7
github_issue: 227
prs: "231"
lane: now
status: in-progress
stage: finishing
worktree_head: 7e4c420
next_action: Obtain the independent exact-candidate review of 7e4c420, then hand the merge of pull request #231 to the operator's finish touch
scope_paths: tests/test-shards.mjs, tests/native-test-scheduling.test.mjs, .github/AGENTS.md, openspec/specs/native-test-scheduling/spec.md
scope_specs: native-test-scheduling
updated: 2026-12-06
---

# Change Brief: Speed Up macOS and Windows CI — Native Test Runner Concurrency

OpenSpec change `native-test-runner-concurrency-01m94yp3g6kc3q2mdc2ytbz775`, branch
`change/native-test-runner-concurrency-01m94yp3g6kc3q2mdc2ytbz775`, head `7e4c420`,
pull request #231. This wiki `change_id` is wiki-minted and deliberately
different; never mint a second OpenSpec identity for this work.

## Goal

Make native macOS and Windows fixture scheduling an explicit, tested and
overridable policy, and retain the measured evidence that a higher default
concurrency is not creditable on the hosted runners.

## Scope

- `tests/test-shards.mjs` — exported pure `nativeFixtureConcurrency({ sharded, serial, parallelism, platform, override })`; default bound is the smaller of the platform process limit (four on macOS and other platforms, eight on Windows) and the available parallelism; `--serial` stays at one process; unsharded native runs stay at `min(4, parallelism)`; `AI_SKILLS_TEST_CONCURRENCY` is bounded to 1–32 and never overrides `--serial`.
- `tests/native-test-scheduling.test.mjs` — new focused unit suite.
- `.github/AGENTS.md` — runner-contract sentence for the bound, the override and the evidence requirement.
- `openspec/specs/native-test-scheduling/spec.md` — new capability, promoted on finish.

## Hard Invariants

- Complete `npm test` inventory, `--serial` path, platform skip guards with their stated reasons, private fixture home/temp/Git paths, and unchanged `--test-concurrency` job ordering.
- `.github/workflows/ci.yml`, the three-runner matrix, the aggregate `verify` job and every existing spec byte ceiling stay unchanged.
- The default native bound never exceeds the platform process limit or the available parallelism, and never drops below one process.
- `AI_SKILLS_TEST_CONCURRENCY` stays bounded to 1–32 and never overrides `--serial`.

## Non-Goals

- Raising the default native concurrency; the measured candidate timed out deadline-sensitive Direct-CLI fixtures on macOS and gained no wall time on Windows.
- Splitting the heaviest indivisible fixtures (measured: +51 % work for that suite, worse modelled makespan at every concurrency).
- Windows Defender process exclusions, fixture subprocess reduction, scratch-volume changes and runner-provider selection — tracked in their own briefs.
- Publication, integration, issue closure and finish under this change's authority.

## Done Looks Like

- The default bound, the bounded override, the serial path and the unsharded path are covered by unit tests that pass in the full suite.
- Baseline and candidate wall timings per measured runner class are retained, including the five slowest suites.
- All local gates pass on the exact candidate; independent exact-candidate review is accepted; the pull request merges.

## Evidence

- Baseline at current main: ubuntu 1 m 39 s, **macOS 17 m 51 s, Windows 19 m 01 s**; `npm test` is ~99 % of each slow job; effective parallelism 2.6× (macOS) and 3.9× (Windows) against 12.8× on Ubuntu.
- Oversubscribing candidate `min(20, 4 × parallelism, host memory / 512 MiB)`: macOS 14 m 48 s with **17 Direct-CLI fixture timeouts** (`expected 'complete'`, `actual 'timeout'`), Windows 19 m 00 s with **no wall-time gain** and one failure.
- Peak RSS 100–140 MB per test process; fixture-split experiment 21.0 s combined versus 18.9 s + 12.9 s split.
- Delivered candidate on pull request #231: ubuntu 1 m 42 s pass, **macOS 19 m 33 s pass**, **Windows 28 m 7 s pass**, aggregate `verify` pass — all required checks green.
- Hosted Windows runner variance is large across runs of unchanged code (roughly 19 to 28 minutes), so any future candidate needs several same-class runs before it is credited.

## Current state

- Branch head `7e4c420` pushed; pull request #231 open, retitled to the delivered scope, and green on every required check.
- Local gates green on the exact candidate: `npm test` 1001 tests / 991 passed / 0 failed, `npm run build`, `openspec validate --all --strict` 18 passed, `npm run validate:openspec -- --require-issue` ok.
- Plan artifacts aligned with the delivered design; task 1.1 recorded done, task 2.1 (retained evidence and independent review) still open.
- Follow-up briefs own the remaining speed levers: `windows-defender-process-exclusions`, `native-fixture-subprocess-reduction`, `native-scratch-fast-volume`. The manual runner benchmark workstream has no wiki brief.

## Next action

Independent exact-candidate review of `7e4c420`, then the operator's `finish` merge of pull request #231.

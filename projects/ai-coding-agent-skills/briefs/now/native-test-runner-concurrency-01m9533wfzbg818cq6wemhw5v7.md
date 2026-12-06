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
stage: implementing
worktree_head: f09a55a
next_action: Candidate on pull request #231 is red — macOS 17 Direct-CLI fixture timeouts and no Windows wall-time gain; choose between restoring the safe default, retrying a 2x bound, or closing the pull request and pivoting to per-spawn cost and larger runners
scope_paths: tests/test-shards.mjs, tests/native-test-scheduling.test.mjs, .github/AGENTS.md, openspec/specs/native-test-scheduling/spec.md
scope_specs: native-test-scheduling
updated: 2026-12-06
---

# Change Brief: Speed Up macOS and Windows CI — Native Test Runner Concurrency

OpenSpec change `native-test-runner-concurrency-01m94yp3g6kc3q2mdc2ytbz775`, branch
`change/native-test-runner-concurrency-01m94yp3g6kc3q2mdc2ytbz775`, plan commit
`de923e3`. This wiki `change_id` is wiki-minted and deliberately different;
never mint a second OpenSpec identity for this work.

## Goal

Cut macOS and Windows `npm test` wall time on every supported runner class by
replacing the CPU-count concurrency clamp in the native fixture path with a
bounded oversubscription policy, without changing the assertion inventory,
fixture isolation, serial path or workflow files.

## Scope

- `tests/test-shards.mjs` — bound `min(20, 4 × availableParallelism, host memory / 512 MiB)` for sharded native runs, keep `--serial` at 1 and unsharded native runs at `min(4, parallelism)`, accept `AI_SKILLS_TEST_CONCURRENCY` clamped to 1–32, expose the bound as a pure exported function.
- `tests/native-test-scheduling.test.mjs` — new focused unit suite.
- `.github/AGENTS.md` — the runner-contract sentence for the bound and the override.
- `openspec/specs/native-test-scheduling/spec.md` — new capability, promoted on finish.

## Hard Invariants

- Complete `npm test` inventory, `--serial` path, platform skip guards with their stated reasons, private fixture home/temp/Git paths, and unchanged `--test-concurrency` job ordering.
- `.github/workflows/ci.yml`, the three-runner matrix, the aggregate `verify` job and every existing spec byte ceiling stay unchanged.
- Bound never below 1 and never above 20 processes, 4× parallelism, or 512 MiB of host memory per process — for every runner class.
- `AI_SKILLS_TEST_CONCURRENCY` bounded to 1–32 and never able to override `--serial`.

## Non-Goals

- Splitting the heaviest indivisible fixtures (measured: +51 % work for that suite, worse modelled makespan at every concurrency).
- Windows Defender process exclusions, fewer fixture subprocesses, or runner-provider selection.
- Depending on or modifying the manual runner benchmark workflow; any publication, integration, issue-closure or finish activity under this change's authority.

## Done Looks Like

- Baseline and candidate wall timings per runner class, with the five slowest suites, retained for the exact candidate.
- macOS and Windows complete the unchanged inventory and `npm run build` materially faster; no new timeout, OOM or fixture flake.
- Bound, override, serial/unsharded paths and both the 4-vCPU and 8-vCPU classes covered by unit tests; all local gates green; independent exact-candidate review accepted.

## Evidence

- GitHub `Verify skills` at current main: ubuntu 1 m 39 s, **macOS 17 m 51 s, Windows 19 m 01 s**; `npm test` is ~99 % of each slow job and wall time equals sum-of-test-durations ÷ concurrency cap.
- Effective parallelism 2.6× (macOS) and 3.9× (Windows) against 12.8× on Ubuntu, which already oversubscribes four-fold.
- Peak RSS 100–140 MB per test process; the scheduling model reproduces observed baselines within 8–29 %.
- Fixture-split experiment: combined 21.0 s vs split 18.9 s + 12.9 s — rejected.
- Avrea provides per-run and per-job timings for this repository; macOS VMs are unavailable to the org, Windows 8-vCPU VMs are.

## Current state

- Issue #227 open; branch pushed; pull request #231 open and red. Local gates are green on `f09a55a` (1003 tests, 0 failures; forced native-sharded run also 1003/0; build; both OpenSpec validations).
- Candidate measurement on the required runner class: ubuntu 1 m 35 s pass, **macOS 14 m 48 s with 17 timeout failures**, **Windows 19 m 00 s with 1 failure and no wall-time gain** against the recent baseline. Oversubscription does not transfer from Linux to the hosted macOS and Windows runners.
- The operator authorized direct implementation and landing without waiting for the plan-freeze, brief-seal and approach-review sequence; independent exact-candidate review remains required before merge.
- A second workstream edits `.github/AGENTS.md`, `tests/ci-supply-chain.test.mjs`, `README.md` and an untracked `ci-runner-pilot.yml` in the primary checkout. This change avoids `tests/ci-supply-chain.test.mjs` entirely and edits a different `.github/AGENTS.md` line.
- An Avrea 8-vCPU Windows VM (`ci-concurrency-win`) is provisioned for the concurrency curve; measurements pending.

## Next action

Implement, run the gates, measure, then open the implementation PR. Merge stays the operator's `finish` touch.

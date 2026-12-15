---
title: Change Brief — Speed Up macOS and Windows CI — Native Test Runner Concurrency
type: brief
project: ai-coding-agent-skills
slug: native-test-runner-concurrency
change_id: native-test-runner-concurrency-01m9533wfzbg818cq6wemhw5v7
github_issue: 227
prs: "231, 236"
lane: shipped
status: shipped
stage: finishing
worktree_head: 68aa932
next_action: "Shipped via PR #231 (4d9d4cb) and archive/closure PR #236 (fad6d97, closes #227); worktree retired"
scope_paths: tests/test-shards.mjs, tests/native-test-scheduling.test.mjs, .github/AGENTS.md, openspec/specs/native-test-scheduling/spec.md
scope_specs: native-test-scheduling
updated: 2026-12-06
shipped_date: 2026-12-06
shipped_commit: fad6d97
receipt_sha256: none
summary: "Merged PR #231 (4d9d4cb) and closure/archive PR #236 (fad6d97, closes #227); promoted openspec/specs/native-test-scheduling/spec.md after zero-finding independent claude-opus-5-5 review."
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

- **Shipped & archived (`2026-12-06`):**
  - Implementation PR #231 final verified head `68aa932` passed GitHub Actions `Verify skills` (`run 47646672682`: ubuntu 1m44s, macOS 22m29s, Windows 18m26s, `verify` 3s), Aikido Security `check code` (`scan 286741951`, 0 review threads), and independent read-only `claude-opus-5-5` exact-candidate review (`6f1378de-dcc5-426b-b941-f3f5ad6c04d2`, `Verdict: No findings`, `Findings: []`, `Coverage limitations: []`); squash-merged as `4d9d4cb`.
  - Record-only closure/archive PR #236 (`064b36c`, CI run `47649552011` + Aikido green) promoted `openspec/specs/native-test-scheduling/spec.md`, checked off Task `2.1`, archived to `openspec/changes/archive/2026-12-06-native-test-runner-concurrency-01m94yp3g6kc3q2mdc2ytbz775/`, squash-merged as `fad6d97`, and closed Issue #227.
  - Dedicated worktree retired cleanly.
- Follow-up briefs own the remaining speed levers: `windows-defender-process-exclusions`, `native-fixture-subprocess-reduction`, `native-scratch-fast-volume`.

## Next action

None — shipped and archived. Proceed to follow-up GitHub Actions test-acceleration briefs.

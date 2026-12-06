---
title: Change Brief — Faster Scratch Volume for Native Fixture Runs
type: brief
project: ai-coding-agent-skills
slug: native-scratch-fast-volume
change_id: native-scratch-fast-volume-01m95cdbahqp9ea1s0vxqzy3q2
github_issue: 249
lane: now
status: in-progress
stage: pr-open
prs: [252]
worktree_head: 8e94db2
next_action: Monitor PR #252 (8e94db2, J1 final measurement) 3-OS CI + Aikido for hosted windows-latest RUNNER_TEMP selection & >=5% speedup (auto-merge or auto-drop per J1)
priority: 10
depends_on: none
scope_paths: tests/test-shards.mjs, tests/native-test-scheduling.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-06
---

# Change Brief: Faster Scratch Volume for Native Fixture Runs

## Goal

Cut native fixture filesystem cost by placing the scratch root on a faster
volume wherever the platform allows it.

## Scope

- Scratch-root selection in `tests/test-shards.mjs` and its Windows and macOS equivalents.
- Baseline and candidate timings on the same runner class.

## Hard Invariants

- Owner-private scratch directories and unchanged isolation semantics.
- Fallback to the default temporary root whenever a faster volume is unavailable.
- No change to the test inventory, serial path or platform skip guards.

## Non-Goals

- Raising native fixture concurrency, Windows Defender exclusions, fixture subprocess reduction and runner-provider selection.
- Publication, integration, issue closure and finish under this change's authority.

## Done Looks Like

- Measured reduction in per-fixture filesystem cost on the same runner class.
- Isolation checks and all gates green on the exact candidate.

## Evidence

- Roughly half of a heavy fixture's local CPU time was system time spent on small-file work.
- The Linux path already prefers an owner-private tmpfs scratch root when one is available.

## Next action

Establish which faster volume is actually available on the hosted Windows and macOS runners before implementing anything.

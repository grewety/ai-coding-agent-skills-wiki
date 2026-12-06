---
title: Change Brief — Windows Defender Process Exclusions for Native Test Runs
type: brief
project: ai-coding-agent-skills
slug: windows-defender-process-exclusions
change_id: windows-defender-process-exclusions-01m95cdb2me0nt916edxptjkr5
github_issue: 238
lane: now
status: in-progress
stage: proposing
worktree_head: fad6d97
next_action: Wave 6B Phase 1 proposing in Codex Driver (Orca)
priority: 10
depends_on: none
scope_paths: .github/workflows/ci.yml, tests/ci-supply-chain.test.mjs
scope_specs: ci-supply-chain
updated: 2026-12-06
---

# Change Brief: Windows Defender Process Exclusions for Native Test Runs

## Goal

Cut Windows native test wall time by removing Defender scanning from the
processes and paths the fixture suite spawns.

## Scope

- `.github/workflows/ci.yml` — extend the Windows step's existing path exclusions with `-ExclusionProcess` entries for the job's own toolchain processes (`node.exe`, `git.exe`, `python.exe`).
- Baseline and candidate Windows timings on the same runner class, with the five slowest suites.
- `.github/AGENTS.md` — a contract line only if the change is kept.

## Hard Invariants

- Complete `npm test` inventory, isolation, serial path and platform skip guards unchanged.
- Workflow permissions stay `contents: read`; exclusions stay limited to the job's own toolchain.
- No change to the Ubuntu and macOS jobs.

## Non-Goals

- Raising native fixture concurrency (measured: not creditable on the hosted runners).
- Fixture refactoring, scratch-volume changes and runner-provider selection.
- Publication, integration, issue closure and finish under this change's authority.

## Done Looks Like

- Baseline and candidate Windows wall timings retained on the same runner class with the five slowest suites.
- A recorded keep-or-drop decision based on that measurement.
- All gates green on the exact candidate.

## Evidence

- Windows `npm test` is about 99 % of the job and takes 18–24 minutes depending on the run.
- The heaviest fixture spawns 83 direct child processes in its parent process, 64 of them `git`, plus descendant Node CLI boots.
- The job currently adds only path exclusions for the temporary and workspace directories, so process creation still passes through Defender.

## Next action

Implement on a branch, measure one Windows run against the retained baseline, and keep the exclusions only if the reduction is material.

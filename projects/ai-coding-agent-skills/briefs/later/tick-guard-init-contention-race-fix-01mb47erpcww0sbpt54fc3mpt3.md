---
title: "Change Brief — Fix concurrent tick.guard initialization race in acquireTick"
type: brief
project: ai-coding-agent-skills
slug: tick-guard-init-contention-race-fix
change_id: tick-guard-init-contention-race-fix-01mb47erpcww0sbpt54fc3mpt3
github_issue: null
track: loop-improvement
priority: 9
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/runner-tick.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, tests/wave-train-runner-tick.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/claude-installation.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-workflow.md
scope_specs: none
lane: later
status: brief
stage: brief
prs: []
next_action: Dual-model brief review before promotion to next/
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Fix concurrent `tick.guard` initialization race in `acquireTick`

> **Measured Wave 57 Trigger:** Observed on both Linux local tests and macOS CI (PR #1249 `run 52817856905`, `job 163495921034`, `tests/wave-train-runner-tick.mjs:556`): when multiple concurrent processes call `acquireTick` on a fresh `recordsRoot` lacking `tick.guard`, one process races inside `save(guard, { version: 1 })` (`runner-tick.mjs:113`) and fails inside `publishBytes` (`record-io.mjs:158`) with `Error: Expected a confined regular file` instead of `EEXIST`, crashing the contender instead of cleanly continuing with the created guard.

## Goal

Make initial creation of `<name>.guard` in `acquireTick` (`skills/delivery-operations/release-train-supervisor/scripts/runner-tick.mjs`) race-safe under arbitrary concurrent process contention across Linux, macOS, and Windows without weakening `record-io.mjs` confinement or `tick.guard` validation.

## Scope

- Update `acquireTick` in `skills/delivery-operations/release-train-supervisor/scripts/runner-tick.mjs` (keeping `<= 900` lines, currently `899/900`) to initialize `<name>.guard` with atomic `wx` / `O_CREAT | O_EXCL` creation (or handle concurrent-publication turnover cleanly before re-validating `record(guard).version === 1`), eliminating the `publishBytes` staging race on first guard creation.
- Add a deterministic multi-process contention regression test in `tests/wave-train-runner-tick.mjs` stressing simultaneous cold-root `acquireTick` calls without pre-creating `tick.guard`.
- Include `release-train-supervisor` skill version bump and root-approved mechanical companions per root `AGENTS.md`.

## Hard Invariants

- Never weaken `record-io.mjs` symlink/confinement checks or allow an invalid/corrupted `tick.guard` to pass `record(guard).version === 1`.
- Preserve `runner-tick.mjs <= 900` lines and `release-train-supervisor <= 50` files.

## Non-Goals

- Changing `tick.lock` acquisition or release locking semantics.

## Done Looks Like

- Cold-root multi-contender `acquireTick` tests pass deterministically across repeated iterations on Linux, macOS, and Windows with zero `Expected a confined regular file` crashes, and all repository verification gates pass.

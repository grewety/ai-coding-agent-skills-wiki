---
title: "Change Brief — Disable detached git background maintenance in openspec-policy-context test fixtures"
type: brief
project: ai-coding-agent-skills
slug: openspec-policy-context-git-maintenance-race-fix
change_id: openspec-policy-context-git-maintenance-race-fix-01mb5nwcv90r09nqbeqrg1gb3e
github_issue: null
track: loop-improvement
priority: 6
depends_on: none
scope_paths: tests/openspec-policy-context.test.mjs
scope_specs: none
lane: later
status: brief
stage: brief
prs: []
next_action: Dual-model brief review before promotion to next/
worktree_head: null
updated: 2026-12-31
---

# Change Brief: Disable Detached `git` Background Maintenance in `tests/openspec-policy-context.test.mjs`

> **Measured Triggers (Waves 59–60):** Hit **3 times** on Git 2.55 Linux Blacksmith runners (`Publish skills 52870858028`, `PR #1272 52930840928` job `163873048207`, `main 52935976363` job `163890194359`) in `tests/openspec-policy-context.test.mjs:22` (`snapshot()`): `git commit` inside `fixture()` spawned background `git maintenance` which created/removed `repo/.git/objects/maintenance.lock` during `snapshot()` before/after read-only `policy-context` assertions, failing with `ENOENT: no such file or directory, lstat '.../repo/.git/objects/maintenance.lock'` or `repo` directory `mtimeMs` mismatch.

## Goal

Eliminate the `git` background maintenance race in `tests/openspec-policy-context.test.mjs` so `snapshot(root)` deterministically verifies zero working-tree, index, ref, and record mutations across Linux, macOS, and Windows without flaking on background Git maintenance.

## Scope

- Update `fixture()` in `tests/openspec-policy-context.test.mjs` to disable automatic background Git maintenance (`maintenance.auto=false`, `gc.auto=0`) in the fixture repo/config before `commit()` calls, and add a focused regression test proving `snapshot()` remains strict on real file/index/HEAD mutations.

## Hard Invariants

- Never relax `snapshot(root)` assertions against working-tree files, index, `HEAD`, refs, or `OPENSPEC_DELIVERY_*` state/config paths.
- Keep `GIT_CONFIG_GLOBAL` and `GIT_CONFIG_NOSYSTEM` fixture isolation intact.

## Non-Goals

- Modifying `delivery-cli.mjs` `policy-context` runtime code or other unrelated test suites.

## Done Looks Like

- `tests/openspec-policy-context.test.mjs` passes deterministically under repeated runs and concurrent Git 2.55+ CI runners with zero `maintenance.lock` `ENOENT` or `mtimeMs` flakes, and all repository gates pass.

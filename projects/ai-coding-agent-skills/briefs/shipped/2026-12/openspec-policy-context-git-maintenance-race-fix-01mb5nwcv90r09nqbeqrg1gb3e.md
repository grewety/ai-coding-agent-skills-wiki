---
title: "Change Brief — Disable detached git background maintenance in openspec-policy-context test fixtures"
type: brief
project: ai-coding-agent-skills
slug: openspec-policy-context-git-maintenance-race-fix
change_id: openspec-policy-context-git-maintenance-race-fix-01mb5nwcv90r09nqbeqrg1gb3e
github_issue: "1277"
track: loop-improvement
priority: 6
depends_on: none
scope_paths: tests/openspec-policy-context.test.mjs, openspec/specs/openspec-planning-and-freeze/spec.md, AGENTS.md
scope_specs: openspec-planning-and-freeze
lane: shipped
status: shipped
stage: merged-awaiting-archive
prs: "1278, 1282"
next_action: "Verify main CI on 2091d4fc and archive after #1276 PR CI"
worktree_head: 2091d4fc38824c349c0d4a107580eccb17090944
updated: 2026-12-31
brief_review_status: approved
brief_review_by: codex-gpt-6.3-astra
brief_review_at: 2026-12-31
brief_review_sha256: 78acce9a7caa0607d1c102c25b02da7375de3e2f6548cd3b6fdebab3af59049e
brief_review_family: gpt
brief_review_2_status: approved
brief_review_2_by: agy-gemini-4-neon-high
brief_review_2_at: 2026-12-31
brief_review_2_sha256: 78acce9a7caa0607d1c102c25b02da7375de3e2f6548cd3b6fdebab3af59049e
brief_review_2_family: gemini
shipped_date: 2026-12-31
shipped_commit: 2091d4fc38824c349c0d4a107580eccb17090944
review_gates_required: none
receipt_sha256: none
summary: "Disabled detached git maintenance in openspec-policy-context fixtures (#1277, PR #1278)"
---

# Change Brief: Disable Detached `git` Background Maintenance in `tests/openspec-policy-context.test.mjs`

> **Measured Triggers (Waves 59–60):** Hit **3 times** on Git 2.55 Linux Blacksmith runners (`Publish skills 52870858028`, `PR #1272 52930840928` job `163873048207`, `main 52935976363` job `163890194359`) in `tests/openspec-policy-context.test.mjs:22` (`snapshot()`): `git commit` inside `fixture()` spawned background `git maintenance` which created/removed `repo/.git/objects/maintenance.lock` during `snapshot()` before/after read-only `policy-context` assertions, failing with `ENOENT: no such file or directory, lstat '.../repo/.git/objects/maintenance.lock'` or `repo` directory `mtimeMs` mismatch.

## Goal

Eliminate the `git` background maintenance race in `tests/openspec-policy-context.test.mjs` so `snapshot(root)` deterministically verifies zero working-tree, index, ref, and record mutations across Linux, macOS, and Windows without flaking on background Git maintenance.

## Scope

- Update `fixture()` in `tests/openspec-policy-context.test.mjs` to call the existing `configureFixtureGit(repo)` helper from `tests/git-fixture-maintenance.mjs` (setting and verifying local `maintenance.auto=false` and `gc.auto=0` without touching enclosing checkouts) immediately after `git("init", "-q", "-b", "main")`, and add a focused regression assertion proving `snapshot()` still fails closed on real working-tree/index/`HEAD` mutations.
- Keep `AGENTS.md` in `scope_paths` only if an updated verification note is needed (otherwise leave untouched).

## Hard Invariants

- Never relax `snapshot(root)` assertions against working-tree files, index, `HEAD`, refs, or `OPENSPEC_DELIVERY_*` state/config paths.
- Keep `GIT_CONFIG_GLOBAL` and `GIT_CONFIG_NOSYSTEM` fixture isolation intact and reuse `tests/git-fixture-maintenance.mjs` rather than duplicating config helpers.

## Non-Goals

- Modifying `delivery-cli.mjs` `policy-context` runtime code, `tests/git-fixture-maintenance.mjs`, or shard inventory (`tests/test-shard.test.mjs`).

## Done Looks Like

- `tests/openspec-policy-context.test.mjs` reuses `configureFixtureGit(repo)`, passes deterministically under repeated runs and concurrent Git 2.55+ CI runners with zero `maintenance.lock` `ENOENT` or `mtimeMs` flakes, and all repository gates pass.

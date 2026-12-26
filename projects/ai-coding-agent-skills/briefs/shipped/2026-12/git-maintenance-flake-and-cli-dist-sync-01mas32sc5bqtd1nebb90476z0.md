---
title: Change Brief — Prevent git maintenance lock test flakes and keep delivery-wiki-cli dist in sync
type: brief
project: ai-coding-agent-skills
slug: git-maintenance-flake-and-cli-dist-sync
change_id: git-maintenance-flake-and-cli-dist-sync-01mas32sc5bqtd1nebb90476z0
github_issue: "1061"
lane: shipped
status: shipped
stage: pr-open
priority: 10
depends_on: none
scope_paths: .gitignore, tests/delivery-operations-fixture.mjs, tests/delivery-operations-briefs.test.mjs, packages/delivery-wiki-cli/, scripts/build-distribution.mjs, scripts/ci-supply-chain.test.mjs
scope_specs: none
prs: "1063, 1065"
worktree_head: a8a24c1f
next_action: "Watching PR #1063 CI checks (rebased onto 0080473c)"
updated: 2026-12-26
shipped_date: 2026-12-26
shipped_commit: 9d8b2accc478a166692f73a829a60b63ad3d84b4
review_gates_required: none
receipt_sha256: none
summary: "Disabled disposable git maintenance/gc in non-simpleConfig test fixtures, synced and pre-validated delivery-wiki CLI dist on npm run build/pack, and ignored node_modules symlinks across linked worktrees"
---

# Change Brief: Prevent git maintenance lock test flakes, archive symlinked node_modules errors, and keep delivery-wiki-cli dist in sync

## Goal

Eliminate three concrete build/test/archive reliability footguns observed during Waves 14 and 17:
1. `Publish skills` (`51940729433`) failed 1/1892 tests with `ENOENT: no such file or directory, open '.../vault/.git/objects/maintenance.lock'` in `tests/test-shards.mjs:168` (`backlog audit checks the default branch, dependencies, age and supersession with no writes`) due to background `git` maintenance racing against temp vault creation/teardown.
2. `packages/delivery-wiki-cli/bin/delivery-wiki.mjs` runs `../dist/wiki-delivery-sync/scripts/bootstrap.mjs`, which was out of sync with `skills/delivery-operations/wiki-delivery-sync/scripts/` after `#1042` (`1.39.0`) and reported `Ambiguous runtime ownership` during `delivery-wiki upgrade`, whereas invoking `skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs upgrade` succeeded with 0 conflicts.
3. `.gitignore` uses `node_modules/` (with a trailing slash), which ignores directories named `node_modules` but does **not** ignore a symlink named `node_modules` created by `scripts/worktree-lifecycle.mjs create --link-node-modules`, causing `scripts/archive-change.mjs` in Wave 17 to fail with `Change outside openspec/: node_modules`.

## Scope

1. Disable background `git` maintenance (`git config maintenance.auto false` and/or `gc.auto 0`) in test fixture git repo helpers (`tests/delivery-operations-fixture.mjs` and sibling vault fixtures) so temp `.git/objects/maintenance.lock` never races recursive vault reads/cleanup.
2. Ensure `npm run build` (or a dedicated package parity test/build step) syncs/verifies `packages/delivery-wiki-cli/dist/` against `skills/delivery-operations/wiki-delivery-sync/` whenever `wiki-delivery-sync` scripts change.
3. Update `.gitignore` (`node_modules` instead of `node_modules/`) and add a regression check confirming a symlinked `node_modules` inside a linked archive worktree stays gitignored and passes `archive-change.mjs` scoped-change validation.

## Hard Invariants

- Do not disable `git` maintenance globally in host configs; keep changes scoped to disposable test fixtures.
- Preserve existing `npm test` shard isolation (`tests/test-shard.test.mjs`).

## Non-Goals

- Modifying host Git defaults or removing `packages/delivery-wiki-cli`.

## Done Looks Like

- Temp-repo test fixtures configure `maintenance.auto=false` / `gc.auto=0` deterministically.
- `packages/delivery-wiki-cli/dist/` matches `skills/delivery-operations/wiki-delivery-sync/` on `npm run build` / CI test verification.

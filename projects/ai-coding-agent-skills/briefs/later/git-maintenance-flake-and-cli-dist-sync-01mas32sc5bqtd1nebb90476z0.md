---
title: Change Brief — Prevent git maintenance lock test flakes and keep delivery-wiki-cli dist in sync
type: brief
project: ai-coding-agent-skills
slug: git-maintenance-flake-and-cli-dist-sync
change_id: git-maintenance-flake-and-cli-dist-sync-01mas32sc5bqtd1nebb90476z0
github_issue: null
lane: later
status: brief
priority: 10
depends_on: none
scope_paths: tests/delivery-operations-fixture.mjs, tests/delivery-operations-briefs.test.mjs, packages/delivery-wiki-cli/, scripts/build-distribution.mjs, scripts/ci-supply-chain.test.mjs
prs: none
updated: 2026-12-26
---

# Change Brief: Prevent git maintenance lock test flakes and keep delivery-wiki-cli dist in sync

## Goal

Eliminate two concrete build/test reliability footguns observed during Wave 14:
1. `Publish skills` (`51940729433`) failed 1/1892 tests with `ENOENT: no such file or directory, open '.../vault/.git/objects/maintenance.lock'` in `tests/test-shards.mjs:168` (`backlog audit checks the default branch, dependencies, age and supersession with no writes`) due to background `git` maintenance racing against temp vault creation/teardown.
2. `packages/delivery-wiki-cli/bin/delivery-wiki.mjs` runs `../dist/wiki-delivery-sync/scripts/bootstrap.mjs`, which was out of sync with `skills/delivery-operations/wiki-delivery-sync/scripts/` after `#1042` (`1.39.0`) and reported `Ambiguous runtime ownership` during `delivery-wiki upgrade`, whereas invoking `skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs upgrade` succeeded with 0 conflicts.

## Scope

1. Disable background `git` maintenance (`git config maintenance.auto false` and/or `gc.auto 0`) in test fixture git repo helpers (`tests/delivery-operations-fixture.mjs` and sibling vault fixtures) so temp `.git/objects/maintenance.lock` never races recursive vault reads/cleanup.
2. Ensure `npm run build` (or a dedicated package parity test/build step) syncs/verifies `packages/delivery-wiki-cli/dist/` against `skills/delivery-operations/wiki-delivery-sync/` whenever `wiki-delivery-sync` scripts change.

## Hard Invariants

- Do not disable `git` maintenance globally in host configs; keep changes scoped to disposable test fixtures.
- Preserve existing `npm test` shard isolation (`tests/test-shard.test.mjs`).

## Non-Goals

- Modifying host Git defaults or removing `packages/delivery-wiki-cli`.

## Done Looks Like

- Temp-repo test fixtures configure `maintenance.auto=false` / `gc.auto=0` deterministically.
- `packages/delivery-wiki-cli/dist/` matches `skills/delivery-operations/wiki-delivery-sync/` on `npm run build` / CI test verification.

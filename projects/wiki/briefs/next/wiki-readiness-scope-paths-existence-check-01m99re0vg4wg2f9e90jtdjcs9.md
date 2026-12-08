---
title: Change Brief — Readiness Lint Scope Paths Existence Verification
type: brief
project: wiki
slug: wiki-readiness-scope-paths-existence-check
change_id: wiki-readiness-scope-paths-existence-check-01m99re0vg4wg2f9e90jtdjcs9
github_issue: null
lane: next
status: ready
track: loop-improvement
priority: 70
depends_on: none
scope_paths: scripts/wiki-wave.mjs, scripts/wiki-check.mjs, tests/wiki-wave.test.mjs
scope_specs: none
updated: 2026-12-08
---

# Change Brief: Readiness Lint Scope Paths Existence Verification

## Goal

Catch stale or misnamed `scope_paths` in `briefs/next/` automatically during `node scripts/wiki.mjs wave-plan --readiness-lint` before any Wave-Train dispatches a Driver.

## Problem Statement

During Wave 17 startup, pre-minted brief `aikido-clean-path-helper-and-zero-confirm-policy-01m993akd76eeyvw9qy8rctvvy` listed `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/record-io.mjs` and `skills/software-development/openspec-delivery/scripts/record-io.mjs` instead of the actual two byte-identical `record-io.mjs` copies (`release-train-supervisor` and `wiki-delivery-sync`). Because `wave-plan --readiness-lint` only checked `scope_specs` existence, those non-existent `scope_paths` went undetected until manual Supervisor pre-dispatch inspection.

## Scope

1. Extend `wave-plan --readiness-lint` in `scripts/wiki-wave.mjs` to check each concrete file entry in a `briefs/next/` brief's `scope_paths` against the target repository checkout (`_meta/local.md` `repository_root`):
   - Report missing parent directories or missing modified-file paths as clear readiness warnings (distinguishing new-file additions such as `tests/<new>.test.mjs` or `references/<new>.md` whose parent directory exists from stale paths pointing into the wrong skill directory or non-existent parent).
2. Add unit tests in `tests/wiki-wave.test.mjs` verifying both detection of stale `scope_paths` and clean pass for valid existing files and new files inside existing directories.

## Hard Invariants

- Strictly read-only against target repositories.
- Zero false blocks on legitimate newly added files whose parent directory exists.
- `node scripts/wiki-check.mjs --strict` and full wiki test suite pass cleanly.

## Non-Goals

- Modifying target product repositories or blocking wave planning on advisory readiness hints.

## Done Looks Like

- `node scripts/wiki.mjs wave-plan --project <name> --readiness-lint --json` flags stale `scope_paths` referencing non-existent directories or mislocated existing filenames before dispatch, backed by unit tests.

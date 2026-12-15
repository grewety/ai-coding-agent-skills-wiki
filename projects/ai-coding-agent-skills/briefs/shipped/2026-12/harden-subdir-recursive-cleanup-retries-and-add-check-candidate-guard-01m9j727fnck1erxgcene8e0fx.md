---
title: Change Brief — Harden Remaining Subdirectory Recursive Cleanup Retries and Add Permanent check-candidate Regression Guard
type: brief
project: ai-coding-agent-skills
slug: harden-subdir-recursive-cleanup-retries-and-add-check-candidate-guard
change_id: harden-subdir-recursive-cleanup-retries-and-add-check-candidate-guard-01m9j727fnck1erxgcene8e0fx
github_issue: 618
lane: shipped
status: shipped
stage: pr-open
track: loop-improvement
priority: 75
depends_on: none
scope_paths: scripts/installers/stage.mjs, tests/helpers/private-temp.mjs, scripts/check-candidate.mjs, tests/check-candidate.test.mjs
scope_specs: none
prs: "621, 622"
worktree_head: ebd1339ac96ffe924eae9a84e45a2d7358d0e2f1
next_action: "Waiting for PR #621 CI and Aikido checks to settle"
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 2294e91d3abde13bf71f459e8ae57670aed707b6
receipt_sha256: none
summary: Hardened last 3 subdirectory recursive rm/rmSync sites with retries and added permanent 28ms recursive_cleanup_retries guard to check-candidate.mjs
---

# Change Brief: Harden Remaining Subdirectory Recursive Cleanup Retries and Add Permanent check-candidate Regression Guard

## Goal

Close Wave 78-C (`#611`) R1 low finding #1 by eliminating the last 3 bare recursive `rm`/`rmSync` calls in `scripts/**` and `tests/**` subdirectories and locking in a permanent fast static regression guard in `scripts/check-candidate.mjs`:

1. **Harden all 3 remaining subdirectory bare recursive `rm` / `rmSync` sites with `maxRetries: 6, retryDelay: 50` (preserving existing `force` semantics):**
   - `scripts/installers/stage.mjs:180`: `await rm(scratch, { recursive: true, force: true, maxRetries: 6, retryDelay: 50 });`
   - `tests/helpers/private-temp.mjs:21`: `await rm(root, { recursive: true, force: true, maxRetries: 6, retryDelay: 50 });`
   - `tests/helpers/private-temp.mjs:45`: `rmSync(privateFixtureParent, { recursive: true, force: true, maxRetries: 6, retryDelay: 50 });`
2. **Add a permanent fast static regression check in `scripts/check-candidate.mjs` and unit tests in `tests/check-candidate.test.mjs`:**
   - Scan all `scripts/**/*.mjs` and `tests/**/*.mjs` files during `check-candidate.mjs` for any `rm(...)` / `rmSync(...)` call with `recursive: true` that lacks `maxRetries` (explicitly allowing the single intentional async outer retry loop call in `tests/agent-setup.test.mjs`), failing with exact `file:line` diagnostics if a future change introduces an unretried recursive directory removal.
   - Add deterministic unit tests in `tests/check-candidate.test.mjs` covering both pass and violation detection of the new recursive-cleanup-retry guard.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Author OpenSpec artifacts under `openspec/changes/harden-subdir-recursive-cleanup-retries-and-add-check-candidate-guard-01m9j727fnck1erxgcene8e0fx/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/installers/stage.mjs`
2. `tests/helpers/private-temp.mjs`
3. `scripts/check-candidate.mjs`
4. `tests/check-candidate.test.mjs`
5. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Zero external npm dependencies; zero added runtime overhead on the happy path; new `check-candidate.mjs` static scan completes in `< 100 ms`.
- Preserve existing `force` semantics on every updated call.
- Keep `scripts/check-candidate.mjs` strictly `< 49,500 B` (currently `39,914 B`).
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 79).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/local-profile-installation.test.mjs,tests/agent-setup.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings.

---
title: Change Brief — Retry Transient ENOTEMPTY/EBUSY Tempdir Cleanup in Delivery Fixtures
type: brief
project: ai-coding-agent-skills
slug: retry-tempdir-cleanup-on-enotempty-ebusy-in-delivery-fixtures
change_id: retry-tempdir-cleanup-on-enotempty-ebusy-in-delivery-fixtures-01m9hv03degrjhgj0wmvr8dv9m
github_issue: 575
lane: shipped
status: shipped
stage: merged
prs: "578, 580"
worktree_head: 9457ddbd97e43594bc886a68f9f903d14da30730
next_action: "PR #578 merged at 9457ddbd; queued for Wave 73 batched Archive PR"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: tests/delivery-operations-fixture.mjs, tests/delivery-operations-supervisor.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 9457ddbd97e43594bc886a68f9f903d14da30730
receipt_sha256: ea5279c9db1892393e344c60c73019b7688d8dfd
summary: "Added retry-resilient removeScratch helper (maxRetries 6, retryDelay 50) across delivery-operations fixture and supervisor teardown hooks with unit test"
---

# Change Brief: Retry Transient ENOTEMPTY/EBUSY Tempdir Cleanup in Delivery Fixtures

## Goal

Eliminate the macOS APFS / Windows transient `ENOTEMPTY` / `EBUSY` / `EPERM` teardown flake observed on Wave 72 PR #571 (`Verify skills (blacksmith-6vcpu-macos-latest (1/2))`, job `149770021840`, `failureType: 'hookFailed'`, `ENOTEMPTY: directory not empty, rmdir '.../delivery-operations-Nq3CEp/vault/.git/objects/pack'`), which cost an unnecessary 3-minute CI rerun roundtrip:

1. **Add a shared retry-resilient `removeScratch(target)` helper in `tests/delivery-operations-fixture.mjs`:**
   - Replace bare `rm(directory, { recursive: true, force: true })` in `scratch(t)` (`tests/delivery-operations-fixture.mjs:59`) with a shared `removeScratch(directory)` helper passing `{ recursive: true, force: true, maxRetries: 6, retryDelay: 50 }` (handling transient `ENOTEMPTY`, `EBUSY`, and `EPERM` from exiting `git` processes touching `.git/objects/pack` on macOS APFS and Windows).
   - Export `removeScratch` from `tests/delivery-operations-fixture.mjs`.
2. **Use `removeScratch` for all recursive tempdir teardown hooks in `tests/delivery-operations-supervisor.test.mjs`:**
   - Replace the 6 bare `t.after(() => rm(..., { recursive: true, force: true }))` teardown calls in `tests/delivery-operations-supervisor.test.mjs` with `removeScratch(...)`.
   - Add a focused, fast (`< 50 ms`) unit test verifying `removeScratch` succeeds cleanly on a nested `.git`-like directory tree and handles transient `ENOTEMPTY` / `EBUSY` cleanly via injected `rm` (or retry options verification) without slowing down existing fixtures.
3. **Author OpenSpec artifacts (`skip_specs: true`):**
   - Author OpenSpec change artifacts under `openspec/changes/retry-tempdir-cleanup-on-enotempty-ebusy-in-delivery-fixtures-01m9hv03degrjhgj0wmvr8dv9m/` (`skip_specs: true`).

## Scope

1. `tests/delivery-operations-fixture.mjs`
2. `tests/delivery-operations-supervisor.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Zero external npm dependencies; zero added runtime overhead on the happy path.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/**`, `.github/workflows/**`, `tests/test-shard.test.mjs`, `tests/test-shards.mjs`, `tests/check-candidate.test.mjs`, or `tests/workflow-hardening.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 73).

## Done Looks Like

- `node --test tests/delivery-operations-supervisor.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero warnings.

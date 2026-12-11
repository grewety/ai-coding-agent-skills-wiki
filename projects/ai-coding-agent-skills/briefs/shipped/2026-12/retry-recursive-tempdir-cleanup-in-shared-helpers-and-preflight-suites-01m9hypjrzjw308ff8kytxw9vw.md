---
title: Change Brief — Retry Recursive Tempdir Cleanup in Shared Test Helpers and High-Churn Suites
type: brief
project: ai-coding-agent-skills
slug: retry-recursive-tempdir-cleanup-in-shared-helpers-and-preflight-suites
change_id: retry-recursive-tempdir-cleanup-in-shared-helpers-and-preflight-suites-01m9hypjrzjw308ff8kytxw9vw
github_issue: 590
prs: "593, 594"
lane: shipped
status: shipped
stage: implementing
worktree_head: 3646731865348824fb85d57e049fb4b6cf854a8a
next_action: Driver W75-C hardening 28 recursive tempdir cleanup sites
track: loop-improvement
priority: 75
depends_on: none
scope_paths: tests/delivery-preflight.test.mjs, tests/herdr-lifecycle-watch.test.mjs, tests/git-fixture-template.mjs, tests/delivery-runtime-setup.mjs, tests/implementer-runtime-fixtures.mjs, tests/test-shards.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: a38c9ac2
receipt_sha256: none
summary: "Added maxRetries: 6, retryDelay: 50 across 28 remaining bare recursive rm/rmSync teardown sites in shared test fixture helpers and delivery-preflight/herdr-lifecycle-watch suites (Issue #590, PR #593 at a38c9ac2, Archive PR #594 at f5ce462d)"
---

# Change Brief: Retry Recursive Tempdir Cleanup in Shared Test Helpers and High-Churn Suites

## Goal

Eliminate remaining macOS APFS / Windows transient `ENOTEMPTY` / `EBUSY` / `EPERM` recursive directory cleanup flakes across the shared test fixture helpers and the two highest-count remaining test suites (extending Waves 73-B `#575` and 74-B `#582`):

1. **Harden shared test fixture helpers:**
   - Add `maxRetries: 6, retryDelay: 50` to every remaining bare recursive `rm` / `rmSync` directory teardown call in `tests/git-fixture-template.mjs` (2 sites), `tests/delivery-runtime-setup.mjs` (1 site), `tests/implementer-runtime-fixtures.mjs` (1 site), and the remaining 3 bare recursive `rm`/`rmSync` sites in `tests/test-shards.mjs`, preserving existing `force` semantics and single-file removals untouched.
2. **Harden the two highest-count remaining test suites:**
   - Add `maxRetries: 6, retryDelay: 50` to every bare recursive `rm` / `rmSync` directory teardown call in `tests/delivery-preflight.test.mjs` (12 sites) and `tests/herdr-lifecycle-watch.test.mjs` (9 sites) using a small local options object or helper so each file remains standalone with zero new cross-suite coupling or runtime overhead on the happy path.
3. **Author OpenSpec artifacts (`skip_specs: true`):**
   - Author OpenSpec change artifacts under `openspec/changes/retry-recursive-tempdir-cleanup-in-shared-helpers-and-preflight-suites-01m9hypjrzjw308ff8kytxw9vw/` (`skip_specs: true`).

## Scope

1. `tests/delivery-preflight.test.mjs`
2. `tests/herdr-lifecycle-watch.test.mjs`
3. `tests/git-fixture-template.mjs`
4. `tests/delivery-runtime-setup.mjs`
5. `tests/implementer-runtime-fixtures.mjs`
6. `tests/test-shards.mjs`
7. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Zero external npm dependencies; zero added runtime overhead on the happy path.
- Preserve existing `force` semantics on every updated call (do not silently add `force: true` to calls that intentionally assert a path existed unless already `force: true`).
- Do NOT alter `nativeFixtureConcurrency` or shard selection logic in `tests/test-shards.mjs`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/**`, `skills/**`, `.github/workflows/**`, `openspec/specs/**`, `tests/test-shard.test.mjs`, or `tests/pr-watch.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 75).

## Done Looks Like

- `node --test tests/delivery-preflight.test.mjs tests/herdr-lifecycle-watch.test.mjs tests/native-test-scheduling.test.mjs tests/delivery-runtime.test.mjs tests/implementer-runtime.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings.

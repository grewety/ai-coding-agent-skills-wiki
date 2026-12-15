---
title: Change Brief — Retry Recursive Tempdir Cleanup Across Remaining Test Suites
type: brief
project: ai-coding-agent-skills
slug: retry-recursive-tempdir-cleanup-across-remaining-test-suites
change_id: retry-recursive-tempdir-cleanup-across-remaining-test-suites-01m9hwye33yceqvmb724mmc73p
github_issue: 582
lane: shipped
status: shipped
stage: merged
prs: "585, 587"
worktree_head: b62b22d37b27af7702715ea11ee1ebb54212dec6
next_action: "Squash-merged PR #585 at b62b22d3; awaiting W74-A PR #586 merge for batched Wave 74 Archive PR"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: tests/delivery-operations.test.mjs, tests/delivery-operations-wave-train.mjs, tests/pages-parity.test.mjs, tests/ci-supply-chain.test.mjs, tests/implementer-sandbox.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: b62b22d37b27af7702715ea11ee1ebb54212dec6
receipt_sha256: none
summary: "Routed recursive tempdir cleanup through removeScratch in delivery-operations/wave-train and added maxRetries:6/retryDelay:50 across 20 cleanup sites in 5 high-churn test suites (Issue #582, PR #585 at b62b22d3, Archive PR #587 at 36467318)"
---

# Change Brief: Retry Recursive Tempdir Cleanup Across Remaining Test Suites

## Goal

Eliminate remaining macOS APFS / Windows transient `ENOTEMPTY` / `EBUSY` / `EPERM` recursive directory cleanup flakes in the highest-churn test suites outside `delivery-operations-supervisor.test.mjs` (extending Wave 73-B #575):

1. **Route recursive directory removals in `tests/delivery-operations.test.mjs` and `tests/delivery-operations-wave-train.mjs` through `removeScratch`:**
   - Replace bare `rm(..., { recursive: true })` / `rm(..., { recursive: true, force: true })` calls in `tests/delivery-operations.test.mjs` and `tests/delivery-operations-wave-train.mjs` with `removeScratch(...)` imported from `./delivery-operations-fixture.mjs` (preserving single-file `rm(...)` calls untouched).
2. **Add retry options to recursive tempdir teardown hooks in `tests/pages-parity.test.mjs`, `tests/ci-supply-chain.test.mjs`, and `tests/implementer-sandbox.test.mjs`:**
   - Add `maxRetries: 6, retryDelay: 50` to every `rm(..., { recursive: true, force: true })` teardown call in `tests/pages-parity.test.mjs` (6 calls), `tests/ci-supply-chain.test.mjs` (5 calls), and `tests/implementer-sandbox.test.mjs` (4 calls) using a small local options object or helper so each file remains standalone with zero new cross-suite coupling or runtime overhead on the happy path.
3. **Author OpenSpec artifacts (`skip_specs: true`):**
   - Author OpenSpec change artifacts under `openspec/changes/retry-recursive-tempdir-cleanup-across-remaining-test-suites-01m9hwye33yceqvmb724mmc73p/` (`skip_specs: true`).

## Scope

1. `tests/delivery-operations.test.mjs`
2. `tests/delivery-operations-wave-train.mjs`
3. `tests/pages-parity.test.mjs`
4. `tests/ci-supply-chain.test.mjs`
5. `tests/implementer-sandbox.test.mjs`
6. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Zero external npm dependencies; zero added runtime overhead on the happy path.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/**`, `.github/workflows/**`, `tests/test-shards.mjs`, `tests/test-shard.test.mjs`, `tests/native-test-scheduling.test.mjs`, `tests/delivery-operations-fixture.mjs`, `tests/delivery-operations-supervisor.test.mjs`, or `tests/workflow-hardening.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 74).

## Done Looks Like

- `node --test tests/delivery-operations.test.mjs tests/pages-parity.test.mjs tests/ci-supply-chain.test.mjs tests/implementer-sandbox.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero warnings.

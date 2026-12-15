---
title: Change Brief — Harden Remaining 2-Site and Core 1-Site Recursive Tempdir Cleanups Across Test Suites
type: brief
project: ai-coding-agent-skills
slug: harden-remaining-two-site-and-one-site-tempdir-cleanup-retries
change_id: harden-remaining-two-site-and-one-site-tempdir-cleanup-retries-01m9j0yqpdyw040zkrjwt8gvd5
github_issue: "#597"
prs: "#598"
lane: shipped
status: shipped
stage: merged
worktree_head: ff0c999c1f3567ecc1557bd2c471d3f7e59def06
next_action: "PR #598 merged; awaiting batched Wave 76 archive PR"
track: loop-improvement
priority: 75
depends_on: none
scope_paths: tests/openspec-workspace.test.mjs, tests/publishing.test.mjs, tests/record-io-containment.test.mjs, tests/terminal-adapters.test.mjs, tests/delivery-runtime.test.mjs, tests/claude-packaging.test.mjs, tests/worker-handoff.test.mjs, tests/run-implementer.test.mjs, tests/pr-watch.test.mjs, tests/run-readonly-review.test.mjs, tests/check-candidate.test.mjs, tests/gate-capture.test.mjs, tests/change-guard.test.mjs, tests/evidence-retention.test.mjs, tests/implementer-runtime.test.mjs, tests/implementer-claims.test.mjs, tests/low-touch-review.test.mjs, tests/item55-finish-credits.test.mjs, tests/item55-review-concurrency.test.mjs, tests/xdg-records.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: e42ecc004b9ffec29d6dcf2d0b5b7acb81c87948
receipt_sha256: none
summary: Harden Remaining 2-Site and Core 1-Site Recursive Tempdir Cleanups Across Test Suites
---

# Change Brief: Harden Remaining 2-Site and Core 1-Site Recursive Tempdir Cleanups Across Test Suites

## Goal

Eliminate remaining macOS APFS / Windows transient `ENOTEMPTY` / `EBUSY` / `EPERM` recursive directory cleanup flakes across all 8 remaining 2-site test suites and 12 core 1-site test suites (28 sites across 20 files, extending `#575`, `#582`, and `#590`):

1. **Harden all 8 remaining 2-site test suites (16 sites):**
   - Add `maxRetries: 6, retryDelay: 50` to every bare recursive `rm` / `rmSync` directory teardown call in:
     - `tests/openspec-workspace.test.mjs` (2 sites)
     - `tests/publishing.test.mjs` (2 sites)
     - `tests/record-io-containment.test.mjs` (2 sites)
     - `tests/terminal-adapters.test.mjs` (2 sites)
     - `tests/delivery-runtime.test.mjs` (2 sites)
     - `tests/claude-packaging.test.mjs` (2 sites)
     - `tests/worker-handoff.test.mjs` (2 sites)
     - `tests/run-implementer.test.mjs` (2 sites)
2. **Harden 12 core 1-site test suites (12 sites):**
   - Add `maxRetries: 6, retryDelay: 50` to every bare recursive `rm` / `rmSync` directory teardown call in:
     - `tests/pr-watch.test.mjs`, `tests/run-readonly-review.test.mjs`, `tests/check-candidate.test.mjs`, `tests/gate-capture.test.mjs`, `tests/change-guard.test.mjs`, `tests/evidence-retention.test.mjs`, `tests/implementer-runtime.test.mjs`, `tests/implementer-claims.test.mjs`, `tests/low-touch-review.test.mjs`, `tests/item55-finish-credits.test.mjs`, `tests/item55-review-concurrency.test.mjs`, `tests/xdg-records.test.mjs` (1 site each).
   - Preserve existing `force` semantics on every updated call and leave single-file removals untouched, keeping each suite standalone with zero new cross-suite coupling or happy-path runtime overhead.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Author OpenSpec change artifacts under `openspec/changes/harden-remaining-two-site-and-one-site-tempdir-cleanup-retries-01m9j0yqpdyw040zkrjwt8gvd5/` (`skip_specs: true`).

## Scope

1. The 8 two-site and 12 one-site test files listed in `scope_paths` above
2. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Zero external npm dependencies; zero added runtime overhead on the happy path.
- Preserve existing `force` semantics on every updated call (do not silently add `force: true` to calls that intentionally omit it).
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/**`, `skills/**`, `.github/workflows/**`, `openspec/specs/**`, `tests/test-shard.test.mjs`, `tests/delivery-preflight.test.mjs`, or any 3-site test file assigned to Wave 76-B (100% file-disjoint for 3-Driver parallel Wave 76).

## Done Looks Like

- Scoped `node --test` pass across representative modified suites (`tests/openspec-workspace.test.mjs`, `tests/publishing.test.mjs`, `tests/record-io-containment.test.mjs`, `tests/terminal-adapters.test.mjs`, `tests/claude-packaging.test.mjs`, `tests/worker-handoff.test.mjs`, `tests/pr-watch.test.mjs`, `tests/run-readonly-review.test.mjs`, `tests/change-guard.test.mjs`, `tests/evidence-retention.test.mjs`, `tests/xdg-records.test.mjs`, `tests/openspec-metadata.test.mjs`, `tests/openspec-references.test.mjs`), `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings.

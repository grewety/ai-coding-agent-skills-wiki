---
title: Change Brief — Inject Fake Clock in Delivery Preflight Settle-All Test and Harden 3-Site Recursive Tempdir Cleanups
type: brief
project: ai-coding-agent-skills
slug: delivery-preflight-fake-clock-and-three-site-tempdir-cleanup-retries
change_id: delivery-preflight-fake-clock-and-three-site-tempdir-cleanup-retries-01m9j0yqm32apqsx4a3ebsqgw3
github_issue: "#596"
prs: "#600"
lane: shipped
status: shipped
stage: pr-ci
worktree_head: e837c0a7e21ed25def931d10db5ef60ff35386d4
next_action: "Watching PR #600 CI (--settle-all) for squash merge"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: tests/delivery-preflight.test.mjs, tests/openspec-metadata.test.mjs, tests/openspec-delivery.test.mjs, tests/worktree-lifecycle.test.mjs, tests/low-touch-delivery.test.mjs, tests/intent-driven-adr.test.mjs, tests/documentation.test.mjs, tests/protected-finish.test.mjs, tests/executable-specs-and-tdd.test.mjs, tests/release-notes.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: e42ecc004b9ffec29d6dcf2d0b5b7acb81c87948
receipt_sha256: none
summary: Inject Fake Clock in Delivery Preflight Settle-All Test and Harden 3-Site Recursive Tempdir Cleanups
---

# Change Brief: Inject Fake Clock in Delivery Preflight Settle-All Test and Harden 3-Site Recursive Tempdir Cleanups

## Goal

Eliminate the `~2,000 ms` real-clock regression caught by Wave 75-B R1 low finding #1 and harden all 9 remaining 3-site recursive tempdir cleanup test suites (27 sites total, extending `#575`, `#582`, and `#590`):

1. **Inject deterministic fake clock in `tests/delivery-preflight.test.mjs` (closing Wave 75-B R1 low finding #1):**
   - Update `settle-all rejects a legacy-only rollup with a hidden pending check run` (around line 102) — and any sibling `watchPullRequest` tests in `tests/delivery-preflight.test.mjs` that sleep on the real clock — to pass deterministic fake `now` and `sleep` callbacks so the test exercises retry-until-deadline `Incomplete check-run rollup` rejection in `< 10 ms` instead of sleeping `~2,000 ms` of real wall time.
2. **Harden all 9 remaining 3-site recursive tempdir cleanup suites (27 sites):**
   - Add `maxRetries: 6, retryDelay: 50` to every bare recursive `rm` / `rmSync` directory teardown call in:
     - `tests/openspec-metadata.test.mjs` (3 sites)
     - `tests/openspec-delivery.test.mjs` (3 sites)
     - `tests/worktree-lifecycle.test.mjs` (3 sites)
     - `tests/low-touch-delivery.test.mjs` (3 sites)
     - `tests/intent-driven-adr.test.mjs` (3 sites)
     - `tests/documentation.test.mjs` (3 sites)
     - `tests/protected-finish.test.mjs` (3 sites)
     - `tests/executable-specs-and-tdd.test.mjs` (3 sites)
     - `tests/release-notes.test.mjs` (3 sites)
   - Preserve existing `force` semantics on every updated call and leave single-file removals untouched, keeping each suite standalone with zero new cross-suite coupling or happy-path runtime overhead.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Author OpenSpec change artifacts under `openspec/changes/delivery-preflight-fake-clock-and-three-site-tempdir-cleanup-retries-01m9j0yqm32apqsx4a3ebsqgw3/` (`skip_specs: true`).

## Scope

1. `tests/delivery-preflight.test.mjs`
2. `tests/openspec-metadata.test.mjs`
3. `tests/openspec-delivery.test.mjs`
4. `tests/worktree-lifecycle.test.mjs`
5. `tests/low-touch-delivery.test.mjs`
6. `tests/intent-driven-adr.test.mjs`
7. `tests/documentation.test.mjs`
8. `tests/protected-finish.test.mjs`
9. `tests/executable-specs-and-tdd.test.mjs`
10. `tests/release-notes.test.mjs`
11. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Zero external npm dependencies; zero added runtime overhead on the happy path.
- Preserve existing `force` semantics on every updated call (do not silently add `force: true` to calls that intentionally omit it).
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/**`, `skills/**`, `.github/workflows/**`, `openspec/specs/**`, `tests/test-shard.test.mjs`, or any test file assigned to Wave 76-C (100% file-disjoint for 3-Driver parallel Wave 76).

## Done Looks Like

- `node --test tests/delivery-preflight.test.mjs tests/openspec-metadata.test.mjs tests/openspec-delivery.test.mjs tests/worktree-lifecycle.test.mjs tests/low-touch-delivery.test.mjs tests/intent-driven-adr.test.mjs tests/documentation.test.mjs tests/protected-finish.test.mjs tests/executable-specs-and-tdd.test.mjs tests/release-notes.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, and `settle-all rejects a legacy-only rollup with a hidden pending check run` completes in `< 50 ms`.

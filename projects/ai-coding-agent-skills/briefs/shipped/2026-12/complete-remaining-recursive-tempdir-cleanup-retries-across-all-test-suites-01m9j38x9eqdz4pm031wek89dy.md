---
title: Change Brief — Complete Remaining 31 Recursive Tempdir Cleanup Retries Across All 20 Remaining Test Suites
type: brief
project: ai-coding-agent-skills
slug: complete-remaining-recursive-tempdir-cleanup-retries-across-all-test-suites
change_id: complete-remaining-recursive-tempdir-cleanup-retries-across-all-test-suites-01m9j38x9eqdz4pm031wek89dy
github_issue: 604
lane: shipped
status: shipped
stage: implementing
worktree_head: e42ecc00
next_action: Driver W77-C hardening all 31 remaining recursive tempdir cleanup sites across 20 test suites in worktree
track: loop-improvement
priority: 75
depends_on: none
scope_paths: tests/agent-setup.test.mjs, tests/agy-implementer.test.mjs, tests/claude-packaging.test.mjs, tests/external-verification.test.mjs, tests/generator-safety.test.mjs, tests/git-environment.test.mjs, tests/herdr-selection.test.mjs, tests/intent-driven-adr.test.mjs, tests/local-profile-installation.test.mjs, tests/low-touch-delivery.test.mjs, tests/native-installation.test.mjs, tests/openspec-delivery.test.mjs, tests/openspec-integration.test.mjs, tests/openspec-metadata.test.mjs, tests/openspec-naming.test.mjs, tests/openspec-routing.test.mjs, tests/orca-environment-support.test.mjs, tests/planning-boundary.test.mjs, tests/well-known-skills.test.mjs, tests/wiki-bootstrap-installers.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 9f6bf8db
receipt_sha256: 1a674380
prs: "607, 608"
summary: "Added maxRetries: 6, retryDelay: 50 to all 31 remaining bare recursive rm/rmSync calls across 20 test suites preserving force semantics and reaching 100% retry coverage across all 75 tests/*.test.mjs files (Issue #604, PR #607 at 9f6bf8db, Archive PR #608 at 1a674380)"
---

# Change Brief: Complete Remaining 31 Recursive Tempdir Cleanup Retries Across All 20 Remaining Test Suites

## Goal

Finish 100% recursive directory removal retry hardening across the entire 75-file `tests/` directory (completing the rollout started in `#575`, `#582`, `#590`, `#596`, `#597` and closing Wave 76-B R1 low #1 and Wave 76-C R1 low #1) so zero bare `rm`/`rmSync(..., { recursive: true })` calls remain anywhere in `tests/*.test.mjs`:

1. **Harden all 15 remaining 1-site test suites (15 sites):**
   - Add `maxRetries: 6, retryDelay: 50` to every bare recursive `rm` / `rmSync` call in:
     - `tests/agent-setup.test.mjs` (1 site)
     - `tests/agy-implementer.test.mjs` (1 site)
     - `tests/external-verification.test.mjs` (1 site)
     - `tests/generator-safety.test.mjs` (1 site)
     - `tests/git-environment.test.mjs` (1 site)
     - `tests/herdr-selection.test.mjs` (1 site)
     - `tests/local-profile-installation.test.mjs` (1 site)
     - `tests/native-installation.test.mjs` (1 site)
     - `tests/openspec-integration.test.mjs` (1 site)
     - `tests/openspec-naming.test.mjs` (1 site)
     - `tests/openspec-routing.test.mjs` (1 site)
     - `tests/orca-environment-support.test.mjs` (1 site)
     - `tests/planning-boundary.test.mjs` (1 site)
     - `tests/well-known-skills.test.mjs` (1 site)
     - `tests/wiki-bootstrap-installers.test.mjs` (1 site)
2. **Harden all 16 remaining mid-test recursive `rm` / `rmSync` sites across 5 suites (closing Wave 76-B R1 low #1 & Wave 76-C R1 low #1):**
   - Add `maxRetries: 6, retryDelay: 50` to the remaining bare recursive directory removals in:
     - `tests/openspec-metadata.test.mjs` (7 sites: lines 293, 311, 316, 322, 327, 382, 385)
     - `tests/low-touch-delivery.test.mjs` (5 sites: lines 123, 176, 260, 362, 491)
     - `tests/claude-packaging.test.mjs` (2 sites: lines 428, 444)
     - `tests/intent-driven-adr.test.mjs` (1 site: line 187)
     - `tests/openspec-delivery.test.mjs` (1 site: line 259)
   - Preserve existing `force` semantics on every updated call and leave single-file removals untouched, keeping each suite standalone with zero new cross-suite coupling or happy-path runtime overhead.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Author OpenSpec artifacts under `openspec/changes/complete-remaining-recursive-tempdir-cleanup-retries-across-all-test-suites-01m9j38x9eqdz4pm031wek89dy/` (`skip_specs: true`).

## Scope

1. The 20 test files listed in `scope_paths` above (31 sites total)
2. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Zero external npm dependencies; zero added runtime overhead on the happy path.
- Preserve existing `force` semantics on every updated call (do NOT silently add `force: true` to calls that intentionally omit it).
- After this change, zero bare recursive `rm`/`rmSync` calls remain across `tests/*.test.mjs`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/**`, `skills/**`, `.github/workflows/**`, `openspec/specs/**`, `tests/test-shard.test.mjs`, or `tests/run-readonly-review.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 77).

## Done Looks Like

- Scoped `node --test` pass across representative modified suites (`tests/agent-setup.test.mjs`, `tests/claude-packaging.test.mjs`, `tests/external-verification.test.mjs`, `tests/generator-safety.test.mjs`, `tests/git-environment.test.mjs`, `tests/herdr-selection.test.mjs`, `tests/local-profile-installation.test.mjs`, `tests/native-installation.test.mjs`, `tests/openspec-metadata.test.mjs`, `tests/openspec-naming.test.mjs`, `tests/openspec-routing.test.mjs`, `tests/orca-environment-support.test.mjs`, `tests/planning-boundary.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/wiki-bootstrap-installers.test.mjs`, `tests/openspec-references.test.mjs`), `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and zero bare recursive `rm`/`rmSync` calls remaining in `tests/*.test.mjs`.

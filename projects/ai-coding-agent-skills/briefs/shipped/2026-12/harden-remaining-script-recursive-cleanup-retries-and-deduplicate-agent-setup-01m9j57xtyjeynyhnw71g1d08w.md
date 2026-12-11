---
title: Change Brief — Harden Remaining 6 Script Recursive Tempdir Cleanup Retries and Deduplicate agent-setup Nested Retry
type: brief
project: ai-coding-agent-skills
slug: harden-remaining-script-recursive-cleanup-retries-and-deduplicate-agent-setup
change_id: harden-remaining-script-recursive-cleanup-retries-and-deduplicate-agent-setup-01m9j57xtyjeynyhnw71g1d08w
github_issue: 611
lane: shipped
status: shipped
stage: implementing
next_action: Driver W78-C hardening last 6 script recursive cleanup retries and deduplicating agent-setup
worktree_head: 1a674380f9285f19dc1901d11685fb24ed7cd458
track: loop-improvement
priority: 75
depends_on: none
scope_paths: scripts/build-distribution.mjs, scripts/build-well-known-skills.mjs, scripts/check-candidate.mjs, scripts/install-local-skills.mjs, scripts/worktree-lifecycle.mjs, tests/agent-setup.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: b076c58bd43e20ed0667c910070535d2ab4b3ff6
receipt_sha256: none
prs: "612, 615"
summary: "Hardened all 6 remaining top-level scripts/*.mjs recursive rm/rmSync sites with maxRetries:6/retryDelay:50 and deduplicated nested Windows retry in tests/agent-setup.test.mjs"
---

# Change Brief: Harden Remaining 6 Script Recursive Tempdir Cleanup Retries and Deduplicate agent-setup Nested Retry

## Goal

Eliminate the last 6 bare recursive `rm`/`rmSync` directory removal calls across `scripts/*.mjs` (bringing the entire `scripts/` + `tests/` repository to 100% Windows `EBUSY`/`ENOTEMPTY` cleanup retry coverage) and close Wave 77-C (`#604`) R1 low finding #1 in `tests/agent-setup.test.mjs`:

1. **Harden all 6 remaining bare recursive `rm` / `rmSync` calls in `scripts/*.mjs`:**
   - Add `maxRetries: 6, retryDelay: 50` (preserving existing `force` semantics on every site!) to:
     - `scripts/build-distribution.mjs:215`: `await rm(downloads, { recursive: true, force: true, maxRetries: 6, retryDelay: 50 });`
     - `scripts/build-well-known-skills.mjs:99`: `await rm(endpoint, { recursive: true, force: true, maxRetries: 6, retryDelay: 50 });`
     - `scripts/check-candidate.mjs:676`: `if (scratch) await check("scratch_cleanup", () => rmSync(scratch, { recursive: true, force: true, maxRetries: 6, retryDelay: 50 }));`
     - `scripts/check-candidate.mjs:714`: `rmSync(stage, { recursive: true, force: true, maxRetries: 6, retryDelay: 50 });`
     - `scripts/install-local-skills.mjs:554`: `for (const directory of staging.values()) await rm(directory, { recursive: true, force: true, maxRetries: 6, retryDelay: 50 });`
     - `scripts/worktree-lifecycle.mjs:450`: `rmSync(link, { recursive: true, maxRetries: 6, retryDelay: 50 });` (MUST preserve absence of `force: true`!)
   - Confirm via static scan that zero bare recursive `rm`/`rmSync` calls remain across `scripts/*.mjs` and `tests/*.mjs`.
2. **Close Wave 77-C R1 low finding #1 (`tests/agent-setup.test.mjs:28-38`):**
   - Eliminate the nested retry inside `removeFixture` on Windows where `rmSync(root, { recursive: true, force: true, maxRetries: 6, retryDelay: 50 })` currently nests synchronous linear backoff inside an outer 11-attempt async `delay((attempt + 1) * 100)` loop (`5.5 s` comment became inaccurate, worst-case `+11.5 s` event-loop blocking): use non-blocking `await rm(root, { recursive: true, force: true })` inside the explicit 11-attempt async `5.5 s` retry loop (or a single non-nested retry mechanism with an accurate comment) so the retry behavior is non-nested, non-blocking, and matches its comment exactly.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Author OpenSpec artifacts under `openspec/changes/harden-remaining-script-recursive-cleanup-retries-and-deduplicate-agent-setup-01m9j57xtyjeynyhnw71g1d08w/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/build-distribution.mjs`
2. `scripts/build-well-known-skills.mjs`
3. `scripts/check-candidate.mjs`
4. `scripts/install-local-skills.mjs`
5. `scripts/worktree-lifecycle.mjs`
6. `tests/agent-setup.test.mjs`
7. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Zero external npm dependencies; zero added runtime overhead on the happy path.
- Preserve existing `force` semantics on every updated site (specifically, do NOT add `force: true` to `scripts/worktree-lifecycle.mjs:450`).
- Keep `scripts/check-candidate.mjs` strictly `< 49,500 B` (currently `39,852 B`).
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 78).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/agent-setup.test.mjs,tests/check-candidate.test.mjs,tests/worktree-lifecycle.test.mjs,tests/local-profile-installation.test.mjs,tests/well-known-skills.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and zero bare recursive `rm`/`rmSync` calls remaining in `scripts/*.mjs`.

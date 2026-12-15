---
title: Change Brief — Extract Recursive Cleanup Guard Module for Headroom, Reject Zero maxRetries, and Guard Symlinks and Budget
type: brief
project: ai-coding-agent-skills
slug: check-candidate-cleanup-guard-extraction-and-budget-hardening
change_id: check-candidate-cleanup-guard-extraction-and-budget-hardening-01m9j9en0dep0e60r10m5gmqc8
github_issue: 625
prs: "627, 629"
lane: shipped
status: shipped
stage: merged-pending-archive
worktree_head: 88fc56c590faafcddeb5c5f0a6908d03104ee527
next_action: "PR #627 merged at 88fc56c5; queued for batched Wave 80 archive PR"
track: loop-improvement
priority: 80
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/recursive-cleanup-check.mjs, scripts/AGENTS.md, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 88fc56c590faafcddeb5c5f0a6908d03104ee527
receipt_sha256: none
summary: "Extract scripts/recursive-cleanup-check.mjs (check-candidate.mjs 40,743 B), reject non-positive/NaN/Infinity/undefined maxRetries, validate scan paths, and enforce 100ms headroom alert"
---

# Change Brief: Extract Recursive Cleanup Guard Module for Headroom, Reject Zero maxRetries, and Guard Symlinks and Budget

## Goal

Reclaim byte-cap headroom in `scripts/check-candidate.mjs` (currently `45,916 B / 49,500 B`, `92.8%` of cap — above the `90%` retrospective headroom threshold) and close both actionable Wave 79-C (`#618`) R2 low advisory findings (`scripts/check-candidate.mjs:450, 499`):

1. **Extract the recursive cleanup retry analyzer into `scripts/recursive-cleanup-check.mjs`:**
   - Move the `recursive_cleanup_retries` scanning/tokenizing logic out of `scripts/check-candidate.mjs` into a dedicated helper module `scripts/recursive-cleanup-check.mjs` (following the established `scripts/matrix-parity.mjs`, `scripts/fixture-duration-parity.mjs`, and `scripts/script-static-scope.mjs` modular pattern) and document its ownership in `scripts/AGENTS.md`.
   - Bring `scripts/check-candidate.mjs` cleanly back below `42,500 B` (`> 7,000 B` headroom below `49,500 B`).
2. **Reject non-positive `maxRetries` values (Wave 79-C R2 low #1, line 450):**
   - Require `maxRetries` on `{ recursive: true, ... }` `rm`/`rmSync` calls to be a positive integer literal (`>= 1`) or non-literal expression rather than accepting `maxRetries: 0` or negative numbers (`0` retries provides zero Windows `EBUSY`/`EPERM` protection).
3. **Harden filesystem walk against symlinks/special entries & enforce `< 100 ms` scan budget headroom (Wave 79-C R2 low #3, line 499):**
   - Scan tracked/regular `.mjs` files cleanly without crashing if a symlink or non-regular entry exists under `scripts/` or `tests/` (or emit a clear diagnostic instead of an unhandled throw).
   - Emit a `headroomAlerts` entry in `check-candidate.mjs` if `recursive_cleanup_retries` exceeds `100 ms` (or add a budget regression assertion in `tests/check-candidate.test.mjs`) so future performance regressions are caught automatically.
   - Add deterministic unit tests in `tests/check-candidate.test.mjs` covering `maxRetries: 0` rejection, negative `maxRetries` rejection, symlink/special-entry handling, and the extracted module contract.
4. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Author OpenSpec artifacts under `openspec/changes/check-candidate-cleanup-guard-extraction-and-budget-hardening-01m9j9en0dep0e60r10m5gmqc8/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/check-candidate.mjs`
2. `scripts/recursive-cleanup-check.mjs`
3. `scripts/AGENTS.md`
4. `tests/check-candidate.test.mjs`
5. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Zero external npm dependencies; `recursive_cleanup_retries` scan remains `< 50 ms` on the full repo.
- `scripts/check-candidate.mjs` drops strictly `< 43,000 B` (and `scripts/recursive-cleanup-check.mjs` well below `49,500 B`).
- Keep the single narrow exemption for the intentional async outer retry loop in `tests/agent-setup.test.mjs`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 80).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and `scripts/check-candidate.mjs < 43,000 B`.

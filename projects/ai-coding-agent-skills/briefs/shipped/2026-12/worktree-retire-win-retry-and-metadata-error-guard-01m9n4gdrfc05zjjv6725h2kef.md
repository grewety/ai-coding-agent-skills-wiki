---
title: Change Brief — Harden Windows Worktree Retire Retry and Guard Non-Error Metadata Throws
type: brief
project: ai-coding-agent-skills
slug: worktree-retire-win-retry-and-metadata-error-guard
change_id: worktree-retire-win-retry-and-metadata-error-guard-01m9n4gdrfc05zjjv6725h2kef
github_issue: 827
prs: "829, 831"
lane: shipped
status: shipped
stage: merged
next_action: "PR #829 merged at c4c45345; awaiting W112-B merge for batched archive PR"
worktree_head: c4c4534588fba1379fbde59089ad2a640242ea1f
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/worktree-lifecycle.mjs, scripts/validate-openspec-metadata.mjs, tests/worktree-lifecycle.test.mjs, tests/openspec-metadata.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: c4c45345
receipt_sha256: none
summary: "Added bounded Windows worktree retire retry & verified residual cleanup in worktree-lifecycle.mjs and guarded non-Error throws in validate-openspec-metadata.mjs (#827, PR #829, Archive #831)"
---

# Change Brief: Harden Windows Worktree Retire Retry & Guard Non-Error Metadata Throws

## Goal

Eliminate two concrete Wave 111 reliability gaps while remaining 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 112-B (`reviewer-remaining-monoliths-split-and-w111-polish-01m9n4gdt844jsy79ra7bge1nx`):

1. **Bounded retry & cleanup on transient Windows `Permission denied` during `scripts/worktree-lifecycle.mjs` `retire`:**
   - During Wave 111-B closeout on Windows, `git worktree remove` failed once with `Permission denied` right after closing the Driver/reviewer process, deregistering the worktree from `git worktree list` while leaving the directory and local branch behind (making a subsequent `worktree-lifecycle.mjs retire` fail with `Expected a registered linked worktree of the primary checkout`).
   - Add bounded retry-with-backoff (e.g., short retries on transient `Permission denied` / `EACCES` / `EBUSY` / `EPERM`) around `git worktree remove` and residual directory removal during `retire` in `scripts/worktree-lifecycle.mjs`, ensuring branch deletion (`--delete-branch`) still completes cleanly if the worktree was already deregistered on an earlier retry attempt.
   - Add focused deterministic unit tests in `tests/worktree-lifecycle.test.mjs` covering transient retire failure retry recovery and failure-after-exhaustion diagnostics without flakiness or real filesystem races.
2. **Guard non-`Error` thrown values in `scripts/validate-openspec-metadata.mjs` (`readText`) (Wave 111-A R1 advisory):**
   - In `readText`, check `error instanceof Error` (or use optional chaining / `String(error)`) before accessing `error.code` and `error.message` so a non-`Error` throw (`null`, `undefined`, or primitive) is wrapped cleanly with `{ cause: error }` instead of masking the failure with a `TypeError`.
   - Add a focused unit test in `tests/openspec-metadata.test.mjs` covering non-`Error` rejection/throw wrapping alongside existing `Error` cause/stack/code tests.

## Scope

1. `scripts/worktree-lifecycle.mjs` (`29.1 KB`)
2. `scripts/validate-openspec-metadata.mjs` (`12.4 KB`)
3. `tests/worktree-lifecycle.test.mjs`
4. `tests/openspec-metadata.test.mjs`
5. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/worktree-retire-win-retry-and-metadata-error-guard-01m9n4gdrfc05zjjv6725h2kef/`

## Hard Invariants

- **STRICTLY DISJOINT FROM WAVE 112-B:** Do NOT touch `skills/**`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/**`, `.claude-plugin/**`, `openspec/specs/**`, or packaging/reviewer tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/low-touch-review.test.mjs`, `tests/review-candidate.test.mjs`, `tests/review-direct-runtime.test.mjs`).
- Keep `scripts/worktree-lifecycle.mjs` and `scripts/validate-openspec-metadata.mjs` well below `46,000 B` warn / `50,000 B` cap with uniform 2-space indentation and zero new dynamic SAST sink violations.

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/worktree-lifecycle.test.mjs,tests/openspec-metadata.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

---
title: Change Brief — Session-Rotation Preflight Contract and Wave-Plan Edge Tests
type: brief
project: wiki
slug: wiki-session-rotation-preflight-contract-and-edge-tests
change_id: wiki-session-rotation-preflight-contract-and-edge-tests-01m9bxsa7dv7t0y1yr745tfpze
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Implementing checkCleanGitRepo fail-closed return contract and wave-plan/Herdr edge tests
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/session-rotation.mjs, scripts/session-rotation.test.mjs
scope_specs: none
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 710d1ebbb51462503708c2776bbdbcbec6de7645
receipt_sha256: none
summary: "Wave 33 shipped Windows 8-shard rebalance (-1m10s max shard, 5m27s->4m17s) + pinned baseSha in run-readonly-review + worktree-lifecycle --help (#385, PR #388, e54bee5), lightweight pages-parity oversized fixture + Archive R1 spec wording polish (#386, PR #387, d21a8c4), combined OpenSpec archive (PR #389, 77ca978, 0 findings), and wiki session-rotation preflight return contract + edge tests (710d1eb)"
---

# Change Brief: Session-Rotation Preflight Contract and Wave-Plan Edge Tests

## Goal

Close all 3 actionable W32-C Claude Opus 5.5 R1 low advisories in `scripts/session-rotation.mjs` and `scripts/session-rotation.test.mjs`:

1. **Unify `checkCleanGitRepo` Fail-Closed Error Contract (`scripts/session-rotation.mjs`):**
   - Currently `checkCleanGitRepo` returns a reason string when `git status`/`git worktree` fails (which `executeRotation` wraps as `{ ok: false, safeToRetirePredecessor: false }`), but throws an `Error` when a checkout is dirty or has leftover linked worktrees.
   - Make `checkCleanGitRepo` return consistent fail-closed reason strings for dirty checkouts and leftover linked worktrees too so programmatic callers of `executeRotation` receive a uniform `{ ok: false, safeToRetirePredecessor: false, reason }` result (while CLI `main()` continues exiting with code 1 and closing zero panes).
2. **Add Dedicated Edge-Case & Explicit Assertion Coverage (`scripts/session-rotation.test.mjs`):**
   - Add focused unit tests for the `wave-plan` fail-closed branches: invalid JSON output, non-object JSON payload (e.g., `[]` or `null`), and empty `--pointer` output — verifying `{ ok: false, safeToRetirePredecessor: false }` and zero pane create/list/close commands.
   - Add an explicit test for Herdr `split` failure (`status: 1`) with `stdout: undefined` and `stderr: undefined`, and assert explicitly that zero `list`/`close` pane commands ran and no `TypeError` was thrown across the failure tests.
   - Update/add unit tests for dirty checkout and leftover linked worktree returning `{ ok: false, safeToRetirePredecessor: false }` cleanly with zero pane mutations.

## Problem Statement

Observed in Wave 32:
- W32-C Claude Opus 5.5 R1 (`848f816`) noted mixed return-vs-throw error handling in `checkCleanGitRepo`, untested invalid-JSON / non-object / empty-pointer `wave-plan` branches, and indirect `list`/`close` assertions plus missing `Herdr split status: 1, stdout: undefined` coverage.

## Scope

1. Consistent fail-closed `checkCleanGitRepo` return handling in `scripts/session-rotation.mjs`.
2. Expanded edge-case and explicit-assertion unit tests in `scripts/session-rotation.test.mjs`.

## Hard Invariants

- Strictly fail-closed: dirty checkouts, leftover worktrees, invalid `wave-plan` outputs, or runner failures MUST return `ok: false, safeToRetirePredecessor: false`, exit CLI with code 1, and close zero stale panes.
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`) or `briefs/**`.

## Done Looks Like

- `checkCleanGitRepo` and `executeRotation` use a single consistent fail-closed return contract, all `wave-plan` edge branches and Herdr/Orca `undefined`/`Buffer` failure paths have explicit unit tests, and dual-CWD tests plus `wiki-check --strict` pass.

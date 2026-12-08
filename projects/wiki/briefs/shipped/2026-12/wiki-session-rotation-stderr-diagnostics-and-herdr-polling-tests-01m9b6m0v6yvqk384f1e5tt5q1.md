---
title: Change Brief — Session-Rotation Stderr Diagnostics and Herdr Polling Tests
type: brief
project: wiki
slug: wiki-session-rotation-stderr-diagnostics-and-herdr-polling-tests
change_id: wiki-session-rotation-stderr-diagnostics-and-herdr-polling-tests-01m9b6m0v6yvqk384f1e5tt5q1
github_issue: null
lane: shipped
status: shipped
stage: implementing
worktree_head: 88c4b920ebf915a32ec61556656395d6b364a6ae
next_action: Driver W29-C implementing session-rotation timeout stderr diagnostics, Herdr polling/timeout tests, and post-deadline discard coverage
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/session-rotation.mjs, scripts/session-rotation.test.mjs
scope_specs: none
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 6d75848e869a8f2697e29ac0bbe6a710e5ea64ac
receipt_sha256: none
summary: "Preserve bounded pane-read stderr on session-rotation startup-verify timeouts, add deterministic Herdr polling/timeout tests, and document/test post-deadline fail-closed discard"
---

# Change Brief: Session-Rotation Stderr Diagnostics and Herdr Polling Tests

## Goal

Close all 3 W28-C Claude Opus 5.5 R1 low advisories in `scripts/session-rotation.mjs` and `scripts/session-rotation.test.mjs` so startup-verification failures report actionable pane-read errors and Herdr polling matches Orca's fail-closed test coverage:

1. **Preserve last non-zero pane-read stderr on polling timeout (`scripts/session-rotation.mjs`, `scripts/session-rotation.test.mjs`):**
   - Currently, when `executeRotation` retries non-zero `orca terminal read` / `herdr pane read` exits until `verifyTimeoutMs` expires, the returned timeout `reason` drops the last non-zero read's `stderr`, obscuring real CLI/transport errors.
   - Track the last non-zero read failure's `stderr` (trimmed and bounded) during startup-verification polling and append it to the timeout `reason` when verification fails closed.
2. **Add deterministic Herdr startup-polling & fail-closed timeout tests (`scripts/session-rotation.test.mjs`):**
   - Add unit tests covering the Herdr read path (`herdr pane read`) for both (a) delayed active-turn verification on a later poll attempt -> succeeds and closes stale Herdr panes, and (b) unverified timeout with non-zero `stderr` -> fails closed (`ok: false`, `safeToRetirePredecessor: false`), closes zero stale panes, and surfaces the last read `stderr` in `reason`.
3. **Document & test post-deadline fail-closed discard (`scripts/session-rotation.mjs`, `scripts/session-rotation.test.mjs`):**
   - Add a concise comment documenting that a read completing after `verifyTimeoutMs` expires (`remainingMs < 0`) is conservatively discarded fail-closed even if active, and cover this boundary explicitly in a deterministic unit test using injectable `now`.

## Problem Statement

Observed in Wave 28:
- W28-C Claude Opus 5.5 R1 noted that startup polling dropped the last non-zero read `stderr` on timeout, lacked Herdr polling/timeout unit tests, and left post-deadline discard undocumented.

## Scope

1. Update `scripts/session-rotation.mjs` to retain last read `stderr` in timeout `reason` and document post-deadline fail-closed discard.
2. Expand `scripts/session-rotation.test.mjs` with Herdr polling/timeout tests, stderr diagnostic verification, and post-deadline boundary coverage.

## Hard Invariants

- Strictly fail-closed: unverified panes or reads completing past `verifyTimeoutMs` MUST return `ok: false, safeToRetirePredecessor: false` and close zero stale Supervisor panes.
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`) or `briefs/**`.

## Done Looks Like

- Startup-verification timeouts surface the last non-zero read `stderr`, Herdr polling and post-deadline fail-closed boundaries are covered by deterministic unit tests, and all dual-CWD tests and `wiki-check --strict` pass.

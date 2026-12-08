---
title: Change Brief — Session-Rotation Stderr Normalization and Ordering Tests
type: brief
project: wiki
slug: wiki-session-rotation-stderr-normalization-and-ordering-tests
change_id: wiki-session-rotation-stderr-normalization-and-ordering-tests-01m9bpe5hm96evmfshvcwhsze9
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Driver W31-C implementing session-rotation normalizeStderr and ordering tests
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/session-rotation.mjs, scripts/session-rotation.test.mjs
scope_specs: none
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 2e8815f5
receipt_sha256: none
summary: "Extracted normalizeStderr helper across all runner stderr sites in session-rotation.mjs and tightened Herdr list-before-close ordering & Buffer-stderr fail-closed tests (48/48 dual-CWD tests, Claude Opus 5.5 R1 approve)"
---

# Change Brief: Session-Rotation Stderr Normalization and Ordering Tests

## Goal

Close all 3 W30-C Claude Opus 5.5 R1 low advisories in `scripts/session-rotation.mjs` and `scripts/session-rotation.test.mjs`:

1. **Consistent safe `stderr` normalization across all runner sites (`scripts/session-rotation.mjs`, `scripts/session-rotation.test.mjs`):**
   - Extract a small `normalizeStderr(stderr)` helper (`String(stderr ?? "").trim()`) and use it across ALL runner-result `stderr` accesses in `scripts/session-rotation.mjs` (Herdr split/send-text/read/close and Orca create/send/read/close failure paths, not only startup polling) so custom runners returning a `Buffer` or `undefined` never throw anywhere.
   - Add a focused unit test verifying Buffer/undefined stderr on a non-poll runner failure (e.g. Herdr split or Orca create) fails closed cleanly without throwing a `TypeError`.
2. **Tighten Herdr command-ordering and Buffer-stderr fail-closed assertions (`scripts/session-rotation.test.mjs`):**
   - In the Herdr startup-verification test, assert semantically that `pane list --json` executes BEFORE the first `pane close` command (preserving ordering without relying on hardcoded command indexes).
   - In the Buffer-stderr timeout test, explicitly assert `closedStaleHandles` is empty (`[]`) and zero `list`/`close` commands ran.

## Problem Statement

Observed in Wave 30:
- W30-C Claude Opus 5.5 R1 noted 3 consistency lows: non-poll `.stderr.trim()` call sites could still throw on Buffer/undefined stderr, the refactored Herdr semantic test dropped the `list` before `close` ordering assertion, and the Buffer-stderr test didn't assert `closedStaleHandles: []` / zero close calls.

## Scope

1. Consistent `normalizeStderr` helper in `scripts/session-rotation.mjs`.
2. Strengthened unit tests in `scripts/session-rotation.test.mjs`.

## Hard Invariants

- Strictly fail-closed: unverified panes or runner failures still return `ok: false, safeToRetirePredecessor: false` and close zero stale panes.
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`) or `briefs/**`.

## Done Looks Like

- All runner stderr call sites in `session-rotation.mjs` safely coerce Buffer/undefined stderr, Herdr semantic tests assert `list`-before-`close` ordering and Buffer-stderr fail-closed invariants, and all dual-CWD tests plus `wiki-check --strict` pass.

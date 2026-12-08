---
title: Change Brief — Session-Rotation Stderr Hardening and Herdr Test Decoupling
type: brief
project: wiki
slug: wiki-session-rotation-stderr-hardening-and-herdr-test-decoupling
change_id: wiki-session-rotation-stderr-hardening-and-herdr-test-decoupling-01m9bah1yvx3aw6scpnpg4rebx
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Driver implementing W30-C in isolated worktree
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/session-rotation.mjs, scripts/session-rotation.test.mjs
scope_specs: none
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 843ce036e004b7d617b321517fb0fd06c1498d72
receipt_sha256: none
summary: Hardened session-rotation.mjs Buffer/non-empty stderr retention and semantic Herdr test assertions
---

# Change Brief: Session-Rotation Stderr Hardening and Herdr Test Decoupling

## Goal

Close the actionable W29-C Claude Opus 5.5 R1 low advisories in `scripts/session-rotation.mjs` and `scripts/session-rotation.test.mjs`:

1. **Preserve last non-empty stderr & handle Buffer stderr safely (`scripts/session-rotation.mjs`, `scripts/session-rotation.test.mjs`):**
   - Wrap `readRes.stderr` with `String(readRes.stderr ?? "")` so custom runners returning a `Buffer` never throw.
   - Update `lastReadStderr` only when the normalized trimmed stderr from a non-zero read is non-empty, so a later non-zero read with empty stderr never erases an earlier actionable diagnostic message.
   - Add deterministic unit tests covering (a) Buffer `stderr` input, and (b) non-empty stderr on poll 1 followed by empty stderr on poll 2 retaining poll 1's diagnostic in the timeout `reason`.
2. **Decouple Herdr startup test from hardcoded command index (`scripts/session-rotation.test.mjs`):**
   - Replace the brittle `paneCommands.slice(3)` assertion in the Herdr startup-verification test with semantic filtering on the recorded pane commands (e.g., matching `pane read` / `pane close` subcommands) so future launch-step additions do not break the regression test.

## Problem Statement

Observed in Wave 29:
- W29-C Claude Opus 5.5 R1 noted that an empty stderr on a later non-zero poll overwrote an earlier diagnostic, Buffer `stderr` was not string-coerced, and the Herdr success test relied on `paneCommands.slice(3)`.

## Scope

1. Harden stderr handling in `scripts/session-rotation.mjs`.
2. Expand and decouple unit tests in `scripts/session-rotation.test.mjs`.

## Hard Invariants

- Strictly fail-closed: unverified panes or post-deadline reads still return `ok: false, safeToRetirePredecessor: false` and close zero stale panes.
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`) or `briefs/**`.

## Done Looks Like

- `session-rotation.mjs` safely stringifies Buffer stderr and preserves the last non-empty stderr across polling timeouts, Herdr tests assert semantically without fragile index slicing, and all dual-CWD tests plus `wiki-check --strict` pass.

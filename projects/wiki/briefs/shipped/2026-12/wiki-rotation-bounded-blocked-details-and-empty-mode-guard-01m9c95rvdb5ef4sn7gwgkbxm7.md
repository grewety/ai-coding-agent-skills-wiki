---
title: Change Brief — Session-Rotation Bounded Blocked Details and Empty-Mode Guard
type: brief
project: wiki
slug: wiki-rotation-bounded-blocked-details-and-empty-mode-guard
change_id: wiki-rotation-bounded-blocked-details-and-empty-mode-guard-01m9c95rvdb5ef4sn7gwgkbxm7
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Driver W38-C implementing bounded blocked-lane details and empty-mode guard
track: loop-improvement
priority: 84
depends_on: none
scope_paths: scripts/session-rotation.mjs, scripts/session-rotation.test.mjs
scope_specs: none
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 1c8da3457c0bdd7940ec2aac8e201cdfc29fe70a
receipt_sha256: none
summary: "Bounded/sanitized blocked-lane diagnostics, explicit inconsistent mode:empty guard, and bounded readiness-lint timeout in session-rotation.mjs (Claude Opus 5.5 R2 approved)"
---

# Change Brief: Session-Rotation Bounded Blocked Details and Empty-Mode Guard

## Goal

Close all three Wave 37-C Claude Opus 5.5 R1 low advisories (`9f86f512`) in `scripts/session-rotation.mjs` and `scripts/session-rotation.test.mjs`:

1. **Bound and sanitize blocked-lane diagnostic details (`scripts/session-rotation.mjs`, `scripts/session-rotation.test.mjs`):**
   - Close Wave 37-C Claude R1 Low #1: blocked-lane reasons currently concatenate every excluded entry and readiness message verbatim with no length cap or control-character stripping, allowing large or unusual `next/` lanes to emit multi-line or unbounded `reason` strings.
   - Sanitize control characters / newlines to single spaces, cap the displayed detail items (for example, first `N` entries plus `"+K more"`), and enforce a bounded total reason length while keeping fail-closed `{ ok: false, safeToRetirePredecessor: false }`.

2. **Report inconsistent `mode: "empty"` payloads accurately (`scripts/session-rotation.mjs`, `scripts/session-rotation.test.mjs`):**
   - Close Wave 37-C Claude R1 Low #2: when `wave-plan` returns `mode: "empty"` alongside a non-empty `briefs` array, emit an explicit `"inconsistent payload"` diagnostic rather than misleadingly claiming `"unsupported recommendation mode \"empty\""`.

3. **Explicit timeout and comment on the diagnostics-only `--readiness-lint` subprocess (`scripts/session-rotation.mjs`, `scripts/session-rotation.test.mjs`):**
   - Close Wave 37-C Claude R1 Low #3: pass an explicit bounded timeout option to the diagnostics-only second `wave-plan --readiness-lint` call and document concisely in code that the second call is diagnostics-only, with focused unit tests in `scripts/session-rotation.test.mjs`.

## Problem Statement

Observed in Wave 37-C (`9f86f512`) Claude Opus 5.5 R1 review:
- Blocked-lane diagnostics lack entry-count caps, total length bounds, and control-character sanitization.
- `mode: "empty"` with non-empty `briefs` emits a misleading `"unsupported recommendation mode"` message.
- The secondary diagnostics-only `wave-plan --readiness-lint` invocation relies on an implicit default timeout without a clear comment explaining its diagnostics-only role.

## Scope

1. Sanitized/bounded blocked-lane reason formatting, explicit `mode: "empty"` inconsistent-payload diagnostic, and bounded timeout + comment on the diagnostics-only `--readiness-lint` call in `scripts/session-rotation.mjs`.
2. Focused unit tests in `scripts/session-rotation.test.mjs` covering all three behaviors.

## Hard Invariants

- Strictly fail-closed on dirty checkouts, leftover worktrees, empty or all-blocked `next/` lanes, inconsistent/unsupported `wave-plan` outputs, or pane creation failures, writing zero artifacts and closing zero stale panes.
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`) or `briefs/**`.

## Done Looks Like

- `session-rotation.mjs` emits bounded, sanitized single-line blocked-lane diagnostics, distinguishes inconsistent `mode: "empty"` payloads, bounds the diagnostics-only `--readiness-lint` timeout explicitly, and passes dual-CWD tests plus `wiki-check --strict` with 0 warnings.

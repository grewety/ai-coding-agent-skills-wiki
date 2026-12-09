---
title: Change Brief — Session-Rotation Blocked vs Empty Lane Diagnostics
type: brief
project: wiki
slug: wiki-rotation-blocked-vs-empty-lane-diagnostics
change_id: wiki-rotation-blocked-vs-empty-lane-diagnostics-01m9c7czgnt156jzdwasrpm3sa
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Implement empty vs all-blocked next/ lane and explicit unsupported-mode diagnostics in session-rotation.mjs
worktree_head: null
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/session-rotation.mjs, scripts/session-rotation.test.mjs
scope_specs: none
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 9f86f512
receipt_sha256: none
summary: "Distinguished empty vs all-blocked next/ lane diagnostics and added explicit SUPPORTED_ROTATION_MODES validation in session-rotation.mjs with real-subprocess tests (72/72 dual-CWD tests, Claude Opus 5.5 R1 approve)."
---

# Change Brief: Session-Rotation Blocked vs Empty Lane Diagnostics

## Goal

Close both actionable Wave 36-C Claude Opus 5.5 R1 low advisories (`5d9e7628`) in `scripts/session-rotation.mjs` and `scripts/session-rotation.test.mjs`:

1. **Distinguish genuinely empty `next/` lanes from all-blocked `next/` lanes in rotation diagnostics (`scripts/session-rotation.mjs`, `scripts/session-rotation.test.mjs`):**
   - Wave 36-C Claude R1 Low #2 noted that `"found no eligible briefs in next/"` is emitted identically when `next/` has zero briefs vs when `next/` has briefs that are all excluded/blocked (for example by unmet `depends_on` or readiness failures).
   - Inspect `wave-plan`'s returned `excluded` / `readiness` fields in `scripts/session-rotation.mjs` so empty `next/` lanes report a clear empty-lane message while all-blocked `next/` lanes report the blocked/excluded count (and brief IDs/reasons when present), keeping `{ ok: false, safeToRetirePredecessor: false }` and zero created artifacts in both cases.
   - Add a real-subprocess test in `scripts/session-rotation.test.mjs` exercising an all-blocked `next/` lane (e.g., unmet `depends_on`) alongside the existing empty-`next/`-lane test.

2. **Document and pin explicit `wave-plan` recommendation mode validation (`scripts/session-rotation.mjs`, `scripts/session-rotation.test.mjs`):**
   - Wave 36-C Claude R1 Low #1 noted that rejecting unknown recommendation modes as `"an invalid payload"` is an implicit allow-list (`sequential`, `parallel`).
   - Extract the supported modes into a clear named constant (`SUPPORTED_ROTATION_MODES`) with a concise diagnostic naming the unexpected `mode` value when rejected, and add a focused unit test verifying unexpected modes fail closed cleanly with that diagnostic and zero pane commands.

## Problem Statement

Observed in Wave 36-C Claude Opus 5.5 R1 review (`5d9e7628`):
- Rotation failure messages do not distinguish an empty `next/` lane from a populated `next/` lane whose briefs are all blocked/excluded.
- Unexpected `wave-plan` recommendation modes produce a generic `"an invalid payload"` message without naming the unsupported mode.

## Scope

1. Distinct empty vs all-blocked `next/` diagnostic and explicit unsupported-mode diagnostic in `scripts/session-rotation.mjs`.
2. Real-subprocess all-blocked `next/` test and unsupported-mode unit test in `scripts/session-rotation.test.mjs`.

## Hard Invariants

- Strictly fail-closed: dirty checkouts, leftover worktrees, empty or all-blocked `next/` lanes, unsupported/invalid `wave-plan` outputs, or pane creation failures MUST return `{ ok: false, safeToRetirePredecessor: false }`, write zero rotation artifacts on preflight/wave-plan failure, and close zero stale panes.
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`) or `briefs/**`.

## Done Looks Like

- `session-rotation.mjs` distinguishes empty vs all-blocked `next/` lanes and reports unsupported recommendation modes explicitly, covered by dual-CWD tests, and `wiki-check --strict` passes with 0 warnings.

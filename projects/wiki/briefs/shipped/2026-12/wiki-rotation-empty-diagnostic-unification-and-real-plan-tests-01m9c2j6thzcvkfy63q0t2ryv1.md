---
title: Change Brief — Session-Rotation Empty-Diagnostic Unification and Real Wave-Plan Non-Artifact Tests
type: brief
project: wiki
slug: wiki-rotation-empty-diagnostic-unification-and-real-plan-tests
change_id: wiki-rotation-empty-diagnostic-unification-and-real-plan-tests-01m9c2j6thzcvkfy63q0t2ryv1
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Driver implementing unified formatDiagnostic helper and real wiki.mjs wave-plan fail-closed non-artifact test
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/session-rotation.mjs, scripts/session-rotation.test.mjs
scope_specs: none
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: fca6832eaf6c954ebc6841799a821f26f9984b04
receipt_sha256: none
summary: "Wave 35 shipped Windows csc.exe pre-warm + Wave 34 shard recalibration + delivery-ops/review-incremental fixture sharding (PR #398, all 13 CI jobs <= 4m14s, 0 flakes), CLI --help hardening + Pages parity isolation + symmetric Windows matrix parity (PR #397), combined archive PR #399 (952be82, 41s CI, 0-finding Claude closure), 4-profile sync, Publish skills, 181/181 live Pages parity (3.20s), and wiki session-rotation empty-diagnostic unification + real wave-plan subprocess test (fca6832, 68/68 dual-CWD tests)"
---

# Change Brief: Session-Rotation Empty-Diagnostic Unification and Real Wave-Plan Non-Artifact Tests

## Goal

Close both actionable Wave 34-C Claude Opus 5.5 R1 low advisories (`3cab21a`) in `scripts/session-rotation.mjs` and `scripts/session-rotation.test.mjs`:

1. **Unify empty-diagnostic formatting across Orca `create`/`split` and `wave-plan --emit-rotation` (`scripts/session-rotation.mjs`):**
   - In Wave 34-C, Herdr `split` omitted the trailing `': '` separator when both `stderr` and `stdout` are empty, while Orca `create`/`split` and `wave-plan --emit-rotation` failure formatting still interpolated `${stderr || stdout}` unguarded, producing trailing `': '` when both outputs are empty.
   - Extract and reuse a single helper (e.g., `formatDiagnostic(prefix, detail)`) across `wave-plan`, Orca `create`/`split`, and Herdr `split` so all adapter/planner failures fall back cleanly from `stderr` to `stdout` via `normalizeOutput` and never emit a trailing `': '` when empty.
   - Add unit tests in `scripts/session-rotation.test.mjs` verifying clean empty-output formatting (no trailing colon/space) for Orca `create`, Orca `split`, and `wave-plan` failures.

2. **Add an end-to-end real `wiki.mjs wave-plan` fail-closed non-artifact test (`scripts/session-rotation.test.mjs`):**
   - Wave 34-C Claude R1 noted that fake-runner tests verify `executeRotation` itself writes no files before validating `wave-plan`, but cannot prove real `node scripts/wiki.mjs wave-plan` refuses invalid arguments / empty next-lane / failing plans without writing partial `handover.md` or `rotation-prompt.md` files under `recordsRoot/waves/<wave>`.
   - Add a deterministic test invoking real `scripts/wiki.mjs wave-plan` (through `executeRotation` against an isolated temp vault with an empty `next/` lane or invalid rotation condition) verifying `{ ok: false, safeToRetirePredecessor: false }`, zero created `handover.md`/`rotation-prompt.md` files, and zero pane commands executed.

## Problem Statement

Observed in Wave 34-C Claude Opus 5.5 R1 review (`3cab21a`):
- Empty-diagnostic formatting is inconsistent between Herdr `split` (no trailing `': '`) and Orca/`wave-plan` (trailing `': '`).
- Fake-runner `wave-plan` tests do not exercise real `wiki.mjs wave-plan` subprocess artifact non-creation on failure.

## Scope

1. Unified `formatDiagnostic` helper across `wave-plan`, Orca, and Herdr failure paths in `scripts/session-rotation.mjs`.
2. Empty-diagnostic tests across Orca/`wave-plan` and a real-subprocess `wiki.mjs wave-plan` fail-closed non-artifact test in `scripts/session-rotation.test.mjs`.

## Hard Invariants

- Strictly fail-closed: dirty checkouts, leftover worktrees, invalid `wave-plan` outputs, or pane creation failures MUST return `{ ok: false, safeToRetirePredecessor: false }`, write zero rotation artifacts on preflight/wave-plan failure, and close zero stale panes.
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`) or `briefs/**`.

## Done Looks Like

- All adapter and `wave-plan` error messages share identical empty-output-safe formatting, real `wiki.mjs wave-plan` fail-closed non-artifact creation is directly tested, and dual-CWD tests plus `wiki-check --strict` pass.

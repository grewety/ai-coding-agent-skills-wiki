---
title: Change Brief — Session-Rotation Stdout Normalization and Error Tests
type: brief
project: wiki
slug: wiki-session-rotation-stdout-normalization-and-error-tests
change_id: wiki-session-rotation-stdout-normalization-and-error-tests-01m9bvy8ej4x4fy7chjkrq9tvn
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Driver W32-C implementing unified stdout/stderr normalization and expanded fail-closed unit tests in session-rotation.mjs
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/session-rotation.mjs, scripts/session-rotation.test.mjs
scope_specs: none
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 4d84531
receipt_sha256: none
summary: "Generalized normalizeOutput across all runner stdout and stderr sites in session-rotation.mjs and added 7 table-driven fail-closed Buffer/missing output tests (55/55 dual-CWD tests, Claude Opus 5.5 R1 approve)"
---

# Change Brief: Session-Rotation Stdout Normalization and Error Tests

## Goal

Close both actionable W31-C Claude Opus 5.5 R1 low advisories in `scripts/session-rotation.mjs` and `scripts/session-rotation.test.mjs`:

1. **Consistent Safe `stdout` & `stderr` Normalization Across ALL Runner Sites (`scripts/session-rotation.mjs`):**
   - Generalize `normalizeStderr` (or add `normalizeOutput(value)` = `String(value ?? "").trim()`) and apply it across ALL runner-result `stdout` accesses too — including Orca create/split fallback (`created.stdout`), `wave-plan` fallbacks, Herdr `splitRes.stdout`, and `defaultRunner` — so custom runners returning a `Buffer` or `undefined` for `stdout` OR `stderr` NEVER throw a `TypeError` anywhere.
   - Keep `defaultRunner` returning raw or safely string-coerced output consistently with callers without double-trimming ambiguity.
2. **Expand Non-Poll Buffer/Undefined Failure Coverage (`scripts/session-rotation.test.mjs`):**
   - Add focused unit tests verifying Buffer and `undefined` `stdout`/`stderr` on:
     - Orca create/split failure (`{ status: 1 }` with missing `stdout` and `stderr`, and with `Buffer` payloads),
     - Herdr `pane send-text` failure and `split` returning `Buffer` `stdout`,
     - Git status/worktree check failure and `wave-plan` failure paths — confirming every path fails closed (`ok: false, safeToRetirePredecessor: false`) with zero `list`/`close` calls and zero thrown `TypeError`.

## Problem Statement

Observed in Wave 31:
- W31-C Claude Opus 5.5 R1 (`2e8815f5`) noted that while all `.stderr` call sites are now normalized, `.stdout.trim()` on Orca create fallback, `wave-plan` fallbacks, and Herdr `splitRes.stdout` could still throw `TypeError` on `Buffer` or `undefined` `stdout`, and only Herdr `split` had a non-poll stderr unit test.

## Scope

1. Unified safe `stdout`/`stderr` normalization in `scripts/session-rotation.mjs`.
2. Expanded fail-closed custom-runner unit tests in `scripts/session-rotation.test.mjs`.

## Hard Invariants

- Strictly fail-closed: unverified panes or runner failures still return `ok: false, safeToRetirePredecessor: false` and close zero stale panes.
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`) or `briefs/**`.

## Done Looks Like

- All runner `stdout` and `stderr` call sites in `session-rotation.mjs` safely coerce `Buffer`/`undefined`, expanded fail-closed unit tests cover Orca create, Herdr send-text/split, Git checks, and `wave-plan` failures, and all dual-CWD tests plus `wiki-check --strict` pass.

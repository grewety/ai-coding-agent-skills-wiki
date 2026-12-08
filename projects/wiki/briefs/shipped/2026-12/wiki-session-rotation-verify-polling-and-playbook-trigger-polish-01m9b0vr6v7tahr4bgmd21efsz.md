---
title: Change Brief — Session-Rotation Startup Verify Polling and Conflict Playbook Polish
type: brief
project: wiki
slug: wiki-session-rotation-verify-polling-and-playbook-trigger-polish
change_id: wiki-session-rotation-verify-polling-and-playbook-trigger-polish-01m9b0vr6v7tahr4bgmd21efsz
github_issue: null
lane: shipped
status: shipped
stage: implementing
worktree_head: 411acf1a1f209647d45e0323b300dbe164a93382
next_action: Driver W28-C implementing session-rotation bounded startup-verify polling and PROJECT.md Conflict Playbook polish
track: loop-improvement
priority: 80
depends_on: none
scope_paths: scripts/session-rotation.mjs, scripts/session-rotation.test.mjs, projects/ai-coding-agent-skills/PROJECT.md
scope_specs: none
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: fd1392b
receipt_sha256: none
summary: "Added bounded startup-verification polling (--verify-timeout-ms, fail-closed with zero stale-pane closures on timeout) to session-rotation.mjs and updated PROJECT.md Conflict Playbook trigger wording (41/41 dual-CWD tests, Claude Opus 5.5 R1 approve)"
---

# Change Brief: Session-Rotation Startup Verify Polling and Conflict Playbook Polish

## Goal

Fix the immediate-read startup race in `scripts/session-rotation.mjs` that caused `session-rotation.mjs rotate` to fail closed prematurely during Wave 26 rotation before the new visible Orca pane finished booting `agy`, and close W27-C Claude R1 Low #1 in `projects/ai-coding-agent-skills/PROJECT.md`:

1. **Add bounded startup-verification polling in `scripts/session-rotation.mjs` (`scripts/session-rotation.mjs`, `scripts/session-rotation.test.mjs`):**
   - Currently, `executeRotation` calls `orca terminal read --terminal <newHandle> --screen --json` (or `herdr pane read`) immediately (~200ms) after `orca terminal create`, before the newly spawned `agy`/`codex`/`claude` CLI finishes starting and printing an `ACTIVE_TURN_RE` indicator, causing false-negative `safeToRetirePredecessor: false` failures.
   - Add bounded polling (`verifyTimeoutMs`, default `15000`, `verifyIntervalMs`, default `1000`, with injectable `sleep` / `now` for fast deterministic unit tests) that retries reading the new pane until `ACTIVE_TURN_RE.test(screenText)` matches or `verifyTimeoutMs` expires (still failing closed with `safeToRetirePredecessor: false` and leaving the predecessor active if startup never verifies!).
   - Also allow optional `--verify-timeout-ms <ms>` CLI flag for `rotate`.
   - Add unit tests in `scripts/session-rotation.test.mjs` verifying (a) pane becomes active on a later poll attempt -> succeeds and closes stale panes, and (b) pane stays unverified through timeout -> fails closed with `safeToRetirePredecessor: false` and closes zero stale panes.
2. **Close W27-C Claude R1 Low #1 (`projects/ai-coding-agent-skills/PROJECT.md`):**
   - Update the `'Collision Trigger'` cell of the first Conflict Playbook row in `projects/ai-coding-agent-skills/PROJECT.md` to also mention `wiki-delivery-sync` CLI package version bumps and installer test expectation changes alongside plugin/bundle version bumps, release-note entries, and `.well-known/skills` inventory updates.

## Problem Statement

Observed in Wave 26–27:
- `node scripts/session-rotation.mjs rotate ...` failed during Wave 26 rotation because `orca terminal read --screen` ran once immediately after `orca terminal create` before `agy` printed its active turn banner, forcing manual fallback screen verification.
- W27-C Claude Opus 5.5 R1 Low #1 noted that `PROJECT.md`'s Conflict Playbook `'Collision Trigger'` cell did not mention `wiki-delivery-sync` CLI package version bumps or installer test expectation changes.

## Scope

1. Add bounded startup-verification polling to `scripts/session-rotation.mjs` + deterministic unit tests in `scripts/session-rotation.test.mjs`.
2. Update the Conflict Playbook `'Collision Trigger'` wording in `projects/ai-coding-agent-skills/PROJECT.md`.

## Hard Invariants

- Strictly fail-closed: if the new visible pane never matches `ACTIVE_TURN_RE` within `verifyTimeoutMs`, `executeRotation` MUST return `ok: false, safeToRetirePredecessor: false` and MUST NOT close stale Supervisor panes.
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`).

## Done Looks Like

- `session-rotation.mjs rotate` reliably verifies live turn startup across slow-booting Windows agent CLIs via bounded polling while preserving fail-closed behavior, `PROJECT.md` Collision Trigger wording is complete, and all dual-CWD tests and `wiki-check --strict` pass.

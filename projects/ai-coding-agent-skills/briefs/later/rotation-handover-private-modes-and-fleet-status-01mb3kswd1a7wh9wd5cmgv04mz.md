---
title: Change Brief — Enforce 0600 modes on rotation handover files and clarify fleet-status handover diagnostics
type: brief
project: ai-coding-agent-skills
slug: rotation-handover-private-modes-and-fleet-status
change_id: rotation-handover-private-modes-and-fleet-status-01mb3kswd1a7wh9wd5cmgv04mz
github_issue: null
track: loop-improvement
priority: 30
depends_on: supervisor-stage-context-compiler-01mb33xj0nya4gry5gmpxapdz0
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/, skills/delivery-operations/wiki-delivery-sync/SKILL.md, openspec/specs/delivery-wiki-fleet-status/spec.md, tests/wiki-fleet-status.mjs, tests/delivery-operations.test.mjs, packages/delivery-wiki-cli/package.json
scope_specs: delivery-wiki-fleet-status
lane: later
status: brief
stage: brief
prs: []
next_action: Ready for review/promotion after supervisor-stage-context-compiler ships
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Enforce 0600 modes on rotation handover files and clarify fleet-status handover diagnostics

> Observed live during Wave 57 (`fleet-status --json`): `waves/wave-56-resume/handover.md` and `waves/wave-57/handover.md` were written with mode `0664` (umask) instead of `0600`, causing `wiki-fleet-status.mjs` (`handoverWithoutGrant`) to fail with `Unsafe record permissions` (`train.state: "unverified"`). Once permissions were fixed with `chmod 600`, `fleet-status` immediately reported `handover-without-grant` because `waves/wave-*/handover.md` rotation artifacts existed without `grant.json` during interactive/CLI-bound Wave-Train supervision.

## Goal

Ensure all `wave-plan --emit-rotation` / `session-rotation` writes under `$RECORDS_ROOT/waves/` enforce owner-only `0600` file / `0700` directory permissions atomically (never inheriting permissive umask `0664`), and ensure `wiki-fleet-status.mjs` distinguishes valid interactive/CLI rotation handovers from ungranted orphan wave handovers (and surfaces exact offending file paths on permission failures instead of generic `Unsafe record permissions`).

## Scope

- Update `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs` (when `--handover-file` / `--rotation-file` are written or staged) and `session-rotation.mjs` so all `waves/<wave>/` artifacts (`handover.md`, `rotation-prompt.md`, `pointer.txt`) are created with `0700` directories and `0600` files (or fail closed if an existing parent/file cannot be secured).
- Update `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs` (and `openspec/specs/delivery-wiki-fleet-status/spec.md`) so:
  - `Unsafe record permissions` diagnostics include a safe relative identifier (e.g., `waves/wave-57/handover.md`) plus an optional actionable remediation hint field (without disclosing `$RECORDS_ROOT` absolute paths).
  - `handoverWithoutGrant` accurately classifies valid CLI/rotation `waves/wave-*/handover.md` states vs actual ungranted runner mutations (`state.json` / `runner.lock` without `grant.json`).
- Add regression coverage in `tests/wiki-fleet-status.mjs` and `tests/delivery-operations.test.mjs`, plus mechanical companion bumps (`wiki-delivery-sync`, `@grewety/delivery-wiki`, `delivery-operations` bundle, guides).

## Hard Invariants

- Never weaken `privateEntry` `(mode & 0o077) === 0` enforcement on sensitive records or disclose machine-local absolute paths in public/diagnostics output.
- Never synthesize or infer a `grant.json` from a `handover.md` file.

## Non-Goals

- Changing `release-train-supervisor` tick/grant schemas or auto-repairing permissions on read-only `fleet-status` inspection.

## Done Looks Like

- `wiki.mjs wave-plan --emit-rotation` and `session-rotation.mjs` always write `0600` files in `0700` directories, `fleet-status` reports exact relative identifiers on unsafe modes, and `handover-without-grant` no longer false-alarms on clean interactive rotation handovers.

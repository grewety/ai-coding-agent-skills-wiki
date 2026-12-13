---
title: Change Brief — Suppress Orca Driver Notifications & Restrict Alerts to Supervisor Decision Cards
type: brief
project: ai-coding-agent-skills
slug: orca-driver-notification-suppression-and-supervisor-only-alerts
change_id: orca-driver-notification-suppression-and-supervisor-only-alerts-01m9ps9cznexbtjk75ydxbfg91
github_issue: null
lane: next
status: ready
track: loop-improvement
priority: 90
depends_on: external-openspec-store-wiki-and-supervisor-support-01m9ppadax6npdtkmk6y2wtehd
scope_paths: skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/orca.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, CHANGELOG.md, .claude-plugin/marketplace.json, README.md, tests/delivery-operations-supervisor.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: release-train-supervision
updated: 2026-12-13
---

# Change Brief: Suppress Orca Driver Notifications & Restrict Alerts to Supervisor Decision Cards

## Goal

Eliminate operator notification spam from Supervisor-managed Driver terminals in `release-train-supervisor` so notifications and attention indicators fire **exclusively** for the Supervisor session when a real governance Decision Card requires operator input.

## Problem Statement

Launching a Driver via standalone `orca terminal create` or `orca agent launch` (without `orca orchestration worker-start` coordinator ownership) or invoking Codex CLI without `-c tui.notifications=false` causes Orca and Codex TUI (OSC 9) to treat Driver turn stops as human-owned terminal completions, notifying the operator on routine intra-wave Driver turns even though the Supervisor owns Driver monitoring.

## Scope

1. **Orca Supervised Worker Dispatch & Silent Driver Rule (`references/orca.md`, `references/driver-safeguards.md`, `SKILL.md`):**
   - Require Orca Supervisors to launch Drivers as coordinator-owned supervised workers (`orca orchestration worker-start --from <supervisor_handle> ...`) rather than standalone human-owned `orca terminal create` / `orca agent launch` tabs so turn completions route silently to the Supervisor coordinator rather than paging the operator.
   - Require raw/Mode-B fallback Driver CLI invocations to disable TUI terminal notifications on launch (e.g., `codex -c tui.notifications=false`) and forbid setting `--unread` on Driver workspaces.
   - Restrict operator notifications and workspace attention markers (`orca worktree set --worktree current --unread`, cleared via `--read` after resolution) strictly to the **Supervisor** when presenting a numbered governance **Decision Card**.
2. **Spec Delta & Contract Regression Tests (`openspec/specs/release-train-supervision/spec.md`, `tests/delivery-operations-supervisor.test.mjs`):**
   - Add a `release-train-supervision` requirement and contract/reference assertions verifying silent Driver launch rules (`worker-start` ownership + `-c tui.notifications=false` fallback) and Supervisor-only Decision-Card alert boundaries.

## Hard Invariants

- Keep `release-train-supervisor/SKILL.md` well under its character/byte cap (place detailed CLI flag examples in `references/orca.md` and `references/driver-safeguards.md`).
- Preserve all Driver sandbox and phase-authority boundaries (`--approve-for-me`, never YOLO on Drivers).

## Non-Goals

- Changing global user preferences in `%APPDATA%/orca` outside explicit Driver launch parameters.

## Done Looks Like

- `release-train-supervisor` docs, spec, and tests enforce silent Driver launches in Orca and reserve operator notifications strictly for Supervisor Decision Cards, passing `check-candidate.mjs` with zero `headroomAlerts`.

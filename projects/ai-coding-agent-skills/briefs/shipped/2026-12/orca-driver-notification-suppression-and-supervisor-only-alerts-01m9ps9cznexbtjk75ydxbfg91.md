---
title: Change Brief — Suppress Orca & Herdr Driver Notifications & Restrict Alerts to Supervisor Decision Cards
type: brief
project: ai-coding-agent-skills
slug: orca-driver-notification-suppression-and-supervisor-only-alerts
change_id: orca-driver-notification-suppression-and-supervisor-only-alerts-01m9ps9cznexbtjk75ydxbfg91
github_issue: 888
lane: shipped
status: shipped
stage: archiving
prs: "892, 896"
next_action: "PR #892 merged at 898b9c49; queued for batched wave closure archive PR"
worktree_head: 02f8035071077f4e25f8a45d6e02e611a5093ea5
track: loop-improvement
priority: 90
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/orca.md, skills/delivery-operations/release-train-supervisor/references/herdr.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/delivery-operations/release-train-supervisor/scripts/herdr-windows-run.mjs, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, docs/claude-installation.md, docs/openspec-workflow.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, README.md, tests/delivery-operations-supervisor.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: release-train-supervision
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: 898b9c4970b8c4a47e98192f8c76e8160e5b81bf
receipt_sha256: edf37d98c19b405613ec6cd2d9098e27d7672c21
summary: "Suppressed Orca & Herdr Driver background notifications via worker-start/--no-notify and restricted operator alerts to Supervisor Decision Cards (release-train-supervisor 1.17.0, delivery-operations 1.26.0)"
---

# Change Brief: Suppress Orca & Herdr Driver Notifications & Restrict Alerts to Supervisor Decision Cards

## Goal

Eliminate operator notification spam from Supervisor-managed Driver terminals across **both Orca and Herdr** (`hc.exe` Core and POSIX `herdr`) in `release-train-supervisor` so notifications and attention indicators fire **exclusively** for the Supervisor session when a real governance Decision Card requires operator input.

## Problem Statement

Launching a Driver via standalone `orca terminal create` / `orca agent launch` (without `orca orchestration worker-start` coordinator ownership), launching Herdr Core (`hc run --bg`) without `--no-notify`, running POSIX `herdr` Driver panes without `--no-focus` / Driver sound muting, or invoking Codex CLI without `-c tui.notifications=false` causes Orca, Herdr, and Codex TUI (OSC 9) to treat Driver turn stops as human-facing completions—notifying the operator on routine intra-wave Driver turns even though the Supervisor owns Driver monitoring.

## Scope

1. **Orca & Herdr Silent Driver Launch Rules (`references/orca.md`, `references/herdr.md`, `references/driver-safeguards.md`, `scripts/herdr-windows-run.mjs`, `SKILL.md`):**
   - **Orca:** Require Supervisors to launch Drivers as coordinator-owned supervised workers (`orca orchestration worker-start --from <supervisor_handle> ...`) rather than standalone human-owned `orca terminal create` / `orca agent launch` tabs, and forbid setting `--unread` on Driver workspaces.
   - **Herdr (Core `hc.exe` & POSIX `herdr`):** Require `--no-parent --no-notify` on all `hc run --bg` Driver launches (and ensure `herdr-windows-run.mjs` enforces `-c tui.notifications=false` for Codex Drivers alongside `--no-parent --no-notify`), require `--no-focus` on POSIX `herdr tab create` Driver tabs, and document `[ui.sound.agents]` / `[ui.toast]` Driver muting so background Driver state transitions do not chime or pop toasts while the Supervisor remains unmuted.
   - **Driver CLI flags & Supervisor-only Decision Card alerts:** Require `-c tui.notifications=false` on Codex Driver CLI launches across all pane hosts, and restrict operator notifications / workspace attention markers (`orca worktree set --worktree current --unread`, cleared via `--read` after resolution) strictly to the **Supervisor** when presenting a numbered governance **Decision Card**.
2. **Spec Delta & Contract Regression Tests (`openspec/specs/release-train-supervision/spec.md`, `tests/delivery-operations-supervisor.test.mjs`):**
   - Add a `release-train-supervision` requirement and contract/unit assertions verifying silent Driver launch flags across Orca (`worker-start`), Herdr Core (`--no-parent --no-notify` + Codex `tui.notifications=false` in `herdr-windows-run.mjs`), and POSIX Herdr (`--no-focus`), plus Supervisor-only Decision-Card alert boundaries.

## Hard Invariants

- Keep `release-train-supervisor/SKILL.md` well under its character/byte cap (place detailed CLI flag examples in `references/orca.md` and `references/driver-safeguards.md`).
- Preserve all Driver sandbox and phase-authority boundaries (`--approve-for-me`, never YOLO on Drivers).

## Non-Goals

- Changing global user preferences in `%APPDATA%/orca` outside explicit Driver launch parameters.

## Done Looks Like

- `release-train-supervisor` docs, spec, and tests enforce silent Driver launches in Orca and reserve operator notifications strictly for Supervisor Decision Cards, passing `check-candidate.mjs` with zero `headroomAlerts`.

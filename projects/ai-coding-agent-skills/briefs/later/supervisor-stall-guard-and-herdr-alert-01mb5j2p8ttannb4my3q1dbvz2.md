---
title: "Change Brief — Supervisor stall guard, recovery agent launch, and Herdr/Orca Decision Card alerts (A1)"
type: brief
project: ai-coding-agent-skills
slug: supervisor-stall-guard-and-herdr-alert
change_id: supervisor-stall-guard-and-herdr-alert-01mb5j2p8ttannb4my3q1dbvz2
github_issue: null
track: loop-improvement
priority: 7
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/wave-train-watchdog.mjs, skills/delivery-operations/release-train-supervisor/scripts/decision-gate-bridge.mjs, skills/delivery-operations/release-train-supervisor/scripts/orca-driver-adapter.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, openspec/specs/release-train-supervision/spec.md, openspec/specs/herdr-supervision/spec.md, tests/wave-train-watchdog.test.mjs, tests/delivery-operations-supervisor-evaluation.test.mjs, tests/herdr-selection.test.mjs, tests/orca-environment-support.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/claude-installation.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-workflow.md
scope_specs: release-train-supervision, herdr-supervision
lane: later
status: brief
stage: brief
prs: []
next_action: Dual-model brief review before promotion to next/
worktree_head: null
updated: 2026-12-31
---

# Change Brief: Supervisor Stall Guard, Recovery Agent Launch & Herdr/Orca Decision Card Alerts (A1)

> **Operator Request (2026-12-31, Decision Card A -> `A1 first, A2 later` + Orca.dev support):** Interactive Wave-Train Supervisor sessions (`agy` in Herdr Core `hc` or Orca.dev `orca`) currently have no external liveness guard: if a Supervisor session stalls (`idle` / `done` / `exited` or stale `status_ms`) while `waves_remaining > 0`, before the UTC deadline, and with no `wave-train.pause` or open Decision Card, the train stops silently until the operator intervenes.

## Goal

1. Add a bounded **Supervisor Stall Guard** for active Wave-Trains across both **Herdr Core (`hc`)** and **Orca.dev (`orca`)** that detects stalled Supervisor or Driver sessions while wave and time bounds remain unexpired (`waves_remaining > 0`, `now < deadline`, no `wave-train.pause`, and no blocking pending Decision Card).
2. When a Supervisor session is confirmed stuck, automatically launch a **fresh analyzer/recovery Supervisor agent** in a new visible Herdr/Orca pane with read-only diagnostic context (stuck pane scrollback, active `waves/*/handover.md`, `driver-handover.json`, `git`/`gh` state, and bounded recovery attempt counter) to diagnose the stall, close the superseded stuck Supervisor pane once takeover is verified, and keep all non-drifted work progressing continuously until bounds expire or queue empties.
3. Wire **A1 operator alerts** via `decision-gate-bridge.mjs` + Herdr Desktop (`hc`/notify) and Orca.dev (`ORCA worktree set --unread`) whenever the recovery or Supervisor agent hits a genuine concurring decision (`scope-drift` / goal drift, `cap-exhaustion`, `security-disposition`, or `governance-stop`), without blocking unrelated non-drifted slots.

## Scope

- Extend existing `release-train-supervisor` scripts (`wave-train-watchdog.mjs`, `decision-gate-bridge.mjs`, `orca-driver-adapter.mjs` — staying within `<= 50` files and `<= 50,000` bytes/script) with stall-detection, bounded recovery-agent launch (`--stall-guard` / patrol integration), and Herdr/Orca local alert hooks.
- Enforce bounded restart/anti-loop guards (e.g., max recovery spawns per time window + same `handover.md` / `waves_remaining` / `deadline` monotonic carryover + `wave-train.pause` respect).
- Add unit tests with mocked `hc` and `orca` adapters and update `openspec/specs/release-train-supervision/spec.md`, `openspec/specs/herdr-supervision/spec.md`, and root `AGENTS.md` mechanical companions.

## Hard Invariants

- Never auto-resolve or bypass a concurring decision (`scope-drift` / goal drift, cap overrun, security disposition, unauthorized `finish`): emit a structured `decision-gate-bridge.mjs` card + Herdr/Orca local alert and hold only the affected scope while non-drifted slots continue.
- Never launch recovery agents when `wave-train.pause` exists, `waves_remaining <= 0`, `now >= deadline`, or a blocking project-wide Decision Card is already pending, and never exceed the bounded recovery-spawn cap.
- Never close unrelated operator shells or active Driver panes; close a stuck Supervisor pane only after the replacement analyzer/recovery session's live turn is verified.

## Non-Goals

- External push notifications (`webhook` / `hermes` Telegram/Discord/Slack) — deferred to A2 (`decision-gate-external-push-notifications-01mb5j2pe5609rb17n8q727g4q`).

## Done Looks Like

- Stalled Herdr Core (`hc`) or Orca.dev (`orca`) Supervisor sessions within active wave/time bounds trigger a verified fresh analyzer/recovery Supervisor that resumes non-blocked progress, closes the stuck predecessor safely, alerts via Herdr/Orca + `decision-gate-bridge.mjs` on goal drift or concurring decisions, and passes full 3-OS CI.

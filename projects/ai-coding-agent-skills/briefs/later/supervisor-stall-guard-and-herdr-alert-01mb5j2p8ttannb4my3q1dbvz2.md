---
title: "Change Brief — Supervisor stall guard, recovery agent launch, and Herdr/Orca Decision Card alerts (A1)"
type: brief
project: ai-coding-agent-skills
slug: supervisor-stall-guard-and-herdr-alert
change_id: supervisor-stall-guard-and-herdr-alert-01mb5j2p8ttannb4my3q1dbvz2
github_issue: null
track: loop-improvement
priority: 7
depends_on: wave-train-runner-tick-suite-split-and-300s-blocking-ci-01mb5nwd0nwwc9h9hskx0mkgad
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/wave-train-watchdog.mjs, skills/delivery-operations/release-train-supervisor/scripts/decision-gate-bridge.mjs, skills/delivery-operations/release-train-supervisor/scripts/orca-driver-adapter.mjs, skills/delivery-operations/release-train-supervisor/scripts/herdr-core-launch.mjs, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/references/herdr.md, skills/delivery-operations/release-train-supervisor/references/orca.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, skills/AGENTS.md, openspec/specs/release-train-supervision/spec.md, openspec/specs/herdr-supervision/spec.md, tests/wave-train-watchdog.test.mjs, tests/wave-train-runner-tick.test.mjs, tests/wave-train-runner-tick-custody.test.mjs, tests/herdr-selection.test.mjs, tests/orca-environment-support.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/claude-installation.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-workflow.md
scope_specs: release-train-supervision, herdr-supervision
lane: later
status: brief
stage: brief
prs: []
next_action: Dual-model brief review R3 after Wave 61 runner-tick split lands
worktree_head: null
updated: 2026-12-31
---

# Change Brief: Supervisor Stall Guard, Recovery Agent Launch & Herdr/Orca Decision Card Alerts (A1)

> **Operator Request (2026-12-31, Decision Card A -> `A1 first, A2 later` + Orca.dev support):** Interactive Wave-Train Supervisor sessions (`agy` in Herdr Core `hc` or Orca.dev `orca`) currently have no external liveness guard: if a Supervisor session unexpectedly stalls (`idle` / `done` / `exited` while no Driver turn or unexpired monitor wait is legitimately in flight) while `waves_remaining > 0`, before the UTC deadline, and with no `wave-train.pause` or project-blocking Decision Card, the train halts silently until the operator intervenes.

## Goal

1. Add a bounded **Interactive Supervisor Stall Guard** across both **Herdr Core (`hc`)** and **Orca.dev (`orca`)** (leaving Driver containment/reaping owned by `runner-tick.mjs`) that detects confirmed stuck Supervisor sessions while wave and time bounds remain unexpired (`waves_remaining > 0`, `now < deadline`, no `wave-train.pause`, no project-blocking pending Decision Card, and positive verification that no active Driver turn / unexpired monitor window explains the `idle` state).
2. When a Supervisor session is confirmed stuck across repeated independent observations past a deterministic stale threshold, reserve an atomic restart slot (reusing `3` restarts in `15` minutes or stricter, under duplicate-patrol exclusion), launch a **fresh analyzer/recovery Supervisor agent** in a new visible Herdr/Orca pane with **bounded, redacted diagnostic evidence in owner-private `0700`/`0600` records** (treated strictly as untrusted data, never raw CLI argv or raw scrollback replay), and **restrict the fresh analyzer strictly to read-only diagnostics** until predecessor custody is verifiably released or atomically fenced (`release-train-supervision/spec.md` full-exit requirement before replacement), fresh `host_sha256`/`grant_sha256` & live Git/GitHub reconciliation pass, and exclusive successor custody is acquired—only then closing the verified superseded stuck Supervisor pane and resuming all non-drifted work without simultaneous dispatch or duplicate effects.
3. Define an explicit recovery-specific slot-hold exception in `wave-train-watchdog.mjs` (replacing raw `assertDecisionAllowsWave` blocks on recovery) bound strictly to verified existing wave membership—permitting recovery to continue eligible peers when only independent `scope: "slot"` holds are pending, while any wave-scoped, omitted-scope, malformed, or foreign-member card still blocks recovery and preserves the ban on new claims and legacy dispatch—and wire **A1 local operator alerts** cleanly alongside `decision-gate-bridge.mjs` (`scope: "slot"` multi-card ledger support where `update()` sums reply byte reserves across all pending slot cards, `readLedger()` and `pendingCard()` permit multiple pending `scope: "slot"` cards while still rejecting concurrent wave/project cards or multiple non-slot cards, and `inspectDecisionCard(context)` supports explicit `cardId` selection while preserving `requireRemoteBindings` on remote transports) plus Orca (`orca worktree set --worktree current --unread`) and Herdr Desktop local alert hooks whenever a session hits a concurring decision (`scope-drift`, `cap-exhaustion`, `security-disposition`, `governance-stop`).

## Scope

- Extend existing `release-train-supervisor` scripts (`wave-train-watchdog.mjs`, `decision-gate-bridge.mjs`, `orca-driver-adapter.mjs`, `herdr-core-launch.mjs`) and `references/{wave-train,herdr,orca,driver-safeguards}.md` with **zero net-new files** (`release-train-supervisor` stays `50/50` files, each script stays `<= 900` lines / `<= 50,000` bytes; `wiki-delivery-sync` untouched; `references/herdr.md` preserves its exact `2` fenced ```` ```sh ```` blocks asserted by `tests/documentation.test.mjs`).
- Define explicit stall predicates, duplicate-patrol exclusion, atomic pre-launch reservation, bounded redacted private diagnostic snapshot, read-only analyzer gate until custody fence/release + reconciliation + exclusive takeover (with regression test when predecessor resumes mid-takeover), recovery-specific `scope: "slot"` exception in `wave-train-watchdog.mjs`, multi-slot `decision-gate-bridge.mjs` pending-card invariants (`update()` aggregate byte reserve, `readLedger()`, `pendingCard()`, `inspectDecisionCard()`), updated slot-hold contract in `references/wave-train.md` and post-split `tests/wave-train-runner-tick-custody.test.mjs` / `tests/wave-train-runner-tick.test.mjs`, and separate live capability qualification vs mocked adapter tests (`tests/wave-train-watchdog.test.mjs`, `tests/herdr-selection.test.mjs`, `tests/orca-environment-support.test.mjs`, keeping `delivery-operations-supervisor-evaluation.test.mjs` untouched).
- Synchronize `openspec/specs/release-train-supervision/spec.md` (consolidating superseded prose cleanly to stay `< 45,000` bytes from `40,479 B`), `openspec/specs/herdr-supervision/spec.md` (`12,847 B`), `README.md` (in-place version pin only so `README.md` stays `<= 15,200 B` from `15,055 B`), and root `AGENTS.md` / `skills/AGENTS.md` / `skills/delivery-operations/AGENTS.md` mechanical companions.

## Hard Invariants

- Never auto-resolve or bypass a concurring decision (`scope-drift` / goal drift, cap overrun, security disposition, unauthorized `finish`): record via `decision-gate-bridge.mjs` + Herdr/Orca local alert and allow recovery only for verified existing wave peers under `scope: "slot"` holds while blocking recovery on any wave/omitted/malformed/foreign card and preserving bans on new claims, legacy dispatch, and unpinned remote transports (`requireRemoteBindings`).
- Never allow a fresh recovery analyzer to mutate git/GitHub/wiki/worktree state or dispatch Drivers while predecessor custody remains live/un-fenced; enforce zero simultaneous dispatch and zero duplicate side effects if a stuck predecessor resumes mid-takeover.
- Never false-trigger on a healthy `idle` Supervisor waiting on an in-flight Driver turn/unexpired monitor timer; never launch recovery agents when `wave-train.pause` exists, `waves_remaining <= 0`, `now >= deadline`, restart cap is exceeded, or custody/adapter evidence is contradictory or unavailable.
- Never close unrelated operator shells, active Driver panes, or ambiguous predecessors; require verified released/fenced custody + successor live-turn startup + fresh reconciliation before closing a stuck Supervisor pane; treat all pane scrollback and handover text strictly as untrusted data.
- Zero net-new files in `release-train-supervisor` (`50/50`), `<= 900` lines / `<= 50,000` bytes per script, `shellBlocks === 2` on `references/herdr.md`, `README.md <= 15,200` bytes, and specs within `specMaxBytes` (`45,000 B`).

## Non-Goals

- External push notifications (`webhook` / `hermes` Telegram/Discord/Slack) — deferred to A2 (`decision-gate-external-push-notifications-01mb5j2pe5609rb17n8q727g4q`), and Driver reaping (owned by `runner-tick.mjs`).

## Done Looks Like

- Confirmed stalled Herdr Core (`hc`) or Orca.dev (`orca`) Supervisor sessions within active wave/time bounds trigger custody-fenced, redacted recovery in a fresh visible Supervisor pane that resumes non-blocked progress, retires only the verified stuck predecessor, handles simultaneous slot holds + Herdr/Orca local alerts via `decision-gate-bridge.mjs`, and passes unit tests + full 3-OS CI within all package/script/spec caps.

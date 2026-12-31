---
title: "Change Brief — Supervisor stall guard, recovery agent launch, and Herdr/Orca Decision Card alerts (A1)"
type: brief
project: ai-coding-agent-skills
slug: supervisor-stall-guard-and-herdr-alert
change_id: supervisor-stall-guard-and-herdr-alert-01mb5j2p8ttannb4my3q1dbvz2
github_issue: 1288
track: loop-improvement
priority: 7
depends_on: wave-train-runner-tick-suite-split-and-300s-blocking-ci-01mb5nwd0nwwc9h9hskx0mkgad
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/wave-train-watchdog.mjs, skills/delivery-operations/release-train-supervisor/scripts/decision-gate-bridge.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-tick.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-custody.mjs, skills/delivery-operations/release-train-supervisor/scripts/orca-driver-adapter.mjs, skills/delivery-operations/release-train-supervisor/scripts/herdr-core-launch.mjs, skills/delivery-operations/release-train-supervisor/scripts/agent-adapters.mjs, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/references/herdr.md, skills/delivery-operations/release-train-supervisor/references/orca.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, skills/AGENTS.md, openspec/specs/release-train-supervision/spec.md, openspec/specs/herdr-supervision/spec.md, tests/wave-train-watchdog.test.mjs, tests/wave-train-runner-tick.test.mjs, tests/wave-train-runner-tick-custody.test.mjs, tests/herdr-selection.test.mjs, tests/orca-environment-support.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/claude-installation.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-workflow.md
scope_specs: release-train-supervision, herdr-supervision
lane: shipped
status: shipped
stage: pr-open
prs: "1293, 1297"
next_action: "Watch rebased PR #1293 3-OS CI and Aikido checks, then merge"
worktree_head: c54c25d2bd82428470352564a0b637cce0a318c9
updated: 2026-12-31
brief_review_status: approved
brief_review_by: codex-gpt-6.3-astra
brief_review_at: 2026-12-31
brief_review_sha256: 78f027abd639d5af2991311bb7a8c8d1308c5facda2ed88c84c3427e85b3a3e4
brief_review_family: gpt
brief_review_2_status: approved
brief_review_2_by: agy-gemini-4-neon-high
brief_review_2_at: 2026-12-31
brief_review_2_sha256: 78f027abd639d5af2991311bb7a8c8d1308c5facda2ed88c84c3427e85b3a3e4
brief_review_2_family: gemini
shipped_date: 2026-12-31
shipped_commit: 8e878e3839f2e3d75743a3fb068548c1df0b4335
review_gates_required: none
receipt_sha256: none
summary: "Shipped Supervisor stall guard, strictly read-only recovery analyzer, multi-slot decision bridge, and Herdr/Orca local Decision Card alerts (#1288, PRs #1293 and #1297)"
---

# Change Brief: Supervisor Stall Guard, Recovery Agent Launch & Herdr/Orca Decision Card Alerts (A1)

> **Operator Request (2026-12-31, Decision Card A -> `A1 first, A2 later` + Orca.dev support):** Interactive Wave-Train Supervisor sessions (`agy` in Herdr Core `hc` or Orca.dev `orca`) currently have no external liveness guard: if a Supervisor session unexpectedly stalls (`idle` / `done` / `exited` while no Driver turn or unexpired monitor wait is legitimately in flight) while `waves_remaining > 0`, before the UTC deadline, and with no `wave-train.pause` or project-blocking Decision Card, the train halts silently until the operator intervenes.

## Goal

1. Add a bounded **Interactive Supervisor Stall Guard** across both **Herdr Core (`hc`)** and **Orca.dev (`orca`)** (leaving Driver containment/reaping owned by `runner-tick.mjs`) that detects confirmed stuck Supervisor sessions while wave and time bounds remain unexpired (`waves_remaining > 0`, `now < deadline`, no `wave-train.pause`, no project-blocking pending Decision Card, and positive verification that no active Driver turn / unexpired monitor window explains the `idle` state).
2. When a Supervisor session is confirmed stuck across repeated independent observations past a deterministic stale threshold (recording stall/recovery state in a private `0700`/`0600` stall-guard state file under `row.root` rather than mutating the strict `registry.json` allowlist in `wave-train-watchdog.mjs`), reserve an atomic restart slot (reusing `3` restarts in `15` minutes or stricter, under duplicate-patrol exclusion), launch a **fresh strictly read-only diagnostic analyzer** in a new visible Herdr/Orca pane with **bounded, redacted diagnostic evidence in owner-private `0700`/`0600` records** (treated strictly as untrusted data, never raw CLI argv or raw scrollback replay), and **enforce read-only containment via `agent-adapters.mjs` post-`#1280` `agy` `PreToolUse` hook preflight, denied mutating tools/commands, and stripped mutating credentials—failing closed if either Herdr or Orca cannot prove containment**. Keep diagnostic analyzer launch strictly distinct from executable replacement authority: require **verified full predecessor process exit (`release-train-supervision/spec.md:556`)**, released/fenced custody, fresh `host_sha256`/`grant_sha256` & live Git/GitHub reconciliation, and exclusive successor custody acquisition BEFORE granting mutation/dispatch authority or retiring the verified stuck Supervisor pane (failing closed on live/resumed predecessor, failed termination, or ambiguous identity).
3. Define an explicit recovery-specific slot-hold exception in `wave-train-watchdog.mjs` (separate from `controls()` so ordinary claims, legacy dispatch, and unrelated patrol stay blocked whenever any decision is pending, and re-checking decision state across observation, reservation, and takeover) bound strictly to verified frozen wave membership (`assertTickAllowed` semantics)—permitting recovery to continue eligible peers when only independent `scope: "slot"` holds are pending, while any wave-scoped, omitted-scope, malformed, or foreign-member card still blocks recovery—and wire **A1 local operator alerts** via `decision-gate-bridge.mjs` (`scope: "slot"` multi-card ledger support rejecting duplicate concurrent pending `scope: "slot"` cards for the same `changeId`, permitting a project/wave concurring decision to coexist with pending slot holds while rejecting multiple non-slot wave cards, idempotent `runner-tick.mjs` + `runner-custody.mjs` + `createSlotHold()` incident correlation—minting/persisting a deterministic per-hold `tick.hold_id` in `runner-slot.json` when transitioning `tick.hold: null -> reason`, cleared only when `reconcileCard` clears `tick.hold`, passed to `createSlotHold(context, slot.change_id, slot.tick.hold_id)` with `requestHold`/`reconcileCard` helpers extracted cleanly into `runner-custody.mjs` at `702` lines so `runner-tick.mjs` shrinks below `890` and stays well within `<= 900` lines / `<= 50,000` bytes—recovering the exact `hold_id` card even if resolved before caller association is persisted, failing closed on ambiguous matches, never adopting an earlier resolved card for a fresh incident, and never creating a duplicate card, `update()` aggregate reply-byte reserve sum across all pending cards, scope-isolated resolved-decision lookup so a later wave-level `proceed` for the same `changeId` never masks an independent `scope: "slot"` `halt`, out-of-order `readLedger()`/`pendingCard()`/`inspectDecisionCard(context, cardId)` safety without defaulting blindly to `cards.at(-1)`, and `requireRemoteBindings`) plus Orca (`orca worktree set --worktree current --unread`) and an injectable, locally qualified Herdr Desktop alert callback/transport in `herdr-core-launch.mjs` (accepting bounded, sanitized/redacted metadata, requiring an explicit `delivered: true` outcome, preserving the pending card and failing closed when unavailable, unqualified, or delivery fails—never inventing unverified `hc`/`herdr` flags) whenever a session hits a concurring decision (`scope-drift`, `cap-exhaustion`, `security-disposition`, `governance-stop`).

## Scope

- Extend existing `release-train-supervisor` scripts (`wave-train-watchdog.mjs`, `decision-gate-bridge.mjs`, `runner-tick.mjs`, `runner-custody.mjs`, `orca-driver-adapter.mjs`, `herdr-core-launch.mjs`, `agent-adapters.mjs`) and `references/{wave-train,herdr,orca,driver-safeguards}.md` with **zero net-new files** (`release-train-supervisor` stays `50/50` files, each script stays `<= 900` lines / `<= 50,000` bytes; `wiki-delivery-sync` untouched; `references/herdr.md` preserves its exact `2` fenced ```` ```sh ```` blocks and zero `'hc stop'` assertions in `tests/documentation.test.mjs`).
- Define explicit stall predicates, private stall-guard state schema (`row.root`, preserving `registry.json` allowlist), duplicate-patrol exclusion, atomic pre-launch reservation, bounded redacted private diagnostic snapshot, read-only analyzer containment + negative qualification/attempted-mutation tests, verified full predecessor process exit before executable takeover (with regression tests for live fenced predecessor, resumed predecessor mid-takeover, failed termination, and ambiguous process identity), recovery-specific `scope: "slot"` exception in `wave-train-watchdog.mjs`, multi-slot `decision-gate-bridge.mjs` invariants (`update()`, `readLedger()`, `pendingCard()`, `inspectDecisionCard()`, duplicate-slot rejection, coexisting wave hold, `tick.hold_id` + `createSlotHold()` idempotent interrupted-association retry including card-resolved-before-retry, ambiguous-match fail-closed, and subsequent independent hold for the same `changeId`, scope-isolated `halt`/`proceed` precedence + out-of-order resolution regression tests), injectable Herdr local alert callback (with offline success, unavailable, unqualified, and failed-delivery tests), updated slot-hold contract in `references/wave-train.md` and `tests/wave-train-runner-tick.test.mjs:25-44` / `tests/wave-train-runner-tick-custody.test.mjs`, separate live adapter qualification vs offline mocked tests (`tests/wave-train-watchdog.test.mjs`, `tests/herdr-selection.test.mjs`, `tests/orca-environment-support.test.mjs`), keeping `delivery-operations-supervisor-evaluation.test.mjs` and the SHA-256-locked 171-test inventory across `tests/delivery-operations-supervisor*.test.mjs` untouched.
- Route new Herdr/Core stall-guard & alert scenarios primarily into `openspec/specs/herdr-supervision/spec.md` (`12,847 B`) and apply lint-compliant lossless consolidation (`scripts/spec-semantic-lint.mjs` compliant `<!-- drop-only: ... -->` / scenario-preserving consolidation) in `openspec/specs/release-train-supervision/spec.md` (`40,479 B`, staying `< 45,000 B` hard cap), plus `README.md` in-place version bump only (`15,165 B <= 15,200 B` warn ceiling) and root `AGENTS.md` / `skills/AGENTS.md` / `skills/delivery-operations/AGENTS.md` mechanical companions.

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

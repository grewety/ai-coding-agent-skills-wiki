---
title: Change Brief — Watchdog event-cursor durable restore and zero-secret local discovery
type: brief
project: ai-coding-agent-skills
slug: watchdog-event-cursor-and-zero-secret-discovery
change_id: watchdog-event-cursor-and-zero-secret-discovery-01maye6m0ns8nzpyqzzxvh9sc7
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/1185
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/wave-train-watchdog.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner.mjs, tests/watchdog-event-cursor.test.mjs
scope_specs: none
lane: shipped
status: shipped
stage: shipped
shipped_date: 2026-12-29
priority: 5
depends_on: watchdog-daemon-and-prompt-pipeline-configurator-01maw39teg5awhh880q0rnmekj
prs: "1186, 1187"
shipped_commit: f3ab7613
review_gates_required: none
receipt_sha256: none
summary: Implemented durable parent-child event cursors, normal-path and recovery draining, and zero-secret loopback local discovery in PR 1186 and archived in PR 1187
next_action: none
worktree_head: 0f1f05c9
updated: 2026-12-29
---

# Change Brief: Watchdog event-cursor durable restore and zero-secret local discovery

## Goal

Harden the Wave D external Watchdog and deterministic Wave-Train runner (`wave-train-watchdog.mjs` & `wave-train-runner.mjs`) with two production-durability and local-security invariants from [[warp-evaluation]]:
1. **Event-cursor durable parent/child orchestration restore (`specs/replay-agent-events-on-restore`):** Persist parent-child links plus the last acknowledged event sequence per child Driver/bus stream so runner or Watchdog restarts recover missed terminal events (such as a child finishing while the parent was down) with bounded replay, no duplicate side effects, and partial-rediscovery failure tolerance.
2. **Zero-secret local discovery & strict loopback hardening (`specs/warp-control-cli/SECURITY.md`):** Ensure Watchdog/runner discovery records contain only PID, process start timestamp, protocol version, and loopback (`localhost`) metadata under owner-only permissions (`0700`/`0600`)—never bearer tokens or raw secrets—and enforce strict read-only exact-action handling on optional loopback `/api/v1/state`.

## Problem Context (Sanitized)

- Across OS reboots, crashes, or Watchdog restarts, a child Driver or Target-Hosted Bus envelope can transition to a terminal state while the runner is down; without persisted per-child event cursors, recovery risks either dropping terminal signals or replaying already-processed events from sequence 0.
- Local discovery files that store reusable tokens or bind broadly create unnecessary same-user secret-leakage surface.

## Scope

1. **Persisted parent-child event cursors (`skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner.mjs` & `wave-train-watchdog.mjs`):**
   - Persist `{ parentRunId, children: [{ childId, attemptUuid, lastAckSeq, terminalState }] }` atomically in `$WAVE_DIR/state.json`.
   - On restore, re-link all active/recent children, replay only events with `seq > lastAckSeq` (including terminal `succeeded`/`failed`/`cancelled` events that occurred while offline), and advance `lastAckSeq` only after durable checkpoint commit.
   - Handle partial child-rediscovery failures gracefully: isolate and log a single unreachable child without blocking restoration and event delivery for healthy sibling children; tear down event-delivery state cleanly when a run settles or is removed.
2. **Zero-secret owner-only discovery & exact-action read-only `/api/v1/state` (`wave-train-watchdog.mjs`):**
   - Store discovery records strictly in owner-only directories (`0700` dir, `0600` file on POSIX; user-private AppData on Windows) containing only `instance_id`, `pid`, `process_start_ms`, `protocol_version`, and exact loopback (`localhost`) address—explicitly rejecting non-loopback endpoints or discovery records containing secret/token fields.
   - Prune stale discovery records whose PID/start-time no longer matches a live process, and keep `/api/v1/state` strictly read-only with zero command-execution or write endpoints.
3. **Offline deterministic tests & packaging sync:**
   - Add fixture tests in `tests/watchdog-event-cursor.test.mjs` covering offline terminal child event recovery, non-duplicate replay after `lastAckSeq` commit, partial child-rediscovery failure isolation, stale discovery record pruning, and rejection of non-loopback or token-bearing discovery records.
   - Synchronize `release-train-supervisor` and bundle version metadata.

## Hard Invariants

- Never respawn a replacement Driver while an orphaned child (`attemptUuid`) remains unverified/live.
- Never write credentials, bearer tokens, raw environment variables, or terminal contents into discovery records or `/api/v1/state` responses.
- Preserve all Wave D pause-file, grant-expiry, Decision-Card, and crash-loop backoff invariants.

## Non-Goals

- Adding mutating remote RPC or command-submission endpoints to `/api/v1/state`.
- Modifying `wiki-delivery-sync` or `autonomous-implementation-review`.

## Done Looks Like

- Runner and Watchdog restarts recover missed child terminal events from `lastAckSeq` without duplicate side effects and survive partial child-rediscovery errors.
- Local discovery records contain zero secrets, enforce exact loopback (`localhost`) validation, and pass full offline unit, packaging, and `check-candidate.mjs` checks.

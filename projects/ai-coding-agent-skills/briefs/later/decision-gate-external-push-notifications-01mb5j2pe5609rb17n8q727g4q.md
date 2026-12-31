---
title: "Change Brief — External webhook/Hermes push notifications for concurring Decision Cards (A2)"
type: brief
project: ai-coding-agent-skills
slug: decision-gate-external-push-notifications
change_id: decision-gate-external-push-notifications-01mb5j2pe5609rb17n8q727g4q
github_issue: null
track: loop-improvement
priority: 12
depends_on: supervisor-stall-guard-and-herdr-alert-01mb5j2p8ttannb4my3q1dbvz2
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/decision-gate-bridge.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-watchdog.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, openspec/specs/release-train-supervision/spec.md, tests/, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/
scope_specs: release-train-supervision
lane: later
status: brief
stage: brief
prs: []
next_action: Dual-model brief review after A1 (supervisor-stall-guard-and-herdr-alert) ships
worktree_head: null
updated: 2026-12-31
---

# Change Brief: External Webhook & Hermes Push Notifications for Concurring Decision Cards (A2)

> **Operator Request (2026-12-31, Decision Card A -> `A1 first, A2 later`):** Follow-up to `supervisor-stall-guard-and-herdr-alert-01mb5j2p8ttannb4my3q1dbvz2` adding external push delivery (`webhook` and `hermes` Telegram/Discord/Slack) whenever a Wave-Train Supervisor or Stall-Guard recovery session pauses on a concurring decision (`scope-drift` / goal drift, `cap-exhaustion`, `security-disposition`, `governance-stop`).

## Goal

Wire sanitized external push notifications via `decision-gate-bridge.mjs` (`webhook` and `hermes` transports) and Supervisor/Stall-Guard escalation hooks so concurring Decision Cards notify the operator off-host immediately while keeping credentials, local paths, and raw untrusted scrollback out of outbound payloads.

## Scope

- Extend `decision-gate-bridge.mjs` + `wave-train-watchdog.mjs` with bounded external push dispatch (`DECISION_GATE_WEBHOOK`, authenticated `hermes` channel bindings) on `create` / `dispatch` for `scope-drift`, `governance-stop`, `cap-exhaustion`, and `security-disposition`.
- Enforce payload sanitization (strip absolute paths, usernames, tokens, raw terminal scrollback; include only `cardId`, `project`, `changeId`, `gateType`, short summary, and `X1`..`X4` option labels) and authenticated `channelBinding` / `responderBinding` verification for remote replies.
- Add unit tests with mocked webhook/Hermes adapters and update `openspec/specs/release-train-supervision/spec.md` + mechanical companions.

## Hard Invariants

- Never leak secrets, tokens, usernames, machine-local absolute paths, or raw untrusted PR/terminal text in outbound push payloads.
- External notifications carry zero automatic approval authority: replies must pass `verify-reply` with matching 64-hex `channelBinding` and `responderBinding`.
- Preserve `release-train-supervisor <= 50` files and `<= 50,000` bytes/script.

## Non-Goals

- Changing local Herdr/Orca desktop alerts (delivered in A1).

## Done Looks Like

- Verified external webhook/Hermes notifications fire on concurring Decision Cards with sanitized payloads and authenticated reply verification, backed by unit tests and 3-OS CI.

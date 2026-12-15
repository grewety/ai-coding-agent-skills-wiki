---
title: Change Brief — Async Decision Gates and Hermes Orchestrator Adapter
type: brief
project: ai-coding-agent-skills
slug: async-decision-gates-and-hermes-orchestrator-adapter
change_id: async-decision-gates-and-hermes-orchestrator-adapter-01m9e49f0ya31y5pyx80fctn3t
github_issue: 481
lane: shipped
status: shipped
stage: pr-ci
prs: "482, 483"
worktree_head: 7c874228c618f403371c1e3ca182921bce66bf01
next_action: "Monitoring PR #482 (7c874228) CI matrix + Claude Opus 5.5 delta review"
priority: 60
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/hermes-orchestrator.md, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/scripts/decision-gate-bridge.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs, skills/delivery-operations/release-train-supervisor/templates/decision-card.md, skills/delivery-operations/wiki-delivery-sync/templates/vault-local.md, docs/delivery-operations.md, CHANGELOG.md, .claude-plugin/marketplace.json, tests/delivery-operations-supervisor.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: release-train-supervision
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 9db13675b6eb571cc5944111b0488757917a58ab
receipt_sha256: none
summary: "Shipped tool-agnostic Async Decision Gates (decision-gate-bridge.mjs with schemaVersion 1 private JSON ledger, 60s clockSkew & 7-day async TTL, 32 KiB near-limit reserve, fail-closed exact 2-char reply/cancel binding, opt-in terminal/orca/webhook/hermes transports), grant-pinned decisionRecordsRoot in wave-train.mjs, Hermes Agent Orchestrator adapter (references/hermes-orchestrator.md with hermes-supervisor SOUL.md governance override & ADR 001 review boundary), vault-local.md private slot, release-train-supervisor 1.14.0 / wiki-delivery-sync 1.15.1 / delivery-operations 1.22.0, and Windows heartbeat CI timing flake fix (Issue #481, PR #482 at 346831b1, Archive PR #483 at 9db13675)."
---

# Change Brief: Async Decision Gates and Hermes Orchestrator Adapter

## Goal

Remove the last desktop-terminal bottleneck from unattended multi-repo release trains while preserving 100% tool-agnosticism and fail-closed governance:

1. **Tool-agnostic Async Decision Gate bridge (`decision-gate-bridge.mjs`):**
   - Define a structured JSON Decision Card envelope (`schemaVersion: 1`: `cardId`, `project`, `changeId`, `dangerTag`, `summary`, unique 2-char coded `options` `A1`..`A4`, `stateFile`) written atomically to `$RECORDS_ROOT` whenever a real governance gate fires (`finish`, goal/scope/invariant drift, cap exhaustion, security disposition).
   - Provide a pluggable, opt-in notification/reply transport layer configured **strictly in gitignored `_meta/local.md`** (never in tracked files), supporting:
     - **Orca native Decision Gates** (pushing to Orca desktop/mobile companion when running inside Orca).
     - **Generic local webhook / push notifier** (for example `ntfy` or operator-configured local endpoint, strictly opt-in).
     - **Hermes messaging gateway** (Telegram/Discord/Slack/CLI reply routing when Hermes is the active orchestrator).
     - **Plain terminal fallback** (zero external dependencies; standard stdin/chat Decision Card when no async transport is configured).
   - Enforce strict reply verification: accept only exact 2-character option codes bound to the active `cardId` (rejecting ambiguous, stale, or mismatched replies fail-closed).

2. **Hermes Agent as a live-qualified Orchestrator / Supervisor adapter (`references/hermes-orchestrator.md`):**
   - Qualify **Hermes Agent** (`hermes -p <supervisor-profile>`) as a first-class, opt-in **Supervisor/Orchestrator** alongside Orca, Antigravity, Codex, Claude, and Grok—consuming the exact same tool-agnostic `wiki.mjs heartbeat --all-projects --json`, `wave-plan --portfolio`, and `decision-gate-bridge.mjs` contracts.
   - Define the mandatory dedicated `hermes-supervisor` profile contract (host-local `~/.hermes/profiles/hermes-supervisor/SOUL.md`):
     - **Explicit governance override:** Overrides general `SOUL.md` default-picking rules so every real governance gate stays strictly fail-closed via Decision Cards (never silently self-approving `finish`, scope drift, or security dispositions).
     - **Heartbeat-driven execution:** Triggered by `wiki.mjs heartbeat` via `--query-file <path> --oneshot` (or scheduled `hermes cron` wrapping the zero-token pre-check), launching and monitoring coding Drivers inside Orca panes, Herdr panes, or standalone worktrees cleanly.
     - **Memory & review isolation:** Keeps Supervisor memory tools-only on `wiki-shared` (never ingesting `_meta/local.md`), disables external memory on autonomous Drivers, and keeps Direct-CLI independent packet review strictly on qualified Direct-CLI reviewers (`claude` / `codex` / `agy`) per ADR 001—Hermes orchestrates the loop and never replaces sealed Direct-CLI review.

## Problem Statement

Even with zero-token heartbeats, portfolio scheduling, and automated signal harvesters, an unattended loop pauses indefinitely at legitimate governance gates (`finish`, security dispositions) until the operator checks a desktop terminal. Meanwhile, Hermes Agent already offers native cron/heartbeat execution and multi-channel messaging gateways, making it an ideal optional orchestrator and async Decision Gate channel—provided its reactive Supervisor boundary, fail-closed `SOUL.md` override, and ADR 001 review boundary are formally engineered and verified.

## Scope

1. **Async Decision Gate bridge (`decision-gate-bridge.mjs`, `templates/decision-card.md`, `wave-train.mjs`):**
   - Implement structured Decision Card state serialization under `$RECORDS_ROOT`, pluggable transport dispatch (Orca / generic webhook / Hermes / terminal-only fallback), and strict `cardId` + option-code reply validation.
   - Add an optional `Async Decision Gate & Orchestrator` placeholder slot to `templates/vault-local.md` (strictly private, zero secrets in tracked files).
2. **Hermes Agent Orchestrator adapter (`references/hermes-orchestrator.md`, `SKILL.md`, `docs/delivery-operations.md`):**
   - Document the `hermes-supervisor` profile setup, `--query-file --oneshot` heartbeat dispatch, Orca/Herdr Driver handoff wiring, Hindsight `wiki-shared` isolation, and fail-closed qualification checklist (keeping ADR 001 Direct-CLI review intact).
3. **Tests & packaging sync:**
   - Add offline deterministic tests in `tests/delivery-operations-supervisor.test.mjs` covering Decision Card envelope serialization, `cardId` replay/mismatch rejection, mocked transport dispatch + offline fallback, and Hermes orchestrator profile/boundary assertions; synchronize versions and `CHANGELOG.md`.

## Hard Invariants

- **Tool-agnostic governance core:** Decision Cards and reply verification MUST work with zero external transports (plain terminal default); Orca, webhooks, and Hermes are strictly opt-in adapters configured in gitignored `_meta/local.md`.
- **Fail-closed authority preservation:** No async transport or Hermes `SOUL.md` heuristic may ever auto-approve a governance gate; every reply must match the exact active `cardId` and an allowed option code from an authenticated/configured operator channel.
- **ADR 001 review boundary intact:** Hermes Agent acts strictly as an optional Supervisor/Orchestrator (and async notification channel); sealed Direct-CLI independent review remains on qualified Direct-CLI reviewers (`claude` / `codex` / `agy`).
- **Zero credential leakage:** Webhook URLs, tokens, chat IDs, and Hermes profile paths live exclusively in gitignored `_meta/local.md` or host-local secret stores—never in tracked vault files or Decision Card logs.
- **Archive & spec discipline:** `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR; `check-candidate.mjs` passes with zero headroom alerts.

## Non-Goals

- Replacing Direct-CLI independent packet review with `hermes-dev-review`.
- Requiring Hermes Agent, Telegram/Discord, or webhooks for standard Orca/Herdr/terminal workflows.
- Storing messaging bot tokens or webhook secrets inside tracked wiki files.

## Done Looks Like

- `decision-gate-bridge.mjs` serializes Decision Cards cleanly to `$RECORDS_ROOT`, dispatches notifications through whichever opt-in transport is configured (or plain terminal fallback), and enforces fail-closed `cardId` + option-code reply verification.
- `references/hermes-orchestrator.md` defines a complete, live-qualifiable Hermes Agent Orchestrator workflow wired to `wiki.mjs heartbeat` and capable of driving Orca or Herdr Drivers without weakening governance or ADR 001 review independence.
- All repository, packaging, and candidate checks pass.

---
title: Change Brief — External Watchdog daemon and prompt-driven pipeline configurator
type: brief
project: ai-coding-agent-skills
slug: watchdog-daemon-and-prompt-pipeline-configurator
change_id: watchdog-daemon-and-prompt-pipeline-configurator-01maw39teg5awhh880q0rnmekj
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/1182
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/wave-train-watchdog.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-pipeline.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner-stages.mjs, skills/delivery-operations/release-train-supervisor/scripts/pipeline-schema.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs, skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs, skills/delivery-operations/release-train-supervisor/scripts/agent-adapters.mjs, skills/delivery-operations/release-train-supervisor/scripts/herdr-core-launch.mjs, skills/delivery-operations/release-train-supervisor/scripts/decision-gate-bridge.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-lifecycle.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-extensions.mjs, skills/delivery-operations/release-train-supervisor/scripts/triage-recovery.mjs, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/references/handover.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-supervisor-runner.test.mjs, tests/delivery-operations-wave-train.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/claude-installation.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-workflow.md, openspec/specs/release-train-supervision/spec.md
scope_specs: release-train-supervision
lane: shipped
status: shipped
stage: shipped
shipped_date: 2026-12-28
priority: 8
depends_on: split-release-train-supervision-spec-01maz3s6nschsqnqghtxv2k82j
prs: "1183, 1184"
shipped_commit: 0467935d
review_gates_required: none
receipt_sha256: none
summary: Implemented external Watchdog daemon (wave-train-watchdog.mjs) and prompt-driven pipeline configurator (wave-train-pipeline.mjs) with live runner liveness and deadline tracking in PR 1183 and archived in PR 1184
next_action: none
worktree_head: ab18b924182720d7bf4a39fca8cc662a2341851b
updated: 2026-12-28
---

# Change Brief: External Watchdog daemon and prompt-driven pipeline configurator

## Goal

Complete the zero-babysitting Wave-Train experience (Wave D of the 4-wave roadmap) by adding:
1. A lightweight, cross-platform **External Watchdog** (Option C / "Deacon" patrol pattern) that keeps registered Wave-Train runners alive across crashes, restarts, and incoming Target-Hosted Bus inbox envelopes without operator intervention.
2. A **Prompt-Driven Per-Project Pipeline Configurator** so the operator can wire in new multi-agent steps (e.g., an extra independent security reviewer, a custom build/E2E gate, or a post-ship deploy step) via natural language with schema-validated dry-run preview.

## Problem Context (Sanitized)

- Even a deterministic Wave-Train runner can be killed by a reboot, transient OOM, network drop, or OS sleep; and a hub runner needs to wake up automatically when downstream vaults drop new framework quirks into `inbox/incoming/`.
- Operators shouldn't have to hand-edit raw JSON schemas just to add a 3rd independent reviewer or a new verification gate to a project's pipeline.

## Scope

1. **External Watchdog (`node scripts/wave-train-watchdog.mjs --registry <path> --once`):**
   - Reads an owner-private registry (`$STATE_ROOT/registry.json`, outside Git) listing enrolled projects, their vault roots, `$RECORDS_ROOT`, and optional Target-Hosted Bus paths.
   - Single-pass idempotent patrol (`--once`, designed to be invoked every 1–2 minutes by `systemd --user` timer, POSIX cron, Windows Task Scheduler, or Herdr/Orca schedule — plus optional `--install-service` helper templates):
     - Skips projects with `wave-train.pause`, expired/exhausted grants, or an open pending Decision Card.
     - Detects crashed/exited runners with active checkpoints (`$WAVE_DIR/state.json`) and restarts `wave-train-runner.mjs` cleanly (with bounded crash-loop backoff, e.g., max 3 restarts in 15 min before escalating to a Decision Card).
     - Detects newly eligible work (`briefs/next/` non-empty, OR Target-Hosted Bus `inbox/incoming/*.json` non-empty for a hub project) while a valid grant is active and no runner is running, and spawns the runner automatically.
     - Runs a read-only GitHub issue + `/wave-admit` | `/hold` poller and a read-only open/contributed PR poller (using `pr-watch-snapshot.mjs`: changes requested / `BEHIND` / failed checks -> resume; merged -> ship; closed -> park), keeping all external PR comments strictly behind the untrusted-data / trusted-approver admission boundary.
     - Detects stalled runners past their stage heartbeat timeout (`heartbeat_at` + runner PID/process-start identity + stage `stall_timeout_ms` persisted by `wave-train-runner.mjs` in `$WAVE_DIR/state.json` / runner heartbeat file, distinguishing live slow Driver/CI waits with advancing/active child custody from a hung or dead runner) and logs a diagnostic + bounded recovery (terminating any confirmed wedged runner PID and reconciling or cleanly terminating orphaned `hc` Driver terminals via persisted `attempt=<uuid>` / `terminal` handle before respawn so two Drivers never mutate the same worktree) or single operator alert.
     - Automatically enrolls (or updates) active Wave-Train projects in `$STATE_ROOT/registry.json` when the Wave-Train entrypoint launches `wave-train-runner.mjs`, so zero-touch runs are always monitored by Watchdog without manual registry hand-editing.
     - Optional loopback-only (`localhost`) read-only `/api/v1/state` endpoint exposing sanitized runner/watchdog status without secrets or write authority.
2. **Prompt-Driven Per-Project Pipeline Configurator (`wave-train-pipeline` skill / CLI):**
   - Accepts an operator's natural-language request scoped to one project (Step 1 = per-project `$RECORDS_ROOT/pipeline.json`, e.g., *"Add a 3rd independent reviewer using Codex focused on security after Opus"* or *"Add a post-ship deploy + live smoke check"*).
   - Translates the request into a proposed diff against `$RECORDS_ROOT/pipeline.json`, validates it deterministically against Wave B's JSON Schema (checking adapter validity, DAG acyclicity, read-only flags, timeouts, and authority boundaries — rejecting any step that weakens required gates or escalates grants silently).
   - Renders a clear human-readable **dry-run preview** (before/after stage graph + exact diff + any extra grant/authority required) and applies atomically only after confirmation (or explicit autonomous config authority).
   - Supports rollback to the previous `pipeline.json` snapshot if a newly added step misbehaves.
3. **Documentation & Tests:**
   - Cross-platform setup templates for `systemd --user` (WSL2/Linux), cron, and Windows Task Scheduler (supporting mixed Windows+WSL2 deployments).
   - Unit and integration tests covering Watchdog crash recovery, runner heartbeat/stall detection vs active Driver/CI waits, orphaned `hc` terminal & wedged-PID reconciliation before respawn, auto-enrollment into `registry.json`, crash-loop backoff, inbox-triggered hub wakeup, pause/Decision-Card respect, and Pipeline Configurator schema validation, cycle rejection, and dry-run/apply/rollback.

## Hard Invariants

- Watchdog must **never** override `wave-train.pause`, expired grants, or pending Decision Cards, and must enforce crash-loop backoff to prevent infinite respawn loops.
- Watchdog must **never** respawn a replacement runner/Driver while an orphaned Driver terminal (`attempt=<uuid>`) or wedged runner PID from the prior attempt remains unverified/live.
- Prompt-driven pipeline edits must **never** weaken hard invariants, drop required review/CI gates silently, or widen remote write/deploy/spend grants without explicit operator approval.
- Keep all registry paths, tokens, and `pipeline.json` host bindings private outside Git.

## Non-Goals

- Global multi-project pipeline inheritance/templates (deferred to a later enhancement after per-project configuration is proven).
- Replacing Herdr Core / Orca terminal UX (Watchdog uses the same qualified adapters and logs cleanly).

## Done Looks Like

- A single Watchdog patrol cleanly recovers crashed runners, wakes the hub runner when `inbox/incoming/` receives new framework quirks, and respects pause files, Decision Cards, and crash-loop backoff.
- An operator can add, reorder, or remove a reviewer or verification step in a project's `pipeline.json` via a short prompt, inspect the schema-validated stage graph preview, and have the next wave execute it deterministically.
- Cross-platform Watchdog templates and full test suites pass cleanly.

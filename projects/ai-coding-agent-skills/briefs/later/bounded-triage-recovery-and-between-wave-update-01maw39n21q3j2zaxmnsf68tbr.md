---
title: Change Brief — Bounded 5-attempt triage recovery and between-wave self-update
type: brief
project: ai-coding-agent-skills
slug: bounded-triage-recovery-and-between-wave-update
change_id: bounded-triage-recovery-and-between-wave-update-01maw39n21q3j2zaxmnsf68tbr
github_issue: null
scope_specs: none
lane: later
status: brief
stage: brief
depends_on: deterministic-wave-train-runner-and-pipeline-schema-01maw39fv09gq6szyxb4tv5mg7
prs: []
next_action: Confirm planning authority
worktree_head: null
updated: 2026-12-27
---

# Change Brief: Bounded 5-attempt triage recovery and between-wave self-update

## Goal

Add autonomous fault recovery and non-disruptive framework self-updating to the deterministic Wave-Train runner (Wave C of the 4-wave roadmap):
1. When any stage hits an unexpected failure, invoke a bounded **Triage LLM recovery loop** (up to `max_triage_attempts`, default `5`, configurable) that attempts safe recovery **and** classifies whether the quirk is `project`, `framework`, or `environment` — feeding framework insights into the Target-Hosted Bus even when recovery succeeds.
2. Before starting each new wave, let downstream runners inspect the hub's `broadcast/release.json` and apply skill/runtime updates **only when useful and safe**, rolling back cleanly without disturbing planned waves if an update check fails.

## Problem Context (Sanitized)

- Deterministic runners halt cleanly on unexpected errors, which is safe, but without a bounded LLM triage loop even minor recoverable surprises (flaky E2E timeout, stale lock, unexpected CLI output format, transient git/env glitch) require manual operator babysitting.
- Conversely, if an agent quietly works around a framework bug and moves on, that friction insight is lost instead of hardening `delivery-wiki`.
- When the upstream hub ships a framework fix, downstream runners need a safe, downstream-controlled checkpoint *between* waves to pick it up without ever interrupting or breaking an active or planned wave.

## Scope

1. **Bounded `TRIAGE_RECOVER` Sub-Loop (`max_triage_attempts`, default `5`):**
   - Configurable in `pipeline.json` / `grant.json` (`max_triage_attempts`, bounded positive integer, default `5`), with explicit separation between `stall_timeout_ms` backoff retries and hard `Failed` 5x Triage escalations.
   - On unexpected stage failure, the runner captures a compact diagnostic bundle (stage name, command, exit code, bounded stderr/stdout tail, git status, and summary of prior triage attempts so attempts never repeat the same failed action).
   - Invokes a fresh, scoped Triage LLM requiring strict JSON output:
     - `diagnosis`, `recovery_action`, `retry_stage` (boolean),
     - `classification: "project" | "framework" | "environment"`,
     - optional sanitized `quirk: { friction_key, root_cause, reproduction, prevention_proposal }`.
   - Every attempt appends to `$WAVE_DIR/friction-log.json`.
   - **Self-healed quirks are preserved:** When recovery succeeds on attempt `k <= max_triage_attempts`, the runner resumes the failed stage **and** carries every `classification: "framework"` quirk into the wave's recap and Target-Hosted Bus inbox relay (automatically, with zero operator interaction when hub binding + grant are configured).
   - **Clean escalation on exhaustion:** If all `max_triage_attempts` fail (or Triage returns `retry_stage: false` for a governance/destructive boundary), the runner halts the project cleanly, writes the full failure report + `friction-log.json`, emits one numbered Decision Card (alerting via Orca `--unread` / Herdr / webhook), and still relays any confirmed sanitized `framework` quirks to the hub inbox.
2. **Non-Disruptive Between-Wave Self-Update Check (Downstream-Controlled):**
   - Strictly **before** claiming a new wave (never mid-wave), the downstream runner reads `$HUB_BUS/broadcast/release.json` (read-only, fail-open with a warning if the hub path is temporarily unavailable).
   - Evaluates an explicit policy predicate (`shouldUpdateBetweenWaves`):
     - Hub `version` / `git_sha` is newer than the vault's recorded baseline (or lists a `resolved_friction_key` previously hit by this project),
     - Vault checkout is completely clean and no sibling project holds an active vault lock or active wave mutation,
     - Project's `update_policy` permits between-wave auto-updates (`auto | relevant-only | manual`).
   - When applying an update:
     - Snapshots current baseline/state, runs skill/runtime update, and verifies with `wiki.mjs doctor` + `wiki-check.mjs --strict`.
     - On **success**: logs an ack receipt to `$HUB_BUS/inbox/acks/` and starts the planned wave on the updated framework.
     - On **failure**: **rolls back / holds the update**, logs a sanitized `framework` quirk envelope to the hub inbox, and **proceeds with the planned wave uninterrupted** on the known-good prior baseline (never letting a bad upstream update derail planned product delivery).
3. **Tests:**
   - Fixture tests covering: recovery on attempt 2 with recovered `framework` quirk still relayed to hub inbox; exhaustion after 5 attempts producing a Decision Card + full `friction-log.json`; guardrail rejection if triage attempts a forbidden action; between-wave update applied cleanly; failed between-wave update rolled back while the planned wave still executes cleanly; unreachable hub bus failing open.

## Hard Invariants

- Triage recovery must **never** weaken tests, bypass review/CI/security gates, widen `scope_paths`, force-push, delete user work, or touch sibling projects' files.
- Between-wave updates must **never** run mid-wave or abort/disturb planned product waves on failure.
- Strip all machine-local paths, usernames, and secrets before writing any hub inbox envelope.

## Non-Goals

- External OS-level Watchdog daemon and prompt-driven `pipeline.json` editor (Wave D).
- Unbounded retries (always strictly capped by `max_triage_attempts` and wall-time/grant expiry).

## Done Looks Like

- Unexpected failures trigger up to `max_triage_attempts` (default 5) scoped triage recoveries, retaining and automatically relaying `framework` quirks to the hub inbox even after successful self-healing.
- Downstream runners safely check `broadcast/release.json` between waves, update when useful/safe, and roll back cleanly without disturbing planned waves on any verification failure.
- All recovery, guardrail, friction-capture, and non-disruptive update tests pass.

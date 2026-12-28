---
title: Change Brief — Bounded 5-attempt triage recovery and between-wave self-update
type: brief
project: ai-coding-agent-skills
slug: bounded-triage-recovery-and-between-wave-update
change_id: bounded-triage-recovery-and-between-wave-update-01maw39n21q3j2zaxmnsf68tbr
github_issue: "1122"
scope_paths: skills/delivery-operations/release-train-supervisor/, tests/delivery-operations-wave-train.mjs, tests/delivery-operations-supervisor.test.mjs
scope_specs: none
lane: shipped
status: shipped
stage: pr-open
track: loop-improvement
priority: 15
depends_on: ci-speedup-pr-resolution-and-retro-capture-01mawsv14ph4212fvp9jdn9zz1
prs: "1123, 1124"
next_action: "Settle PR #1123 checks and review threads, then squash-merge"
worktree_head: 4e0f5fac
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: 2039a95bdf4c7136d991104e68fad7cbe983ef20
review_gates_required: none
receipt_sha256: none
summary: "Bounded 5-attempt triage recovery, per-(client,model) effort profiles with high clamp, and pre-claim between-wave self-update (release-train-supervisor 1.31.14 / delivery-operations 1.49.21)"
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
3. **Per-`(client, model)` Effort Capability Table & Bounded Retry Escalation (`capable-model-first`, cap `high`):**
   - Extend `agent-role-adapters.mjs` / Wave-Train configuration with a deterministic per-`(client, model)` profile table (`supportedEfforts`, `defaultEffort`, `maxAutoEffort`, `timeoutMsByEffort`) across `codex`, `claude`, `agy`, `grok`, and `mcode` (respecting model-specific effort lattices, `grok` packet timeout cliffs, and `mcode` `<think>` token headroom).
   - **Capable model first:** start Phase 1/2/Triage on the capable default model (`gpt-6.3-astra`, `claude-opus-5-6`, `gemini-4-neon`, etc.) at `medium` (reserving `low` for pure mechanical/docs/closure turns), rather than starting on a weaker model.
   - **Bounded effort escalation on retry:** when a stage or `TRIAGE_RECOVER` retry re-runs after failure (`REQUEST_CHANGES`, failed gate, or missed check), automatically step up effort +1 rung (`low -> medium -> high`) while scaling `timeoutMs` via `timeoutMsByEffort`. **Stop automatic escalation at `high`** (`xhigh`/`max` remain human-only to protect rolling quotas and latency). If `high` still fails, switch model family / second opinion or escalate via Decision Card upon budget exhaustion.
   - Record `{ client, model, effort, escalated_from, reason }` in wave/friction records so `wave-recap` measures rework ROI across effort tiers.
4. **Tests:**
   - Fixture tests covering: recovery on attempt 2 with recovered `framework` quirk still relayed to hub inbox; exhaustion after 5 attempts producing a Decision Card + full `friction-log.json`; guardrail rejection if triage attempts a forbidden action; per-`(client, model)` effort validation, `capable-model-first` retry escalation `medium -> high` clamping strictly at `high` (never auto-selecting `xhigh`/`max`), and `timeoutMsByEffort` scaling; between-wave update applied cleanly; failed between-wave update rolled back while the planned wave still executes cleanly; unreachable hub bus failing open.

## Hard Invariants

- Triage recovery must **never** weaken tests, bypass review/CI/security gates, widen `scope_paths`, force-push, delete user work, or touch sibling projects' files.
- Automatic effort escalation must **never** exceed `high` (`xhigh`/`max` require explicit operator grant) or downgrade away from the capable model on first attempt.
- Between-wave updates must **never** run mid-wave or abort/disturb planned product waves on failure.
- Strip all machine-local paths, usernames, and secrets before writing any hub inbox envelope.

## Non-Goals

- External OS-level Watchdog daemon and prompt-driven `pipeline.json` editor (Wave D).
- Unbounded retries (always strictly capped by `max_triage_attempts` and wall-time/grant expiry).

## Done Looks Like

- Unexpected failures trigger up to `max_triage_attempts` (default 5) scoped triage recoveries, retaining and automatically relaying `framework` quirks to the hub inbox even after successful self-healing.
- Retry/triage escalation uses the capable model first, steps effort `medium -> high` on failure while scaling `timeoutMs`, and clamps strictly at `high`.
- Downstream runners safely check `broadcast/release.json` between waves, update when useful/safe, and roll back cleanly without disturbing planned waves on any verification failure.
- All recovery, guardrail, effort-escalation, friction-capture, and non-disruptive update tests pass.

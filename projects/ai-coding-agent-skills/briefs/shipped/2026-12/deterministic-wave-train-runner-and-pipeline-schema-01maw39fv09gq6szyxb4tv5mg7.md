---
title: Change Brief — Deterministic Wave-Train runner and per-project pipeline schema
type: brief
project: ai-coding-agent-skills
slug: deterministic-wave-train-runner-and-pipeline-schema
change_id: deterministic-wave-train-runner-and-pipeline-schema-01maw39fv09gq6szyxb4tv5mg7
github_issue: "1114"
scope_paths: skills/delivery-operations/release-train-supervisor/, tests/delivery-operations-wave-train.mjs, tests/delivery-operations-supervisor.test.mjs
scope_specs: none
lane: shipped
status: shipped
stage: proposing
track: loop-improvement
priority: 10
depends_on: vault-git-lock-and-target-hosted-bus-01maw39axn5ky5dvnqe7g5ce89
prs: "1115, 1116"
next_action: "Phase 1 proposal and charter-v1 review (#1114)"
worktree_head: f673da4cd118fd0740dd109d7733b094c295ba57
updated: 2026-12-27
shipped_date: 2026-12-27
shipped_commit: 0a91edccf93bdf53c9306137080765ab3875b8ee
review_gates_required: none
receipt_sha256: none
summary: Shipped deterministic Wave-Train runner and pipeline schema (Wave B)
---

# Change Brief: Deterministic Wave-Train runner and per-project pipeline schema

## Goal

Invert control of bounded Wave-Trains (Wave B of the 4-wave roadmap): move the outer multi-wave state machine out of Markdown prose and into a **thin, deterministic, multi-agent Node/TS runner** driven by a schema-validated per-project `pipeline.json`, so required steps (gates, reviews, `brief-ship`, `wave-recap`, hub inbox relay, and continuous wave progression) are guaranteed by code rather than remembered by an LLM.

## Problem Context (Sanitized)

- Relying on an LLM to execute a multi-file Markdown runbook as the outer control loop leads to context dilution, skipped closeout steps (`wave-recap`, upstream relay), guessed CLI flags (`hc stop` vs `hc kill`), wasted E2E wall time after a review rejects, and premature halts between waves.
- Proven industry harnesses (Anthropic's *Effective Harnesses for Long-Running Agents*, OpenAI Symphony) own the loop in deterministic code and call LLMs only as scoped, stateless reasoning steps.

## Scope

1. **Per-Project Declarative Pipeline Schema (`$RECORDS_ROOT/pipeline.json`):**
   - Define and validate (JSON Schema) a per-project declarative pipeline supporting:
     - Ordered stages: `preflight`, `implement`, `verify_and_review`, `fix`, `integrate`, `recap`, `relay`.
     - `parallel` groups with `depends_on` between steps (e.g., host E2E running in parallel with primary reviewer, followed by second-opinion reviewer receiving primary findings + diff).
     - `cancel_gates_on_reject: true` using `AbortController` so any in-flight host E2E/shell gate is immediately cancelled when a required reviewer returns `REQUEST_CHANGES`.
     - Explicit bounds: `max_review_rounds`, `max_concurrent_by_stage`, per-step timeouts, read-only enforcement flags, strict prompt templates, workspace hooks, cwd containment, secret scrubbing, and structured JSON output schemas.
     - Hot-reload of `pipeline.json` and `grant.json` with last-known-good fallback on validation error; per-tick reconciliation cancelling paused/held/parked runs (`CanceledByReconciliation`); and a read-only `status --json` command.
2. **Multi-Agent Runtime Adapter Interface:**
   - Implement a uniform adapter contract (`invoke({ cwd, promptFile, readOnly, model, effort, schema, timeout, signal }) -> { ok, output, rawLog, exitCode }`) with built-in adapters for:
     - `codex` (interactive via Herdr Core `hc run` + `hc ls --json` completion tracking & `hc kill` cleanup, optional `codex-app-server` adapter with Herdr for token/rate-limit telemetry, plus direct CLI mode),
     - `claude` (`claude --print` read-only with tool restrictions and zero MCPs),
     - `agy` (read-only plan mode with settings pin and stdin/tool-denial checks),
     - `shell` (deterministic local commands such as `pnpm build/lint/test`, Playwright E2E, Cloudflare deploy).
   - Validate structured LLM outputs (e.g., review `{ verdict, blocking[], minor[] }`, recap `{ seven_questions, spec_drift, quirks[] }`) with 1 automatic schema-repair retry on malformed JSON.
3. **Deterministic Wave-Train Runner CLI (`node scripts/wave-train-runner.mjs --project <p> --records-root <dir>`):**
   - Persists durable per-wave checkpoints in `$WAVE_DIR/state.json` so every wave runs at **0% carried Supervisor context** and restarts resume from the last committed checkpoint without duplicating side effects.
   - Executes the complete wave lifecycle:
     - `PREFLIGHT` (grant, expiry, pause file, `wiki.mjs doctor`, `wave-plan`, plus `contribution-admission --preflight` gate for GitHub issue/PR intake before `CLAIM`)
     - `CLAIM` (`wave-train.mjs claim-wave` + atomic `brief-move` to `now` + linked worktree creation)
     - `IMPLEMENT` (dispatch configured Driver adapter + monitor)
     - `VERIFY_AND_REVIEW` (parallel gates + reviewers; on `REQUEST_CHANGES`, abort superseded gates and run bounded fix rounds)
     - `INTEGRATE` (commit, operator PR review/CI/Aikido fix loop using `pr-watch-snapshot.mjs` + Refinery, or external fork handoff `Now -> Contributed` + fix/rebase resume `Contributed -> Now` per `merge_authority`, `brief-ship`, worktree removal & `hc kill`)
     - `RECAP` (fresh stateless LLM turn generating `recap.json` preserving all existing `wiki.mjs wave-recap` goals: 7 questions, full Spec Drift Audit with `--findings`, max-15 pitfalls pruning, Measured ROI keep-or-revert, hard-gov vs `auto_promote` + `next/` overhaul, and classified quirks)
     - `RELAY` (if `framework` quirks exist and Target-Hosted Bus binding + grant allow, drop sanitized envelopes into hub `inbox/incoming/` via Wave A's `inbox-submit`)
     - `SETTLE` (`wave-train.mjs close-wave`)
     - `LOOP` (recheck grant, pause file, budget, and `briefs/next/`; continue automatically until empty or halted).
4. **Unit & Dry-Run Fixture Tests:**
   - Deterministic fixture tests using mock adapters covering: happy-path multi-wave loop, `REQUEST_CHANGES` aborting in-flight E2E and converging in Round 2, crash/resume from `state.json`, pause-file halt between waves, and automatic `recap.json` + hub inbox submission.

## Hard Invariants

- Never bypass `grant.json` bounds, `wave-train.pause`, read-only reviewer restrictions, or `merge_authority` rules.
- Never allow an adapter step to widen `scope_paths`, weaken invariants, or skip required reviews/gates.
- Keep all machine-local paths and credentials strictly inside `$RECORDS_ROOT` and gitignored `_meta/local.md`.

## Non-Goals

- Bounded 5-attempt self-healing triage loop and between-wave self-update (Wave C).
- External Watchdog daemon and prompt-driven `pipeline.json` configurator (Wave D).
- Global cross-project pipeline templates (Step 1 is strictly per-project `pipeline.json`).

## Done Looks Like

- `wave-train-runner.mjs` drives a multi-wave fixture end-to-end across multiple agent adapters with 0% Supervisor context accumulation, automatic `AbortController` E2E cancellation on review reject, mandatory `recap.json`, and automatic Target-Hosted Bus relay.
- All schema, adapter, checkpoint-resume, and cancellation tests pass cleanly.

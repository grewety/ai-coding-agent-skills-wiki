---
title: OpenAI Symphony Evaluation & Adopted Inspirations
type: reference
project: ai-coding-agent-skills
tags: [evaluation, architecture, symphony, wave-train, orchestration, worktree-hooks]
date: 2026-12-28
updated: 2026-12-28
---

# OpenAI Symphony Evaluation & Adopted Inspirations

Point-in-time synthesis (2026-12-28, retroactive to Waves A–D and worktree lifecycle work landed in December 2026) of [`openai/symphony`](https://github.com/openai/symphony) (`SPEC.md` and `WORKFLOW.md`) compared with this release-train control plane and `grewety/ai-coding-agent-skills`.

Follows the initial positioning note in [Wiki Architecture Evaluation](wiki-architecture-evaluation.md).

## Decision: **Adopt selected control-plane and lifecycle invariants; keep our Git-wiki + OpenSpec + fail-closed governance**

OpenAI Symphony defines a language-agnostic daemon specification (`SPEC.md`) plus an Elixir/BEAM reference service that polls an issue tracker (Linear), manages isolated per-issue workspaces with `WORKFLOW.md` lifecycle hooks, and drives `codex app-server` runs with explicit reconciliation, retry backoff, and observability.

We did **not** adopt Symphony's Linear-centered daemon or single-vendor `codex app-server` runtime as our control plane. Instead, we extracted its strongest deterministic loop, workspace-hook, reconciliation, and observability invariants into our Node/ESM Wave-Train runner and portable worktree lifecycle contract.

## Where this framework is ahead (or intentionally different)

- **Zero-tracker Git-native control plane:** Directory-based Markdown lanes (`briefs/{now,next,later,parked,shipped/YYYY-MM}/`, [ADR 004](../decisions/004-dataview-directory-lanes.md)) with OpenSpec `tasks.md` as the sole mutable product task authority, rather than polling an external ticket SaaS.
- **Fail-closed governance & cross-model verification:** Cryptographic Freeze boundary, sealed read-only Direct-CLI Independent Reviewer packets ([ADR 001](../decisions/001-direct-cli-reviewer-simplification.md)), `grant.json` wave/wall-hour/spend bounds, unique-coded Decision Cards, and explicit untrusted-data admission for public GitHub issues/PRs ([External Contribution Intake](external-contribution-intake.md)).
- **Multi-agent, tool-agnostic execution:** Uniform adapter contract across `codex`, `claude`, `agy`, `grok`, `mcode`, and `shell` over plain `git worktree`, Herdr (`herdr`/`hc`), or Orca—rather than coupling to `codex app-server`.
- **Closed-loop self-improvement:** Mandatory end-of-wave `recap.json` (7-question retrospective, spec-vs-code drift audit, `pitfalls.md` pruning), Target-Hosted Bus quirk relay ([[vault-git-lock-and-target-hosted-bus-01maw39axn5ky5dvnqe7g5ce89]]), bounded 5-attempt `TRIAGE_RECOVER` with capable-model-first effort escalation (`high` clamp), and non-disruptive between-wave self-update.

## Adopted ideas & brief provenance

| Symphony Concept (`SPEC.md` / `WORKFLOW.md`) | Adopted Form in Our Framework | Brief / Status |
| :--- | :--- | :--- |
| **4-stage workspace lifecycle hooks** (`after_create`, `before_run`, `after_run`, `before_remove`, bounded timeouts, `cwd` safety) | Tool-agnostic 4-stage worktree lifecycle contract with portable env vars (`DELIVERY_WORKTREE_PATH`, `DELIVERY_BRANCH`, `DELIVERY_PROJECT_KEY`, `DELIVERY_CHANGE_ID`), opt-in runner in `scripts/worktree-lifecycle.mjs`, and adapter mappings for Orca, Herdr + Worktrunk (`wt`), and ADR 005 / plain `git worktree`. | [[worktree-lifecycle-hooks-and-worktrunk-support-01m9e498cqxpg047ykn2n3k9qk]] (**shipped**, 2026-12-09) |
| **Deterministic outer orchestrator in code** (control inversion: code owns the state machine, LLMs are stateless scoped steps) | `wave-train-runner.mjs` drives the outer multi-wave state machine (`PREFLIGHT -> CLAIM -> IMPLEMENT -> VERIFY_AND_REVIEW -> INTEGRATE -> RECAP -> RELAY -> SETTLE -> LOOP`) from schema-validated per-project `$RECORDS_ROOT/pipeline.json` with durable `$WAVE_DIR/state.json` checkpoints at 0% Supervisor context. | [[deterministic-wave-train-runner-and-pipeline-schema-01maw39fv09gq6szyxb4tv5mg7]] (**shipped**, 2026-12-27) |
| **Per-stage concurrency caps, strict prompt templates, `cwd` containment, & secret scrubbing** (`SPEC.md` §§5.4, 8.3, 9.5, 15.2–15.3 — Amendment #3) | Added `max_concurrent_by_stage`, strict prompt template validation, workspace hooks, `cwd` containment, and secret scrubbing to `pipeline.json` schema and runner enforcement. | [[deterministic-wave-train-runner-and-pipeline-schema-01maw39fv09gq6szyxb4tv5mg7]] (**shipped**, 2026-12-27) |
| **Dynamic config hot-reload with last-known-good fallback** (`SPEC.md` §6.2 — Amendment #3) | Runner hot-reloads `pipeline.json` and `grant.json` between ticks/stages and retains the last-known-good config on validation error instead of crashing mid-wave. | [[deterministic-wave-train-runner-and-pipeline-schema-01maw39fv09gq6szyxb4tv5mg7]] (**shipped**, 2026-12-27) |
| **Per-tick active-run reconciliation** (`SPEC.md` §8.5 — Amendment #3) | Runner reconciles active runs on each tick and cancels paused, held, or parked runs cleanly (`CanceledByReconciliation`), paired with `AbortController` cancellation of in-flight gates on review rejection. | [[deterministic-wave-train-runner-and-pipeline-schema-01maw39fv09gq6szyxb4tv5mg7]] (**shipped**, 2026-12-27) |
| **Structured runtime snapshot & optional `codex-app-server` telemetry** (`SPEC.md` §§10, 13.3, 13.5 — Amendment #3) | Added read-only `status --json` snapshot command and an optional `codex-app-server` adapter alongside Herdr for token/rate-limit telemetry without making it mandatory. | [[deterministic-wave-train-runner-and-pipeline-schema-01maw39fv09gq6szyxb4tv5mg7]] (**shipped**, 2026-12-27) |
| **Stall timeout vs. hard-failure retry separation** (`SPEC.md` §§8.4–8.5, 14 — Amendment #3) | Explicitly separated transient `stall_timeout_ms` backoff retries from hard `Failed` bounded 5-attempt `TRIAGE_RECOVER` escalations so slow/stalled turns do not burn triage budget or trigger premature Decision Cards. | [[bounded-triage-recovery-and-between-wave-update-01maw39n21q3j2zaxmnsf68tbr]] (**shipped**, 2026-12-28) |
| **Optional loopback-only read-only status HTTP surface** (`SPEC.md` §13.7 — Amendment #3) | Queued optional `localhost`-only read-only `/api/v1/state` endpoint on the external Watchdog exposing sanitized runner/watchdog status with zero secrets and zero write authority. | [[watchdog-daemon-and-prompt-pipeline-configurator-01maw39teg5awhh880q0rnmekj]] (**later**, Wave D) |

## Explicitly excluded from Symphony

- **External tracker (Linear) as primary scheduler:** Our wiki directory lanes and GitHub intake admission gate (`source_issue_sha256`, trusted approver pins) avoid third-party tracker lock-in and keep untrusted public issue content outside runner scheduling authority.
- **Single-file `WORKFLOW.md` mixing repo contract and runtime prompt:** We separate commit-coupled repo policy (`<repo>/AGENTS.md`, `openspec/`) from private host-local runtime policy (`$RECORDS_ROOT/pipeline.json`, `$RECORDS_ROOT/grant.json`, `_meta/local.md`) per [ADR 005](../decisions/005-xdg-records-standalone-config-and-ttl.md).
- **Mandatory always-on Elixir/BEAM service or `codex app-server` protocol:** Our core runner remains zero-dependency Node ESM; external supervision is an opt-in single-pass `--once` Watchdog (Wave D) triggered by standard OS timers (`systemd --user`, cron, Windows Task Scheduler).
- **Unreviewed autonomous merge/completion without cryptographic Freeze or cross-model review:** Symphony leaves acceptance and merge policy largely to the repository prompt; we keep Freeze digests, read-only Independent Reviewer receipts, and explicit `merge_authority` invariants enforced in deterministic code.

---
title: "Change Brief — Direct-CLI review: on-demand ANTHROPIC_API_KEY failover on OAuth quota exhaustion"
type: brief
project: ai-coding-agent-skills
slug: review-candidate-claude-api-key-fallback
change_id: review-candidate-claude-api-key-fallback-01mb3w49mrs7e5crhdvekx6a4r
github_issue: null
track: loop-improvement
priority: 22
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-candidate.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/worker-handoff.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, openspec/specs/independent-review-cross-family-and-agy/spec.md, docs/claude-reviewer.md, tests/review-direct-receipts.test.mjs, tests/review-direct-runtime.test.mjs
scope_specs: independent-review-cross-family-and-agy
lane: later
status: brief
stage: brief
prs: []
next_action: "Dual-model review before promotion to Next"
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Direct-CLI Review — On-Demand `ANTHROPIC_API_KEY` Failover on OAuth Quota Exhaustion

> Operator directive (2026-12-30): support loading a private on-demand `ANTHROPIC_API_KEY` cleanly in `review-candidate.mjs` strictly as a USD-capped failover when primary flat-rate Claude host OAuth (and any configured `$0` flat-rate fallback) settles with a quota or rate-limit failure.

## Goal

Extend Direct-CLI independent review (`review-candidate.mjs` and its external `host.json` schema) so an operator can pin an optional, USD-capped `claude` API-key fallback (`authentication: { mode: "api-key", envFile: "..." }` or explicit authorized env var with `maxBudgetUsd`) that is admitted **only** when the primary host-OAuth Claude invocation settles with a verified quota/rate-limit failure—preserving zero accidental API spend during normal flat-rate operation and recording actual failover spend in the per-change review ledger.

## Scope

- Extend `review-candidate.mjs` host config / admission / replay verification to support an explicit USD-capped `claude` API-key `fallbackReviewer` (or failover route) alongside existing `agy` fallback rules:
  - Keep `ANTHROPIC_API_KEY` stripped on primary host-OAuth invocations so normal runs never accidentally bill the API.
  - Admit the `ANTHROPIC_API_KEY` failover strictly after a settled primary quota/rate-limit failure, loading the credential only for that isolated child invocation from an owner-private `0600` file (or explicitly authorized launch env) and passing `--max-budget-usd` bound to the admission cap.
  - Record primary failure reason, failover runtime/authentication mode, actual model, and USD spend in the sealed receipt and per-change ledger, verifiable offline via `--verify`.
  - Fail closed on missing/permissive (`!= 0600` on POSIX) secret files, authentication errors, missing USD budget bounds, or ledger cap overruns.
- Document the failover contract in `openspec/specs/independent-review-cross-family-and-agy/spec.md`, `docs/claude-reviewer.md`, and `skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md`.
- Add unit and replay tests in `tests/review-direct-receipts.test.mjs` and `tests/review-direct-runtime.test.mjs` covering OAuth-primary stripping, quota-triggered failover, non-quota fail-closed stop, permissive secret-file rejection, budget cap enforcement, and zero secret leakage into receipts/exports/logs.

## Hard Invariants

- **Never bill API credits silently:** Primary host-OAuth runs MUST continue omitting `ANTHROPIC_API_KEY`; failover activates only on settled quota/rate-limit failure and requires an explicit positive `maxBudgetUsd` bound in the admission/ledger.
- **Zero secret leakage:** Never write `ANTHROPIC_API_KEY` values into review exports, receipts, handovers, logs, or tracked files; reject non-`0600` / symlinked secret files fail-closed.
- **Exact offline verification:** `--verify` must independently prove the primary quota failure, bounded failover runtime, exact commit/export hashes, and budget accounting.

## Non-Goals

- Storing API keys in Git repositories, `_meta/local.md`, or shared host environments.
- Removing or relaxing flat-rate host-OAuth defaults or cross-family second-opinion rules.

## Done Looks Like

- `review-candidate.mjs` supports USD-capped, quota-triggered `ANTHROPIC_API_KEY` failover with offline `--verify` proof and zero secret leakage; all unit/runtime/replay tests and `check:candidate` pass on Linux, macOS, and Windows.

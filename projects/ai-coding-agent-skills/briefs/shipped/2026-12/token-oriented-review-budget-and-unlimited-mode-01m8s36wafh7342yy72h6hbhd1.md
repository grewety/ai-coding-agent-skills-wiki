---
title: Change Brief — Token-Oriented Review Budget and Unlimited Mode
type: brief
project: ai-coding-agent-skills
slug: token-oriented-review-budget-and-unlimited-mode
change_id: token-oriented-review-budget-and-unlimited-mode-01m8s36wafh7342yy72h6hbhd1
github_issue: 139
lane: shipped
status: shipped
stage: finishing
prs: "147, 148"
worktree_head: dc787fe
next_action: "Waiting for archive closure PR #148 checks to settle and merge"
updated: 2026-12-01
shipped_date: 2026-12-01
shipped_commit: e03410f
receipt_sha256: none
summary: Replaced USD review spend caps with provider-agnostic token-oriented and unlimited budget modes + out-of-packet citation hardening
---

# Change Brief: Token-Oriented Review Budget and Unlimited Mode

## Goal
Replace USD-based review spend caps and reservations in `autonomous-implementation-review` and `openspec-delivery` with a single, provider-agnostic **token-oriented budget model** that also supports an explicit **`unlimited`** mode for subscription-backed CLI accounts (`codex`, `grok`, `agy`, `claude`, etc.).

## Scope
- `skills/delivery-operations/autonomous-implementation-review/scripts/review-spend.mjs` (and callers in `review-candidate.mjs`, `review-inputs.mjs`):
  - Drop USD pricing/micros reservations (`reservedUsdMicros`, `settledUsdMicros`, `upperUsdMicros`, `changeCapUsdMicros`, `costControl` USD limits) from the budget ledger and admission schema.
  - Introduce a simple budget config:
    - `budgetMode: "tokens" | "unlimited"`
    - When `"tokens"`: track and enforce total token usage (input + output + reasoning tokens) per run and per change, with a clear fallback/estimation or packet-count circuit breaker when a CLI client omits token telemetry.
    - When `"unlimited"`: skip token/cost caps entirely while keeping an optional **max packets / max review rounds** circuit breaker (defaulting to a 2-round convergence guard that recommends a cross-family second opinion or operator Decision Card instead of looping indefinitely on one reviewer).
  - Harden `review-candidate.mjs` / `review-direct-receipt.mjs` against out-of-packet path citations: instruct reviewer prompts to cite only assigned packet paths, and record out-of-packet notes as non-fatal warnings rather than aborting remaining packets with `receipt-invalid`.
- `skills/delivery-operations/openspec-delivery/` and shared `low-touch-policy.mjs`: align policy and documentation with token / unlimited budgets and remove USD cap boilerplate from Driver prompts and handover schemas.
- `openspec/specs/` and unit tests: update specs, fixtures, and regression tests for `tokens` mode, `unlimited` mode, missing-telemetry handling, and max-rounds circuit-breaking.

## Hard Invariants
- Keep `autonomous-implementation-review` and `openspec-delivery` within the 50-file package ceiling and `<= 55,000` bytes per core script.
- Keep both copies of `low-touch-policy.mjs` byte-identical.
- Preserve fail-closed admission on malformed budget configs and preserve deterministic loop-termination guards (`maxRounds` / `maxPackets`) even in `unlimited` mode.

## Non-Goals
- No USD price tables, currency conversion, or provider-specific billing API scraping.

## Done Looks Like
- Reviewers on subscription accounts (`codex`, `grok`, `agy`, etc.) run cleanly in `unlimited` or `tokens` mode without artificial USD reservations or provider-side USD limit records.
- Non-converging review loops still pause automatically via the packet/round circuit breaker.
- All repository tests and package/spec checks pass.

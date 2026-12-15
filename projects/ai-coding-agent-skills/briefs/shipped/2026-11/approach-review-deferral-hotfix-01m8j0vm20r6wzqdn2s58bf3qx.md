---
title: Fix approach-mode replay blocking on valid declared deferrals
type: brief
project: ai-coding-agent-skills
slug: approach-review-deferral-hotfix
change_id: approach-review-deferral-hotfix-01m8j0vm20r6wzqdn2s58bf3qx
github_issue: 99
lane: shipped
status: shipped
stage: finishing-closure
prs: "100, 101"
worktree_head: 48ac90650b7dd702dbfd38f3902be8bab576aa70
next_action: "Resolving Aikido #4730251507, merging PR #101 closing #99, verifying Pages, running install:local --update"
updated: 2026-11-29
shipped_date: 2026-11-29
shipped_commit: e876cf2a133b972595f1dccaea38713ce9ec5f57
receipt_sha256: 32c30d88b3ae8e8bdcce938eeee6c30a0dffcabea801f7a9632da994fa7026d8
summary: Restored approach-mode freeze readiness (review-candidate.mjs + operator-planning.mjs charterObservation/proposalFreeze) for charter-validated declared deferrals and containment boundaries (0.28.1 / 1.18.1; 151/151 Pages byte-matched; synced locally).
---

# Change Brief: Fix Approach-Mode Replay Blocking on Valid Declared Deferrals

## Goal

Fix the regression in `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-candidate.mjs` (lines 595–597) where Direct-CLI `approach`-mode replay unconditionally downgrades `approach.action === "freeze-ready"` to `"blocked"` whenever `accepted.receipt.coverageLimitations.length > 0`, even when `orchestration-core.mjs` (`charter-v1`) explicitly accepts `declared-deferral` and `containment-boundary` entries and `review-admission.mjs` instructs reviewers to emit them. This blocks `#98` (`parallel-gates-and-incremental-review-speedup-01m8hr9dsxmnrvz3ate0esbq6p`) from obtaining a verifier-native `freeze-ready` planning review.

## Scope

1. **Fix `approach`-mode coverage-limitation downgrade in `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-candidate.mjs`:**
   - Only downgrade `approach.action === "freeze-ready"` to `"blocked"` when `coverageLimitations` contains a real coverage gap (any entry whose `class` is not `"declared-deferral"` or `"containment-boundary"`, such as `"packet-gap"`), or when an `in-scope` ledger item remains `"open"`.
   - Preserve all existing `candidate`-mode zero-waiver checks, `packet-gap` blocking, open `in-scope` ledger blocking, and exact-SHA / receipt-framing verification.
2. **Keep the hotfix strictly 1-packet:**
   - Add regression tests in `tests/review-direct.test.mjs` and/or `tests/review-candidate.test.mjs` covering:
     - `approach`-mode with `declared-deferral` + `containment-boundary` and zero findings stays `freeze-ready` under both `whole-file` and `receipt-only` proof levels.
     - `approach`-mode with `packet-gap` or open `in-scope` ledger item still downgrades to `blocked`.
   - Bump `autonomous-implementation-review` / `autonomous-orchestration` patch version and synchronize affected version pins in `docs/` and `tests/`.
   - Do not expand scope or touch `openspec/specs/openspec-integration/spec.md`.

## Hard Invariants

- Never weaken `candidate`-mode zero-waiver coverage checks, `packet-gap` blocking, open `in-scope` ledger blocking, exact-SHA binding, or whole-file proof.
- Unmodified Hermes `skills-guard-v16` scan passes with zero new findings vs `main`.

## Done Looks Like

- Direct-CLI `approach`-mode replay preserves `freeze-ready` when a zero-finding receipt lists only valid `declared-deferral` and `containment-boundary` entries, while still blocking on `packet-gap` or open `in-scope` ledger items.
- Ships cleanly in 1 review packet, syncs locally (`install:local --update`), and immediately unblocks `#98` (`parallel-gates-and-incremental-review-speedup-01m8hr9dsxmnrvz3ate0esbq6p`).

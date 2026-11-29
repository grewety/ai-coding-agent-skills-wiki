---
title: Change Brief — Low-Touch Ledger Settlement, Rebase-Safe Plan Digests, and Bounded PR Auto-Remediation
type: brief
project: ai-coding-agent-skills
slug: low-touch-ledger-and-rebase-hardening
change_id: low-touch-ledger-and-rebase-hardening-01m8hrnp177pxdch1rj6zchnj9
github_issue: null
lane: later
status: brief
updated: 2026-11-28
---

# Change Brief: Low-Touch Ledger Settlement, Rebase-Safe Plan Digests, and Bounded PR Auto-Remediation

## Goal

Restore the standing target of **2 operator touches per change** (frozen-plan approval + `finish`) by eliminating the 5 avoidable governance interrupts observed during `#92`: settle automatic review-ledger reservations against actual API spend, separate bounded infrastructure/framing retries from the operator review cap, make Goal Contract digests rebase-safe when plan content is unchanged, and allow bounded 1-cycle auto-remediation for genuine in-scope PR/Deep-Review logic findings during `finish`. **Fail-closed alternative:** fall back immediately to explicit operator approval whenever actual cost cannot be parsed from CLI telemetry, whenever a rebase alters any Goal Contract artifact, or whenever a PR finding requires a scope change, weakens a safeguard, or needs a false-positive disposition.

## Scope

1. **Actual-Cost Ledger Settlement & Separate Infrastructure-Retry Cap (`review-spend.mjs` / `openspec-low-touch`):**
   - Reserve worst-case `maxBudgetUsd × packets` before launch to enforce hard pre-flight spend bounds, then **settle** the ledger entry to actual reported USD cost after completion (falling back to the reservation only when a CLI does not report cost).
   - Track bounded infrastructure/framing retries (`receipt-invalid`, timeout, transport error) under a separate retry sub-allowance (e.g., up to 2 automatic per-packet retries) instead of permanently burning the operator's automatic review-count cap.
2. **Content-Addressed Goal Contract Digest (`change-guard.mjs` / `delivery-cli.mjs`):**
   - Compute the approved Goal Contract digest from canonical plan content (`proposal.md`, `specs/`, `tasks.md`, gates, scope) rather than binding plan approval to the raw parent commit SHA.
   - Preserve exact-SHA binding for candidate reviews, gate runs, and `finish` verification, while allowing a clean rebase onto `main` with byte-identical Goal Contract content to inherit the existing plan approval without an extra operator interrupt.
3. **Bounded Auto-Remediation for In-Scope PR Findings During `finish` (`protected-finish.mjs` / `openspec-delivery`):**
   - Allow `openspec-low-touch` to pre-authorize 1 bounded local fix + regression-test + re-review cycle during `finish` for genuine in-scope logic/custody findings reported by CI or Aikido Deep Review (within the existing spend cap and frozen file scope).
   - Keep mandatory immediate escalation for any finding that requires expanding frozen plan scope, weakens a security/verification safeguard, or appears to be a false positive requiring thread disposition.
4. **Tests & Synchronized Docs:**
   - Add positive and negative tests for reservation-to-actual settlement, retry sub-allowance bounds, rebase-safe Goal Contract digest verification (including rejection when plan content changes), and bounded PR auto-remediation boundaries.
   - Update `docs/openspec-workflow.md`, `docs/openspec-operator-runbook.md`, `skills/software-development/openspec-delivery/references/low-touch.md`, and version/packaging tests.

## Hard Invariants

- Hard pre-flight budget reservations must still block launching a run whose worst-case cost could exceed the remaining cap.
- Any modification to `proposal.md`, `specs/`, `tasks.md` scope/gates, or any out-of-scope file must invalidate plan approval and escalate to the operator.
- Exact-SHA binding, zero-waiver coverage, and untouched-worktree integrity remain strictly enforced on every candidate, PR-fix, and closure commit.

## Non-Goals

- Removing explicit operator authority over frozen-plan approval or remote `finish` publication.
- Auto-dispositioning or silencing security/CI warnings without a verified code fix.

## Done Looks Like

- A routine change that needs a clean rebase onto `main`, 1 local fix cycle, or 1 in-scope PR Deep-Review fix completes in **2 operator touches** instead of 5–7.
- Settled ledger spend reflects actual CLI cost (not permanently locked worst-case reservations) and `receipt-invalid` retries do not exhaust the operator's review cap.
- All 5 local gates and independent review pass with zero findings.

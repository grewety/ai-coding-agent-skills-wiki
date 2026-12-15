---
title: Change Brief — 1-Touch Autopilot (propose-to-finish-ready), Ledger Settlement, Rebase-Safe Plan Digests & PR Auto-Remediation
type: brief
project: ai-coding-agent-skills
slug: low-touch-ledger-and-rebase-hardening
change_id: low-touch-ledger-and-rebase-hardening-01m8hrnp177pxdch1rj6zchnj9
github_issue: 107
prs: "108, 109"
lane: shipped
status: shipped
stage: finishing
worktree_head: 0084c5afceed9c24acf065e948dc77535e9a75b7
next_action: "Watching closure PR #109 checks (1-pkt closure review passed at $0.31) toward merge, #107 closure, and live GitHub Pages parity"
updated: 2026-11-30
shipped_date: 2026-11-30
shipped_commit: eda0a643184713d4897631d752f535620e9e40b1
receipt_sha256: d82f15db4ff0a7e9e9355149bf2bf36f60cc822c5863de27a4827345465ffefa
summary: "Shipped propose-to-finish-ready autopilot, actual-cost review-ledger settlement, rebase-safe Goal Contract digests, bounded 1-cycle PR auto-remediation, and duplicate-check disambiguation (1.14.7 / 0.29.5 / 1.19.5)"
---

# Change Brief: 1-Touch Autopilot (`propose-to-finish-ready`), Ledger Settlement, Rebase-Safe Plan Digests, and Bounded PR Auto-Remediation

## Goal

Achieve **1-touch Goal-Locked Autopilot** (`finish` publication as the single routine operator gate after brief dispatch) by eliminating mid-run rubber-stamp stops when the goal and invariants are unchanged: add an opt-in brief-bound `propose-to-finish-ready` mode that advances seamlessly across Freeze into local execution when `0`-finding `charter-v1` review passes with zero brief drift, settle automatic review-ledger reservations against actual API spend, separate bounded infrastructure/framing retries (and Cycle-1 baseline resets) from the operator review cap, make Goal Contract digests rebase-safe when plan content is unchanged, and allow bounded 1-cycle auto-remediation for genuine in-scope PR/Deep-Review logic findings during `finish`. **Fail-closed alternative:** stop immediately for explicit operator approval whenever the frozen Goal Contract drifts from the brief's declared scope/invariants, whenever actual cost cannot be parsed from CLI telemetry, whenever a rebase alters any Goal Contract artifact, or whenever a PR finding requires a scope change, weakens a safeguard, or needs a false-positive disposition.

## Scope

1. **Opt-In Brief-Bound `propose-to-finish-ready` Mode & Root `incremental-v1` Adoption (`AGENTS.md` / `delivery-policy.mjs` / `operator-records.mjs`):**
   - Enable `<!-- openspec-review-protocol: incremental-v1 -->` in root `AGENTS.md` (`#98` shipped the runtime, but root `AGENTS.md` never enabled the marker—causing `#104` to require a full 10-packet `$25`-locked re-review on a `+7/-8` line cosmetic import/indent fix instead of a 1-packet `localFix` delta review!).
   - Support `openspec-proposal: propose-to-finish-ready` (alongside `propose-to-freeze`) bound to a sealed brief digest (`goal`, allowed `scope`, `invariants`, `nonGoals`, and spend/execution ceiling).
   - When strict OpenSpec + metadata validation and `0`-finding `charter-v1` `approach` review pass and the frozen `Goal Contract` stays strictly within the brief's scope and invariants, create the plan-only Freeze commit, record brief-bound plan approval automatically, and continue directly into local implementation, gates, and exact-candidate review until `finish-ready`—stopping earlier only on Goal/Scope/Invariant drift or exhausted cap.
2. **Actual-Cost Ledger Settlement & Automatic Framing-Retry / Baseline-Reset Sub-Allowance (`review-spend.mjs` / `openspec-low-touch`):**
   - Reserve worst-case `maxBudgetUsd × packets` before launch to enforce hard pre-flight spend bounds, then **settle** the ledger entry to actual reported USD cost after completion (falling back to the reservation only when a CLI does not report cost).
   - Track bounded infrastructure/framing retries (`invalid-receipt`, timeout, transport error, plus deterministic Cycle-1 baseline `approach` resets when `correction` is cleared on unchanged validated plan bytes) under an automatic sub-allowance without requiring manual `retryGrant` / convergence-stop confirmations or permanently burning the operator's review-count cap.
3. **Content-Addressed Goal Contract Digest (`change-guard.mjs` / `delivery-cli.mjs`):**
   - Compute the approved Goal Contract digest from canonical plan content (`proposal.md`, `specs/`, `tasks.md`, gates, scope) rather than binding plan approval to the raw parent commit SHA.
   - Preserve exact-SHA binding for candidate reviews, gate runs, and `finish` verification, while allowing a clean rebase onto `main` with byte-identical Goal Contract content to inherit the existing plan approval without an extra operator interrupt.
4. **Bounded Auto-Remediation for In-Scope PR Findings & Duplicate-Check Disambiguation During `finish` (`protected-finish.mjs` / `delegated-delivery.mjs`):**
   - Allow `openspec-low-touch` to pre-authorize 1 bounded local fix + regression-test + re-review cycle during `finish` for genuine in-scope logic/custody findings reported by CI or Aikido Deep Review (within the existing spend cap and frozen file scope), and disambiguate duplicate GitHub check-run names (such as `push` + `pull_request` `verify` runs) by `detailsUrl` / run identity in `watchPullRequest`.
   - Keep mandatory immediate escalation for any finding that requires expanding frozen plan scope, weakens a security/verification safeguard, or appears to be a false positive requiring thread disposition.
5. **Tests & Synchronized Docs:**
   - Add positive and negative tests for `propose-to-finish-ready` brief-bound auto-continuation vs. drift rejection, reservation-to-actual settlement, framing-retry/baseline-reset bounds, rebase-safe Goal Contract digest verification, and bounded PR auto-remediation boundaries.
   - Update `AGENTS.md`, `docs/openspec-workflow.md`, `docs/openspec-operator-runbook.md`, `skills/software-development/openspec-delivery/references/low-touch.md`, and version/packaging tests.

## Hard Invariants

- Hard pre-flight budget reservations must still block launching a run whose worst-case cost could exceed the remaining cap.
- Any modification or drift beyond the brief's `scope`/`invariants`—or any edit to `proposal.md`, `specs/`, or `tasks.md` after Freeze—must stop automatic continuation and escalate to the operator.
- Exact-SHA binding, zero-waiver coverage, and untouched-worktree integrity remain strictly enforced on every candidate, PR-fix, and closure commit; remote `finish` publication always requires explicit operator authority.

## Non-Goals

- Unattended remote `finish` publication (`git push`, PR merge, or GitHub Pages deploy) without explicit operator authorization.
- Auto-dispositioning or silencing security/CI warnings without a verified code fix.

## Done Looks Like

- A routine on-brief change runs straight from Brief Dispatch to verified local `finish-ready` with **0 intermediate operator confirmations**, completing end-to-end in **1 routine operator touch (`finish`)** even across a clean rebase, 1 framing retry, or 1 in-scope PR Deep-Review fix.
- Settled ledger spend reflects actual CLI cost (not permanently locked worst-case reservations) and `invalid-receipt` retries do not exhaust the operator's review cap.
- All local gates and independent review pass with zero findings.

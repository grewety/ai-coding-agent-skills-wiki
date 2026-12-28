---
title: Change Brief — Multi-model review cross-critique second round for contested findings
type: brief
project: ai-coding-agent-skills
slug: multi-model-review-cross-critique-round
change_id: multi-model-review-cross-critique-round-01maye6m0nh59m0key46h04yd1
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/1160
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-supervisor.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-candidate.mjs, tests/review-cross-critique.mjs, tests/review-candidate.test.mjs
scope_specs: none
lane: shipped
status: shipped
stage: shipped
track: loop-improvement
priority: 65
depends_on: annotated-diff-review-grounding-and-rubric-01maye6m0ncn6q6q7h6a21w3cc
prs: "1165, 1166"
next_action: none
worktree_head: 3cf13dddc73948c9c0d950de26841d70d9e6f658
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: c9cd2dab
review_gates_required: none
receipt_sha256: none
summary: Added opt-in bounded 1-round multi-model cross-critique protocol with durable pair custody, anonymized Proposal A/B critique prompts, and paired ledger settlement to autonomous-implementation-review 0.41.0 in autonomous-orchestration 1.31.0 (PR 1165, 1166)
---

# Change Brief: Multi-model review cross-critique second round for contested findings

## Goal

Add an opt-in, bounded **second-round cross-critique** protocol to `autonomous-implementation-review` inspired by [[warp-evaluation]] (`warpdotdev/common-skills/cross-critique`):
- When a primary independent reviewer and a cross-family second-opinion reviewer produce **materially divergent verdicts or contested blocking findings** on the same sealed snapshot, circulate concise anonymized summaries (`Reviewer A` / `Reviewer B`) back to both models for structured pros/cons critique and revision before synthesizing a final disposition or escalating to an operator Decision Card.

## Problem Context (Sanitized)

- Today when primary and cross-family second-opinion reviewers disagree (for example, one flags a blocking architecture/security defect while the other approves), the Supervisor must either treat every contested note as blocking or manually adjudicate without letting the two reviewers challenge each other's concrete evidence.
- Blind vote-counting favors whichever model sounds more confident rather than whichever model has stronger code-level evidence.

## Scope

1. **Divergence detector & anonymized cross-critique packet builder (`skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-candidate.mjs` & `review-direct-supervisor.mjs`):**
   - Detect material divergence between primary and second-opinion review outputs on the same sealed snapshot (e.g., `APPROVE` vs. `REQUEST_CHANGES`, or disputed `High`/`Medium` blocking findings). Skip cross-critique immediately when reviewers already agree (zero wasted tokens/latency).
   - Build compact, anonymized critique prompts (`Proposal A` / `Proposal B`, stripping model/vendor names to avoid bandwagon bias) requesting structured JSON output from each reviewer:
     - `pros` (what the rival finding gets right),
     - `cons` (hidden assumptions, missed code paths, false positives),
     - `revisedVerdict` and `wouldRevise` (boolean + rationale),
     - `evidenceAnchors` (exact `[OLD:n]`/`[NEW:n]`/`[OLD:n,NEW:m]` diff anchors).
2. **Bounded execution, budget enforcement, & evidence synthesis:**
   - Bound cross-critique strictly to **1 round** inside the existing per-change review spend and round caps (never looping).
   - Keep both reviewers strictly read-only against the same immutable snapshot; synthesize the final disposition by evidence quality (converged consensus -> proceed; unresolved blocking disagreement -> concise Decision Card presenting both critiques side by side).
3. **Offline deterministic tests & packaging sync:**
   - Add fixture tests in `tests/review-cross-critique.mjs` imported by `tests/review-candidate.test.mjs` (preserving the calibrated 84-file `tests/*.test.mjs` shard inventory) covering: no-op skip on reviewer agreement, anonymized packet generation on verdict divergence, structured pros/cons schema validation, convergence on revision, fail-closed Decision Card payload on persistent disagreement, and strict 1-round/budget cap enforcement.
   - Synchronize `autonomous-implementation-review` and bundle version metadata.

## Hard Invariants

- Round 1 reviews MUST remain 100% independent; cross-critique activates only after both independent Round 1 receipts are sealed.
- Cross-critique stays strictly read-only, bounded to 1 round within configured spend/review caps, and can never silently dismiss a confirmed security/correctness defect without verifiable code evidence.

## Non-Goals

- Multi-round debate loops or >2-model voting councils.
- Modifying `openspec-delivery` or `release-train-supervisor` scripts.

## Done Looks Like

- Contested primary vs. second-opinion reviews automatically trigger a bounded, anonymized 1-round cross-critique that either resolves false positives with code-anchored evidence or produces a sharper side-by-side escalation payload.
- All unit, packaging, and `check-candidate.mjs` checks pass cleanly.

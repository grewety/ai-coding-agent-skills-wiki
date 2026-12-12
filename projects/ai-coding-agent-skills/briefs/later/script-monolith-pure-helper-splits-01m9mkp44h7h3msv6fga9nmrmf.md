---
title: Change Brief — Extract Pure Stream-Audit, Schema, and Evaluation Helper Modules from Oversized Skill Monoliths (A1 Phase 2)
type: brief
project: ai-coding-agent-skills
slug: script-monolith-pure-helper-splits
change_id: script-monolith-pure-helper-splits-01m9mkp44h7h3msv6fga9nmrmf
github_issue: null
lane: later
status: draft
stage: brief
track: loop-improvement
priority: 75
depends_on: script-cap-recalibration-and-tab-cleanup-01m9mkp42mx634cgz6c4725xbc
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review, skills/software-development/openspec-delivery
scope_specs: none
updated: 2026-12-12
---

# Change Brief: Extract Pure Stream-Audit, Schema, and Evaluation Helper Modules from Oversized Skill Monoliths (`A1` Phase 2)

## Goal

Optional high-cohesion follow-up to `script-cap-recalibration-and-tab-cleanup-01m9mkp42mx634cgz6c4725xbc` (`A1`): once the `<= 46` (delivery) and `<= 45` (reviewer) file ceilings and `50,000 B` hard / `46,000 B` warn caps are live, split into two file-disjoint briefs (one per skill package) when adding features to monolithic scripts:

1. **`autonomous-implementation-review` (+2 files: 42 -> 44/45):**
   - Extract pure `review-stream-audit.mjs` (`auditPiStream`, `auditClaudeStream`, `reviewAnswer`, `extractTokenTelemetry` -> frees `~12 KB` from `review-direct-adapters.mjs` and `~15 KB` from `review-direct-supervisor.mjs`).
   - Extract pure `review-schemas.mjs` (`validateReviewRequest`, `reviewPrompt`, `validateExportHostPaths` -> frees `~9–11 KB` from `orchestration-core.mjs` and `review-direct-receipt.mjs`).
   - Update `runtimeSources` in `implementer-runtime.mjs` and add the corresponding historical-replay inventory branch in `delegated-delivery.mjs`.
2. **`openspec-delivery` (+1–2 files: 44 -> 45–46/46):**
   - Extract pure evaluation/decision helpers out of `protected-finish.mjs` (`protectedFinish`) and `delivery-cli.mjs` (`deliveryEvaluation`), and move pure proposal/card helpers from `delivery-preflight.mjs` into `operator-planning.mjs` (`21.9 KB`).

## Hard Invariants

- Split into two separate, file-disjoint briefs before promoting to `next/` (one for `autonomous-implementation-review`, one for `openspec-delivery`) so each change has exact `scope_paths` and clean version companions.
- Keep all `fs`/process sinks in existing files so `script_sast_sinks` stays warning-free; maintain cycle-free ESM imports and full historical `runtimeSources` replay compatibility.

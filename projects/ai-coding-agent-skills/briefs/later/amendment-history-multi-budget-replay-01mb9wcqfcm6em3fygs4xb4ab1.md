---
title: Change Brief — Support historical multi-budget charter records in amendmentHistory()
type: brief
project: ai-coding-agent-skills
slug: amendment-history-multi-budget-replay
change_id: amendment-history-multi-budget-replay-01mb9wcqfcm6em3fygs4xb4ab1
github_issue: null
scope_specs: none
scope_paths: skills/software-development/autonomous-implementation-review/scripts/orchestration-core.mjs, skills/software-development/openspec-delivery/scripts/recovery-custody.mjs, tests/autonomous-implementation-review.test.mjs
lane: later
status: brief
stage: brief
prs: []
next_action: Confirm planning authority
worktree_head: null
updated: 2027-01-02
origin: self-improvement-wave-65
---

# Change Brief: Support historical multi-budget charter records in amendmentHistory()

## Goal

Update `amendmentHistory()` in `autonomous-implementation-review/scripts/orchestration-core.mjs` (and any matching settlement/recovery validation helpers in `openspec-delivery`) so multi-entry charter settlement records whose `budget` or `charter` stepped cleanly across earlier entries (such as `#1289` `i1`, which stepped `budget: 1 -> 1 -> 2 -> 3` and `charter.clauses: 3 -> 3 -> 4 -> 4` from `C1 -> G1 -> H1 -> I1`) remain eligible for standard `#1301` amendment admission without failing with `"Review identity or input drift"`.

## Scope

- Inspect `orchestration-core.mjs` `amendmentHistory()` (`entries` replay loop passing the final `record.budget` and `record.charter` against every prior entry) and verify whether each historical entry should validate against its recorded entry/receipt charter or prior step boundary while preserving fail-closed binding checks on tampering, missing receipts, or active head drift.
- Check downstream callers in `openspec-delivery` (`recovery-custody.mjs` / `validateAmendmentAdmission`) for any identical single-budget replay assumption.
- Add targeted unit tests in `tests/autonomous-implementation-review.test.mjs` covering a multi-budget, multi-charter historical settlement record alongside existing single-budget regression cases.

## Hard Invariants

- Preserve fail-closed verification of receipt hashes, chain linkage across settled entries, charter clause structure, and active worktree/input bindings; never silently accept unverified or tampered historical entries.
- Keep existing `#1301` single-budget amendment admission behavior unchanged.

## Non-Goals

- Changing `#1302` (`operator-recovery.mjs`) recovery semantics or loosening live phase custody checks.

## Done Looks Like

- `validateAmendmentAdmission` / `amendmentHistory()` succeeds cleanly on historical multi-step settlement records like `#1289` `i1`, fails closed on any tampered historical entry or receipt mismatch, and passes full unit tests and `check:candidate`.

---
title: Observation — Scope Hermes safe-verdict invariants to newly added packages plus zero-added-findings baseline comparison
type: brief
project: wiki
slug: scope-hermes-safe-verdict-to-new-packages-plus-baseline
change_id: scope-hermes-safe-verdict-to-new-packages-plus-baseline-01m8pzka1hr9k4cet49nkhkpzm
github_issue: null
lane: shipped
status: shipped
updated: 2026-11-30
shipped_date: 2026-11-30
shipped_commit: 48a89aa
receipt_sha256: none
summary: "Promoted Hermes safe-verdict + addedFindings 0 baseline comparison into pitfalls #19"
---

# Observation: Scope Hermes `safe`-Verdict Invariants to Newly Added Packages + `addedFindings: 0` Baseline Comparison

## What Happened

During `#119` (`[[executable-specs-and-tdd-skills-01m8k0ta87hctr8bk7ehxv6byg]]`), the `Driver` wrote its `Goal Contract` invariant as *"zero community-install refusals"* across the entire `npm run test:security` run rather than scoping `verdict: "safe"` (`0` findings / `0` refusals) to the **newly added skill packages** while comparing pre-existing packages (`openspec-delivery` `20` baseline cautions, `autonomous-implementation-review` `29` baseline cautions) via `addedFindings: 0` against `main` (`PROJECT.md` Standing Automatic Caps). That forced an extra re-freeze cycle (`+0.15 USD`).

## Suggested Rule

In `PROJECT.md` and `Driver` instruction templates for `ai-coding-agent-skills`, phrase Hermes security invariants explicitly as: **"Any newly added skill package returns `verdict: safe` (`0` findings), while the full-repo `skills-guard-v16` scan passes `3/3` negative controls and adds `0` findings (`addedFindings: 0`) relative to the `main` baseline cautions."**

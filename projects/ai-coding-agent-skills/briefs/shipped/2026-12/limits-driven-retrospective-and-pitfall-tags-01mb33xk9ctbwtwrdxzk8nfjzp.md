---
title: "Change Brief — P1.9: Reuse authoritative scripts/limits.json in recap/heartbeat and add filterable pitfall tags"
type: brief
project: ai-coding-agent-skills
slug: limits-driven-retrospective-and-pitfall-tags
change_id: limits-driven-retrospective-and-pitfall-tags-01mb33xk9ctbwtwrdxzk8nfjzp
github_issue: "1296"
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-heartbeat.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-context.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-pitfalls.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-runtime.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/references/wave-friction.md, skills/delivery-operations/wiki-delivery-sync/references/runtime-provenance.md, skills/delivery-operations/AGENTS.md, openspec/specs/delivery-wiki/spec.md, openspec/specs/delivery-wiki-context/spec.md, tests/delivery-operations.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, packages/delivery-wiki-cli/package.json, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/delivery-operations.md, docs/claude-installation.md, docs/environment-preparation.md, docs/openspec-installation.md, docs/openspec-workflow.md
scope_specs: delivery-wiki, delivery-wiki-context
lane: shipped
status: shipped
stage: pr-open
priority: 28
depends_on: default-concurrent-next-promotion-policy-01mb61rjb89s933nq65cta7wpc
prs: "1298, 1299"
next_action: "Watch PR #1298 3-OS CI and Aikido checks on a369fc1a, then merge"
worktree_head: a369fc1a2f435e97ec3484a04a5f230889577a67
updated: 2026-12-31
brief_review_status: approved
brief_review_by: codex-gpt-6.3-astra
brief_review_at: 2026-12-31
brief_review_sha256: d3511acb9d05f7c79b3a095efae70ffb5eae127843e0c49997c553e3a0f22327
brief_review_family: gpt
brief_review_2_status: approved
brief_review_2_by: agy-gemini-4-neon-high
brief_review_2_at: 2026-12-31
brief_review_2_sha256: d3511acb9d05f7c79b3a095efae70ffb5eae127843e0c49997c553e3a0f22327
brief_review_2_family: gemini
shipped_date: 2026-12-31
shipped_commit: 522fafa2
review_gates_required: none
receipt_sha256: none
summary: Reuse authoritative scripts/limits.json in heartbeat/wave-recap and add filterable pitfall tags
---

# Change Brief: Limits-Driven Retrospective & Filterable Pitfall Tags (P1.9)

> Consolidates headroom policy alignment across `wiki-heartbeat.mjs` and `wiki-wave-recap.mjs`, plus shared `applies_to` pitfall filtering (`wiki-pitfalls.mjs`).

## Goal

1. Extract a shared policy/threshold resolver (within `wiki-pitfalls.mjs` / `wiki-heartbeat.mjs` without growing `wiki.mjs` `46,464 B` or `wiki-wave-recap.mjs` `882` lines past limits) aligned with `scripts/check-candidate.mjs` classification (expanded packages `46000/50000` B scripts & `46/60` files vs default packages `49500/54999` B scripts & `46/50` files; universal `20400/24000` B & `500`-line `SKILL.md` checks with cumulative `5800/6499`-char checks for the reviewer `SKILL.md`; `38250/45000` B specs; warning at `>= warn` and failing above `max`) and verified candidate-evidence provenance in `wiki-wave-recap.mjs` (`headroom_near_miss` without retroactively re-computing historical observations against unrelated current checkouts), preserving validated project overrides, external-store traversal, `13`-entry pitfall warning, and `< 85%` improvement target.
2. Introduce shared active-rule pitfall parsing/filtering in `wiki-pitfalls.mjs` (registered in `wiki-runtime.mjs` within `<= 60` package files) supporting optional structured `applies_to` tags (`platform`, `client`, `stage`; untagged rules stay universal; malformed tags fail closed or report clearly), and wire `wiki.mjs pitfalls --platform <os> --client <c> --stage <s> --json`, `wiki-context.mjs`, `wiki-wave.mjs`, and `wiki-wave-recap.mjs` to consume it deterministically with mandatory untrusted-prose fencing.

## Hard Invariants

- Whole-runbook auditing (`needs_pruning`, excess rules, missing tracking tags, shipped fixes, external-rule protection, legacy Markdown compatibility) runs independently of any active display filter—filtering MUST never conceal audit violations or alter pruning eligibility.
- All 7 retrospective questions, causal reasoning, and Q1 hosted CI timing evidence remain intact.
- Preserve script byte/line headroom (`wiki-wave-recap.mjs <= 900` lines, `wiki.mjs <= 50,000 B`, `wiki-help.mjs <= 50,000 B` with zero unnecessary byte growth) and `wiki-delivery-sync <= 60` files.

## Non-Goals

- Retroactively rescanning current checkouts during historical `wave-recap`, relaxing `wiki-check` / pruning invariants, or editing non-wiki skill packages.

## Done Looks Like

- Headroom alerts in `heartbeat` and `wave-recap` match `scripts/check-candidate.mjs` / `scripts/limits.json` boundaries (when no explicit project override applies), `wiki.mjs pitfalls` + `wiki-context.mjs` filter cleanly by platform/client/stage without suppressing whole-runbook audits, and all 3-OS tests pass.

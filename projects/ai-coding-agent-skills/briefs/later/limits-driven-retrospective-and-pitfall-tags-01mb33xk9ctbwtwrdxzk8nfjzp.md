---
title: "Change Brief — P1.9: Reuse authoritative scripts/limits.json in recap/heartbeat and add filterable pitfall tags"
type: brief
project: ai-coding-agent-skills
slug: limits-driven-retrospective-and-pitfall-tags
change_id: limits-driven-retrospective-and-pitfall-tags-01mb33xk9ctbwtwrdxzk8nfjzp
github_issue: null
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-heartbeat.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, openspec/specs/delivery-wiki/spec.md, tests/, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/
scope_specs: delivery-wiki
lane: later
status: brief
stage: brief
priority: 28
depends_on: supervisor-stage-context-compiler-01mb33xj0nya4gry5gmpxapdz0
prs: []
next_action: Confirm promotion and planning authority
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Limits-Driven Retrospective & Filterable Pitfall Tags (P1.9)

> Tri-model ROI synthesis: eliminates hardcoded headroom drift (49.5 KB vs 46 KB, 50 vs 60 files, 5800 reviewer-only SKILL.md cap) and filters irrelevant OS/harness pitfalls.

## Goal

1. Have `wiki-heartbeat.mjs` and `wave-recap` consume authoritative headroom limits / alerts from `check:candidate` (or `scripts/limits.json`, with portable fallback when absent) instead of hardcoded thresholds.
2. Add optional structured `applies_to` tags (`platform`, `client`, `stage`) to `runbooks/pitfalls.md` entries and expose `wiki.mjs pitfalls --platform <os> --client <c> --stage <s> --json` so irrelevant OS/harness workarounds stay out of session context.

## Hard Invariants

- The 7 retrospective questions and causal reasoning stay prose.
- Pitfalls budget (`<= 15` active rules) and `[fix: [[...]]]` / `[external]` tagging remain enforced.

## Done Looks Like

- Headroom alerts in `heartbeat` and `wave-recap` match `scripts/limits.json` 100%, and `wiki.mjs pitfalls` filters cleanly by platform/client/stage.

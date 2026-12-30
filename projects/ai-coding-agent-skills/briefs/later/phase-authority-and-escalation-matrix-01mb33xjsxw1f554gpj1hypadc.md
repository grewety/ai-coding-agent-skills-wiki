---
title: "Change Brief — P1.6: Structured phase authority and escalation decision matrix"
type: brief
project: ai-coding-agent-skills
slug: phase-authority-and-escalation-matrix
change_id: phase-authority-and-escalation-matrix-01mb33xjsxw1f554gpj1hypadc
github_issue: null
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/, skills/software-development/openspec-delivery/scripts/, openspec/specs/openspec-protected-finish/spec.md, tests/, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/
scope_specs: openspec-protected-finish
lane: later
status: brief
stage: brief
priority: 25
depends_on: effective-review-policy-resolver-01mb33xjajw7q9e08p75a7edr6
prs: []
next_action: Confirm promotion and planning authority
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Structured Phase Authority & Escalation Decision Matrix (P1.6)

> Tri-model ROI synthesis: consolidates 5 drifted copies of escalation and writer-ownership rules across AGENTS.md, dispatch contract, supervisor-dispatch.md, PROJECT.md, and delivery-policy.md.

## Goal

Encode a single advisory operation matrix `{ event/operation, actor, requires[], on_unknown: "hold" }` covering staging, committing, auto-approving frozen plans, rebasing, pushing, resolving threads, merging, archiving, and shipping, queried via `wiki.mjs gate --event <id> --change-id <id> --json` returning `allowed | hold | operator-required` with missing predicates.

## Hard Invariants

- Advisory output NEVER grants authority; authority comes only from tracked policy and direct operator replies.
- Unknown events always fail closed to `hold`.
- Material goal/scope drift judgment stays prose/human-reasoned.

## Done Looks Like

- One canonical code-validated matrix replaces 5 redundant prose copies.

---
title: "Change Brief — P2.10: Unified OpenSpec prerequisite manifest and evidence-derived closeout checklist"
type: brief
project: ai-coding-agent-skills
slug: openspec-prereq-manifest-and-closeout-checklist
change_id: openspec-prereq-manifest-and-closeout-checklist-01mb33xkef38xr4x4e7xy32xk0
github_issue: null
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs, skills/software-development/openspec-delivery/scripts/delivery-cli.mjs, skills/software-development/openspec-delivery/scripts/protected-finish.mjs, openspec/specs/delivery-wiki-readiness/spec.md, tests/, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/
scope_specs: delivery-wiki-readiness
lane: later
status: brief
stage: brief
priority: 29
depends_on: authoritative-verification-gate-inventory-01mb33xjmte67yrzvtdhdheskx, phase-authority-and-escalation-matrix-01mb33xjsxw1f554gpj1hypadc
prs: []
next_action: Confirm promotion and planning authority
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Unified OpenSpec Prerequisite Manifest & Closeout Checklist (P2.10)

> Tri-model ROI synthesis: unifies OpenSpec version/store admission rules and derives single/batched/fork closeout checklists directly from verified evidence.

## Goal

1. Define a product-owned prerequisite manifest distinguishing `minimum`, `tested`, `exactRequired`, storage mode, and allowed legacy-artifact exceptions, exposed via `wiki.mjs env-probe --project <name> --only openspec,storage --json`.
2. Add `delivery-cli.mjs closeout-status --input <request.json> --json` deriving the route-specific evidence checklist (single-change, batched, external-store, fork contribution, receipt, Pages parity, local sync) with required/optional/inapplicable/unknown status.

## Hard Invariants

- Read-only; never executes `openspec update --force` or remote writes.
- Missing or unverifiable evidence fails closed.

## Done Looks Like

- Startup readiness and closeout completion checks are driven by one deterministic evidence checklist instead of scattered prose guides.

---
title: "Change Brief — P1.5: Authoritative verification, SAST, and PR-check gate inventory"
type: brief
project: ai-coding-agent-skills
slug: authoritative-verification-gate-inventory
change_id: authoritative-verification-gate-inventory-01mb33xjmte67yrzvtdhdheskx
github_issue: null
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/, skills/delivery-operations/release-train-supervisor/scripts/driver-prompt.mjs, skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs, openspec/specs/delivery-wiki/spec.md, tests/, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/
scope_specs: delivery-wiki
lane: later
status: brief
stage: brief
priority: 24
depends_on: supervisor-stage-context-compiler-01mb33xj0nya4gry5gmpxapdz0
prs: []
next_action: Confirm promotion and planning authority
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Authoritative Verification, SAST & PR-Check Gate Inventory (P1.5)

> Tri-model ROI synthesis: eliminates drifted gate commands, missing `check:candidate`, stale `mods/t3-inbox/` paths, and unread `optional_checks` frontmatter.

## Goal

Support a checked-in product-owned verification gate inventory (`scripts/verification-gates.json` or `gates.json`) feeding `formatVerificationManifest` and required/optional PR check definitions, queried on demand via `wiki.mjs gates --project <name> --stage <candidate|finish|archive> --json`.

## Hard Invariants

- Live GitHub branch protection / rulesets remain mandatory; declared optional checks can never demote a live required check.
- Read-only; no shell execution during query.

## Done Looks Like

- Supervisors and Drivers query exact per-project verification commands and PR check acceptance rules instead of parsing prose paragraphs.

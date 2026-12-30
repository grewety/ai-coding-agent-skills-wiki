---
title: "Change Brief — P1.7: Stage-scoped runbook loader and Driver/reviewer request schema queries"
type: brief
project: ai-coding-agent-skills
slug: stage-runbook-and-driver-request-schemas
change_id: stage-runbook-and-driver-request-schemas-01mb33xjyzmfpmc6rmd3rdm90s
github_issue: null
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/, skills/software-development/openspec-delivery/scripts/delivery-cli.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-candidate.mjs, openspec/specs/delivery-wiki/spec.md, tests/, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/
scope_specs: delivery-wiki
lane: later
status: brief
stage: brief
priority: 26
depends_on: supervisor-stage-context-compiler-01mb33xj0nya4gry5gmpxapdz0, handover-and-decision-schemas-from-code-01mb33xj5k4twy556bbp6fc0w4, effective-review-policy-resolver-01mb33xjajw7q9e08p75a7edr6, portable-harness-capability-registry-01mb33xjfqbydp9nz6gcb0f9y7
prs: []
next_action: Confirm promotion and planning authority
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Stage-Scoped Runbook Loader & Driver/Reviewer Request Schemas (P1.7)

> Tri-model ROI synthesis: cuts 37 KB `supervisor-dispatch.md` and 42-69 KB Driver/reviewer `references/*.md` walls to compact on-demand slices.

## Goal

1. Support stage/agent/OS-tagged runbook sections served via `wiki.mjs runbook --stage <stage> --agent <agent> [--os <os>] --json` (with `wiki-check` validating tags and reporting omitted sections).
2. Add read-only schema/template queries to `delivery-cli.mjs <cmd> --schema|--template` and `review-candidate.mjs describe --purpose <p> --protocol <proto> --json` / `explain --reason <code> --json` generated directly from existing validators.

## Hard Invariants

- Trust boundaries, security judgment, and review rubrics stay prose.
- Read-only; zero execution side effects.

## Done Looks Like

- Supervisors load only the current stage's runbook slice and Drivers/reviewers query exact JSON request schemas instead of reading 50+ KB prose references.

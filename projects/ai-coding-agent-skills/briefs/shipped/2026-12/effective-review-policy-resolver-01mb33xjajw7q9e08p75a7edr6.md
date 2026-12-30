---
title: "Change Brief — P0.3: Effective review budget and phase-grant policy resolver"
type: brief
project: ai-coding-agent-skills
slug: effective-review-policy-resolver
change_id: effective-review-policy-resolver-01mb33xjajw7q9e08p75a7edr6
github_issue: "1236"
scope_paths: skills/software-development/openspec-delivery/scripts/, skills/software-development/openspec-delivery/SKILL.md, skills/software-development/openspec-delivery/references/delivery-policy.md, skills/software-development/AGENTS.md, openspec/specs/openspec-planning-and-freeze/spec.md, tests/openspec-policy-context.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, plugin.json, .codex-plugin/plugin.json, .cursor-plugin/plugin.json, .cursor-plugin/marketplace.json, .agents/plugins/marketplace.json, docs/environment-preparation.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, docs/openspec-operator-runbook.md
scope_specs: openspec-planning-and-freeze
lane: shipped
status: shipped
stage: pr-open
priority: 22
depends_on: none
prs: "1238, 1240"
next_action: "Watch rebased PR #1238 CI and Aikido checks"
worktree_head: 8a656d25cfcace4371cffc37b8bf0c961e5cf06e
updated: 2026-12-30
shipped_date: 2026-12-30
shipped_commit: ff2027b2a5f2164ab52e4c947c601c81fbd1fe95
review_gates_required: none
receipt_sha256: none
summary: "Effective review budget and phase-grant policy resolver (#1236)"
---

# Change Brief: Effective Review Budget & Phase-Grant Policy Resolver (P0.3)

> Tri-model ROI synthesis: eliminates conflicting USD vs token accounting, 120m vs 180m duration, 2 vs 4 rounds, and 10 vs 20 packet prose drift.

## Goal

Expose a read-only `delivery-cli.mjs policy-context --change <id> --phase <planning|execution|finish> --json` projection that resolves the effective accounting mode (tokens vs legacy USD), max reviews, max rounds, max packets, token/USD ceilings, duration ceiling, remaining allowances, and policy provenance directly from the **integrated parent commit's** `openspec-low-touch` marker and host config.

## Hard Invariants

- Policy MUST always be read from the verified integrated parent commit (never from an unmerged branch).
- Read-only; never grants authority or weakens caps.
- Preserve legacy USD accounting compatibility for historical parent revisions.

## Done Looks Like

- Supervisors and Drivers query `policy-context --json` for exact phase-brief limits with provenance; stale USD/token tables can be retired from wiki prose.

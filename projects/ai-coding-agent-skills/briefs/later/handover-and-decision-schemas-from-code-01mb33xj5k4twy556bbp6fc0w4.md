---
title: "Change Brief — P0.2: Export handover and supervisor-decision schemas and templates from code"
type: brief
project: ai-coding-agent-skills
slug: handover-and-decision-schemas-from-code
change_id: handover-and-decision-schemas-from-code-01mb33xj5k4twy556bbp6fc0w4
github_issue: null
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/handover-write.mjs, skills/delivery-operations/release-train-supervisor/references/handover.md, skills/delivery-operations/release-train-supervisor/SKILL.md, openspec/specs/release-train-supervision/spec.md, tests/, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/
scope_specs: release-train-supervision
lane: later
status: brief
stage: brief
priority: 21
depends_on: wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f
prs: []
next_action: Confirm promotion and planning authority
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Handover & Decision Schemas from Executable Code (P0.2)

> Tri-model ROI synthesis: eliminates prose-vs-code drift (e.g., `done` vs `completed`, missing `planCommit`/`planDigest`, `$RECORDS_ROOT/<id>` vs `changes/<id>`).

## Goal

Make `handover-write.mjs` the single executable owner of Driver handover and Supervisor decision contracts:
1. Export schema descriptors and add read-only `--schema`, `--template driver|decision`, and `describe --kind <driver|decision> --json` subcommands returning required fields, enums, freshness bounds, and permissible transitions.
2. Replace duplicated prose JSON contracts in `references/handover.md` (and downstream wiki runbooks) with concise command invocations and fixture-validated examples.

## Hard Invariants

- Handovers remain strictly untrusted advisory observations and never grant authority.
- Existing handover/decision validation semantics stay fail-closed.

## Done Looks Like

- `handover-write.mjs describe` / `--schema` / `--template` emit exact validator-backed contracts verified by tests.

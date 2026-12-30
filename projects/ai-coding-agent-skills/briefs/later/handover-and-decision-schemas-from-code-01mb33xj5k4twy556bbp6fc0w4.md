---
title: "Change Brief — P0.2: Export handover and supervisor-decision schemas and templates from code"
type: brief
project: ai-coding-agent-skills
slug: handover-and-decision-schemas-from-code
change_id: handover-and-decision-schemas-from-code-01mb33xj5k4twy556bbp6fc0w4
github_issue: null
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/handover-write.mjs, skills/delivery-operations/release-train-supervisor/references/handover.md, skills/delivery-operations/release-train-supervisor/SKILL.md, openspec/specs/release-train-handover-contracts/spec.md, tests/delivery-operations-supervisor-runner-recovery.test.mjs, skills/delivery-operations/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/delivery-operations.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: release-train-handover-contracts
lane: later
status: brief
stage: brief
priority: 12
depends_on: wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f
prs: []
next_action: "Dual-model verify rewritten brief and promote to Wave 58"
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Handover & Decision Schemas from Executable Code (P0.2)

> Eliminates prose-vs-code drift (`done` vs `completed`, missing `planCommit`/`planDigest`, records-dir path drift) by exporting validator-backed schema descriptors and templates directly from `handover-write.mjs` under a dedicated `release-train-handover-contracts` capability.

## Goal

Make `skills/delivery-operations/release-train-supervisor/scripts/handover-write.mjs` the single executable owner of Driver handover and Supervisor decision contracts:
1. Generate and export schema descriptors directly from the shared validator definitions inside `handover-write.mjs` (adding zero new packaged files, keeping `release-train-supervisor` at `<= 50` files), adding read-only `--schema`, `--template driver|decision`, and `describe --kind <driver|decision> --json` queries that return exact required fields, enums, freshness bounds, and existing transition validation rules.
2. Replace duplicated prose JSON contracts in `skills/delivery-operations/release-train-supervisor/references/handover.md` with concise command invocations and validator-backed examples (rebased on P3's updated private per-change records directory guidance).
3. Define the capability in explicit new `openspec/specs/release-train-handover-contracts/spec.md` (avoiding further byte growth in `release-train-supervision/spec.md`).

## Scope

- Update `handover-write.mjs`, `references/handover.md`, `release-train-supervisor/SKILL.md` (minimal pointer), `openspec/specs/release-train-handover-contracts/spec.md` (new spec), and `tests/delivery-operations-supervisor-runner-recovery.test.mjs`, plus pre-approved mechanical companions.
- Downstream wiki runbook edits (`runbooks/supervisor-dispatch.md`) belong to separate wiki adoption work after shipment.

## Hard Invariants

- Handovers remain strictly untrusted advisory observations and never grant authority.
- Existing handover/decision validation semantics stay fail-closed; describe only effective freshness bounds and transitions actually enforced by the validator (do not invent unimplemented transitions).
- `--schema`, `--template`, and `describe` queries MUST work completely offline without a records root, filesystem writes, credential reads, or external commands.
- Zero new files under `skills/delivery-operations/release-train-supervisor/` (`<= 50` file cap preserved).

## Non-Goals

- Changing runtime handover custody rules, altering `release-train-supervision/spec.md`, or editing downstream wiki runbooks.

## Done Looks Like

- `handover-write.mjs describe` / `--schema` / `--template` emit exact validator-backed contracts, round-trip tests prove `--template` output passes the validator unchanged and negative mutations of required fields, enums, digest/HEAD bindings, timestamps, and stage identity fail closed, and all gates + `check:candidate` pass.

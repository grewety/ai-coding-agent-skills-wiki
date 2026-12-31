---
title: "Change Brief — P0.2: Export handover and supervisor-decision schemas and templates from code"
type: brief
project: ai-coding-agent-skills
slug: handover-and-decision-schemas-from-code
change_id: handover-and-decision-schemas-from-code-01mb33xj5k4twy556bbp6fc0w4
github_issue: "1263"
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/handover-write.mjs, skills/delivery-operations/release-train-supervisor/references/handover.md, skills/delivery-operations/release-train-supervisor/SKILL.md, openspec/specs/release-train-handover-contracts/spec.md, tests/delivery-operations-supervisor-runner-recovery.test.mjs, skills/delivery-operations/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-installation.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: release-train-handover-contracts
lane: shipped
status: shipped
stage: review
priority: 12
depends_on: wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f
brief_review_status: approved
brief_review_by: "codex/gpt-6.3-astra + agy/claude-opus-5-5-high"
brief_review_at: 2026-12-30
brief_review_sha256: c88c0f856c2563f43b8654c55b462b5e0290e98c91aeb0017d3ce6be03b394e5
prs: "1264, 1269"
next_action: "Watch PR #1264 CI checks on rebased bac5f19b (Stage 2 rebase review agy gemini-4-neon-high APPROVE 0 findings)"
worktree_head: bac5f19baaf618cebb317ae37429cd79b2c6de38
updated: 2026-12-31
shipped_date: 2026-12-31
shipped_commit: bf459eaa3262cf7e4591d8a934325dc0b073d961
review_gates_required: none
receipt_sha256: none
summary: Exported validator-backed handover and decision schemas and non-authorizing templates offline from handover-write.mjs
---

# Change Brief: Handover & Decision Schemas from Executable Code (P0.2)

> Eliminates prose-vs-code drift (`done` vs `completed`, missing `planCommit`/`planDigest`, records-dir path drift) by exporting validator-backed schema descriptors and non-authorizing skeleton templates directly from `handover-write.mjs` under a dedicated `release-train-handover-contracts` capability (shared release companions follow `PROJECT.md` `parallel_companions`).

## Goal

Make `skills/delivery-operations/release-train-supervisor/scripts/handover-write.mjs` the single executable owner of Driver handover and Supervisor decision contracts:
1. Generate and export schema descriptors directly from the shared validator definitions inside `handover-write.mjs` (adding zero new packaged files, keeping `release-train-supervisor` at `<= 50` files), adding read-only `--schema`, `--template driver|decision`, and `describe --kind <driver|decision> --json` queries that return exact required fields, enums, freshness bounds, and existing transition validation rules.
2. Emit `--template` as an offline, **non-authorizing skeleton** with explicit synthetic placeholders (never reading Git or wall clocks or relaxing validation); require query flags (`--schema`, `--template`, `describe`) to reject combinations with mutating/publishing/reporting flags.
3. Replace duplicated prose JSON contracts in `skills/delivery-operations/release-train-supervisor/references/handover.md` with concise command invocations and validator-backed examples (rebased on P3's merged validator and private per-change records directory guidance).
4. Define the capability in explicit new `openspec/specs/release-train-handover-contracts/spec.md` (avoiding further byte growth in `release-train-supervision/spec.md`).

## Scope

- Update `handover-write.mjs`, `references/handover.md`, `release-train-supervisor/SKILL.md`, `openspec/specs/release-train-handover-contracts/spec.md` (new spec), and `tests/delivery-operations-supervisor-runner-recovery.test.mjs`, plus pre-approved mechanical companions matching root `AGENTS.md` (shared companions follow `PROJECT.md` `parallel_companions`).
- Hold promotion until P3 (`wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f`) ships and verify against the integrated parent.
- Downstream wiki runbook edits (`runbooks/supervisor-dispatch.md`) belong to separate wiki adoption work after shipment.

## Hard Invariants

- Handovers remain strictly untrusted advisory observations and never grant authority; `--template` skeletons never authorize actions.
- Existing handover/decision validation semantics stay fail-closed; describe only effective freshness bounds and transitions actually enforced by the validator (do not invent unimplemented transitions).
- `--schema`, `--template`, and `describe` queries MUST work completely offline without a records root, Git calls, filesystem writes, credential reads, or external commands, and MUST reject mutating/publishing flag combinations.
- Zero new files under `skills/delivery-operations/release-train-supervisor/` (`<= 50` file cap preserved).

## Non-Goals

- Changing runtime handover custody rules, relaxing freshness/HEAD/digest checks, altering `release-train-supervision/spec.md`, or editing downstream wiki runbooks.

## Done Looks Like

- `handover-write.mjs describe` / `--schema` / `--template` emit exact validator-backed contracts and offline skeletons; unit tests prove (a) synthetic skeletons pass structural validation unchanged, (b) contextual acceptance passes when filled deterministically with injected synthetic `planCommit`/`planDigest`/`head` and a fixed clock, (c) negative mutations (stale, future, mismatched identities, invalid enums, missing conditionally required fields) and mixed query+write flags fail closed, and (d) all gates + `check:candidate` pass.

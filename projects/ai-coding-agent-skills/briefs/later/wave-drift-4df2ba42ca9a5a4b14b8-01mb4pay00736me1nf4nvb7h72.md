---
title: Spec drift — release-train-supervision/superseded-wave-halt-still-blocks
type: brief
project: ai-coding-agent-skills
slug: wave-drift-4df2ba42ca9a5a4b14b8
change_id: wave-drift-4df2ba42ca9a5a4b14b8-01mb4pay00736me1nf4nvb7h72
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-31
scope_specs: release-train-supervision
drift_key: release-train-supervision/superseded-wave-halt-still-blocks
---

# Spec drift — release-train-supervision/superseded-wave-halt-still-blocks

Verify contradiction in release-train-supervision (superseded-wave-halt-still-blocks). Evidence: openspec/specs/release-train-supervision/spec.md:226, skills/delivery-operations/release-train-supervisor/scripts/decision-gate-bridge.mjs:385, skills/delivery-operations/release-train-supervisor/scripts/decision-gate-bridge.mjs:389, skills/delivery-operations/release-train-supervisor/scripts/decision-gate-bridge.mjs:393

> The decision bridge applies the latest project-wide wave resolution and also reapplies the latest wave resolution for the requested change. An older wave halt can therefore block that change after a newer wave proceed for another change, even with no applicable slot halt.

Wave wave-63 recorded 1 event(s).
Verification record: waves/wave-63/verification.json (SHA-256 568afaf4be5741e9f7bb5c48bd0e61ad9b732c82975152c8e00f129796caba5d)
Drift findings: waves/wave-63/drift-results.json (SHA-256 4958ce4d297a0b09a2784e38bd2f261a077bf74de96ddc2c14ed6682516dbc97)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

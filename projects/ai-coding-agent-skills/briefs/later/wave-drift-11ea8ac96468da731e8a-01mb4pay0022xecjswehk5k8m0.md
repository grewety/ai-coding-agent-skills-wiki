---
title: Spec drift — delivery-wiki-fleet-status/fleet-ignores-wrong-type-inbox-notes
type: brief
project: ai-coding-agent-skills
slug: wave-drift-11ea8ac96468da731e8a
change_id: wave-drift-11ea8ac96468da731e8a-01mb4pay0022xecjswehk5k8m0
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-31
scope_specs: delivery-wiki-fleet-status
drift_key: delivery-wiki-fleet-status/fleet-ignores-wrong-type-inbox-notes
---

# Spec drift — delivery-wiki-fleet-status/fleet-ignores-wrong-type-inbox-notes

Verify contradiction in delivery-wiki-fleet-status (fleet-ignores-wrong-type-inbox-notes). Evidence: openspec/specs/delivery-wiki-fleet-status/spec.md:38, openspec/specs/delivery-wiki-fleet-status/spec.md:55, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs:669, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs:767

> Fleet status silently skips a directory with a note filename such as `inbox/note.md` and can report zero pending notes. The spec requires a null count and a diagnostic when a records entry has the wrong type.

Wave wave-63 recorded 1 event(s).
Verification record: waves/wave-63/verification.json (SHA-256 568afaf4be5741e9f7bb5c48bd0e61ad9b732c82975152c8e00f129796caba5d)
Drift findings: waves/wave-63/drift-results.json (SHA-256 4958ce4d297a0b09a2784e38bd2f261a077bf74de96ddc2c14ed6682516dbc97)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

---
title: Spec drift — delivery-wiki-fleet-status/fleet-rejects-current-tick-grants
type: brief
project: ai-coding-agent-skills
slug: wave-drift-426cf619c423c777c0f4
change_id: wave-drift-426cf619c423c777c0f4-01mb4pay00e0g0xttjb8gb8bzv
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-31
scope_specs: delivery-wiki-fleet-status
drift_key: delivery-wiki-fleet-status/fleet-rejects-current-tick-grants
---

# Spec drift — delivery-wiki-fleet-status/fleet-rejects-current-tick-grants

Verify contradiction in delivery-wiki-fleet-status (fleet-rejects-current-tick-grants). Evidence: openspec/specs/delivery-wiki-fleet-status/spec.md:77, openspec/specs/delivery-wiki-fleet-status/spec.md:108, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs:96, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs:353, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-fleet-status.mjs:387, skills/delivery-operations/release-train-supervisor/scripts/wave-train-lifecycle.mjs:72, skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner.mjs:154

> Fleet status and session rotation reject valid live tick grants as having unknown controls. Their grant parser omits the host and pipeline pins and the closeout key used by the current tick runner, so neither path reaches claim or bound derivation for those grants.

Wave wave-63 recorded 1 event(s).
Verification record: waves/wave-63/verification.json (SHA-256 568afaf4be5741e9f7bb5c48bd0e61ad9b732c82975152c8e00f129796caba5d)
Drift findings: waves/wave-63/drift-results.json (SHA-256 4958ce4d297a0b09a2784e38bd2f261a077bf74de96ddc2c14ed6682516dbc97)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

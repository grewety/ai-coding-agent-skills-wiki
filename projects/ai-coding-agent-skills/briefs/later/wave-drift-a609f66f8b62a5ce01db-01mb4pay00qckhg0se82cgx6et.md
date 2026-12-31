---
title: Spec drift — delivery-wiki/headroom-accepts-unverified-measurements
type: brief
project: ai-coding-agent-skills
slug: wave-drift-a609f66f8b62a5ce01db
change_id: wave-drift-a609f66f8b62a5ce01db-01mb4pay00qckhg0se82cgx6et
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-31
scope_specs: delivery-wiki
drift_key: delivery-wiki/headroom-accepts-unverified-measurements
---

# Spec drift — delivery-wiki/headroom-accepts-unverified-measurements

Verify contradiction in delivery-wiki (headroom-accepts-unverified-measurements). Evidence: openspec/specs/delivery-wiki/spec.md:603, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-heartbeat.mjs:299, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-heartbeat.mjs:328, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs:415

> Candidate replay accepts a spec byte count when the pinned gate report contains no measurement for that path. A project warning override can then turn the unverified count into a near-miss candidate and provisional hint. The spec requires verified candidate measurements for both.

Wave wave-63 recorded 1 event(s).
Verification record: waves/wave-63/verification.json (SHA-256 568afaf4be5741e9f7bb5c48bd0e61ad9b732c82975152c8e00f129796caba5d)
Drift findings: waves/wave-63/drift-results.json (SHA-256 4958ce4d297a0b09a2784e38bd2f261a077bf74de96ddc2c14ed6682516dbc97)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

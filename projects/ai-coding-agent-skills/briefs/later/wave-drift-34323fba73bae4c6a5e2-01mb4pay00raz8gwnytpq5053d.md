---
title: Spec drift — herdr-supervision/stall-recovery-allows-zero-remaining-waves
type: brief
project: ai-coding-agent-skills
slug: wave-drift-34323fba73bae4c6a5e2
change_id: wave-drift-34323fba73bae4c6a5e2-01mb4pay00raz8gwnytpq5053d
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-31
scope_specs: herdr-supervision
drift_key: herdr-supervision/stall-recovery-allows-zero-remaining-waves
---

# Spec drift — herdr-supervision/stall-recovery-allows-zero-remaining-waves

Verify contradiction in herdr-supervision (stall-recovery-allows-zero-remaining-waves). Evidence: openspec/specs/herdr-supervision/spec.md:153, skills/delivery-operations/release-train-supervisor/scripts/wave-train-watchdog.mjs:101, skills/delivery-operations/release-train-supervisor/scripts/runner-integration.mjs:542, skills/delivery-operations/release-train-supervisor/scripts/runner-integration.mjs:548, skills/delivery-operations/release-train-supervisor/scripts/wave-train-watchdog.mjs:386, skills/delivery-operations/release-train-supervisor/scripts/wave-train-watchdog.mjs:396

> The watchdog can reserve and launch stall recovery during the final open wave, after that claim has consumed the last granted wave. It checks an exhaustion flag that the runner sets only after the final wave closes. The spec requires positive remaining waves before recovery.

Wave wave-63 recorded 1 event(s).
Verification record: waves/wave-63/verification.json (SHA-256 568afaf4be5741e9f7bb5c48bd0e61ad9b732c82975152c8e00f129796caba5d)
Drift findings: waves/wave-63/drift-results.json (SHA-256 4958ce4d297a0b09a2784e38bd2f261a077bf74de96ddc2c14ed6682516dbc97)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

---
title: Spec drift — release-train-pipeline/tick-clamped-rung-timeout-not-enforced
type: brief
project: ai-coding-agent-skills
slug: wave-drift-e67452ef2eb2fd7d2b61
change_id: wave-drift-e67452ef2eb2fd7d2b61-01mb23y700p2daenkv62ce3bes
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-30
scope_specs: release-train-pipeline
drift_key: release-train-pipeline/tick-clamped-rung-timeout-not-enforced
---

# Spec drift — release-train-pipeline/tick-clamped-rung-timeout-not-enforced

Verify contradiction in release-train-pipeline (tick-clamped-rung-timeout-not-enforced). Evidence: openspec/specs/release-train-pipeline/spec.md:118, openspec/specs/release-train-pipeline/spec.md:127, openspec/specs/release-train-pipeline/spec.md:160, skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner.mjs:346, skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner.mjs:350, skills/delivery-operations/release-train-supervisor/scripts/effort-profiles.mjs:39

> Spec requires clamped stepEffort/triageProfile selections to enforce the usable rung timeout ceiling, but wave-train-runner.mjs selection() computes Math.min(timeout, rules.timeout, step.timeout) without including profile.timeoutMs, and recovery launches use stepEffort instead of triageProfile.

Wave wave-57 recorded 1 event(s).
Verification record: waves/wave-57/verification.json (SHA-256 7411dc4f7a5263ce52ec8c3d5b15c6ecdea3163f3f0a470f37bbc1e9e31b6fd7)
Drift findings: waves/wave-57/drift-results.json (SHA-256 711647eab0c653b4525e6efee513f0a065745b3973cfce19763dcad2c8f9cb63)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

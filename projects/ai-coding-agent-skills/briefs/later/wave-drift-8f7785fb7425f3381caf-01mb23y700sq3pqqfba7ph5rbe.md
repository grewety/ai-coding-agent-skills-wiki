---
title: Spec drift — release-train-pipeline/tick-never-runs-required-second-opinion
type: brief
project: ai-coding-agent-skills
slug: wave-drift-8f7785fb7425f3381caf
change_id: wave-drift-8f7785fb7425f3381caf-01mb23y700sq3pqqfba7ph5rbe
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-30
scope_specs: release-train-pipeline
drift_key: release-train-pipeline/tick-never-runs-required-second-opinion
---

# Spec drift — release-train-pipeline/tick-never-runs-required-second-opinion

Verify contradiction in release-train-pipeline (tick-never-runs-required-second-opinion). Evidence: openspec/specs/release-train-pipeline/spec.md:127, openspec/specs/release-train-pipeline/spec.md:137, openspec/specs/release-train-pipeline/spec.md:169, skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner.mjs:347, skills/delivery-operations/release-train-supervisor/scripts/effort-profiles.mjs:38, skills/delivery-operations/release-train-supervisor/scripts/runner-tick.mjs:784, skills/delivery-operations/release-train-supervisor/scripts/runner-tick.mjs:786

> Spec requires a policy-permitted secondOpinion to run rather than always holding, but wave-train-runner.mjs selection() unconditionally throws Independent second opinion required whenever stepEffort reports secondOpinion, forcing a policy slot hold on every tick.

Wave wave-57 recorded 1 event(s).
Verification record: waves/wave-57/verification.json (SHA-256 7411dc4f7a5263ce52ec8c3d5b15c6ecdea3163f3f0a470f37bbc1e9e31b6fd7)
Drift findings: waves/wave-57/drift-results.json (SHA-256 711647eab0c653b4525e6efee513f0a065745b3973cfce19763dcad2c8f9cb63)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

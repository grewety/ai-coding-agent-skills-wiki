---
title: Spec drift — release-train-pipeline/tick-lifecycle-children-root-propagation-unimplemented
type: brief
project: ai-coding-agent-skills
slug: wave-drift-bf1a3f1697cefdd2d705
change_id: wave-drift-bf1a3f1697cefdd2d705-01mb23y700fyhhm3y2gnf5hph8
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-30
scope_specs: release-train-pipeline
drift_key: release-train-pipeline/tick-lifecycle-children-root-propagation-unimplemented
---

# Spec drift — release-train-pipeline/tick-lifecycle-children-root-propagation-unimplemented

Verify contradiction in release-train-pipeline (tick-lifecycle-children-root-propagation-unimplemented). Evidence: openspec/specs/release-train-pipeline/spec.md:337, openspec/specs/release-train-pipeline/spec.md:339, openspec/specs/release-train-pipeline/spec.md:343, openspec/specs/release-train-pipeline/spec.md:349, skills/delivery-operations/release-train-supervisor/scripts/runner-tick.mjs:649, skills/delivery-operations/release-train-supervisor/scripts/runner-tick.mjs:669, skills/delivery-operations/release-train-supervisor/scripts/runner-tick.mjs:853, skills/delivery-operations/release-train-supervisor/scripts/runner-integration.mjs:10, skills/delivery-operations/release-train-supervisor/scripts/runner-integration.mjs:181, skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner.mjs:147, skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs:766

> Spec requires tick to pass --global-config-root and OPENSPEC_DELIVERY_GLOBAL_CONFIG_ROOT to wave-train.mjs claim-wave/close-wave children, but tick now runs claim (admit) and closeout (closeWave) in-process after P3 retired legacy lifecycle spawns; no tick path executes those scenarios.

Wave wave-57 recorded 1 event(s).
Verification record: waves/wave-57/verification.json (SHA-256 7411dc4f7a5263ce52ec8c3d5b15c6ecdea3163f3f0a470f37bbc1e9e31b6fd7)
Drift findings: waves/wave-57/drift-results.json (SHA-256 711647eab0c653b4525e6efee513f0a065745b3973cfce19763dcad2c8f9cb63)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

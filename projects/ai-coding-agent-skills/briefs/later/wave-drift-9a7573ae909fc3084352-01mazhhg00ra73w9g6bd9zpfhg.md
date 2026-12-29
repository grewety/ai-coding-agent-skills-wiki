---
title: Spec drift — release-train-pipeline/conditional-config-root-propagation
type: brief
project: ai-coding-agent-skills
slug: wave-drift-9a7573ae909fc3084352
change_id: wave-drift-9a7573ae909fc3084352-01mazhhg00ra73w9g6bd9zpfhg
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-29
scope_specs: release-train-pipeline
drift_key: release-train-pipeline/conditional-config-root-propagation
---

# Spec drift — release-train-pipeline/conditional-config-root-propagation

Verify contradiction in release-train-pipeline (conditional-config-root-propagation). Evidence: openspec/specs/release-train-pipeline/spec.md:320, openspec/specs/release-train-pipeline/spec.md:329, skills/delivery-operations/release-train-supervisor/scripts/wave-train-watchdog.mjs:431, skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner.mjs:93, skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner.mjs:94, skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner.mjs:95

> The spec unconditionally requires the watchdog to pass `--global-config-root` in runner resume argv, and requires runner `lifecycle()` to append the option and set the matching child environment variable. The code does this only when the configuration is `strict`, meaning global files or required policy are active or a root was explicitly overridden. Standalone waves on an unused platform default omit the option, and the spec does not state this exception.

Wave wave-53 recorded 1 event(s).
Verification record: waves/wave-53/verification.json (SHA-256 fd31826aa7cbda0d39bc3e117bde7690ba1665cc2e5b5ff11aeb75210f063997)
Drift findings: waves/wave-53/drift-results.json (SHA-256 c4ef4079f8adc765f9827f1a71b0f3204ba638a8062eabf2a2926fd33495d6c8)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

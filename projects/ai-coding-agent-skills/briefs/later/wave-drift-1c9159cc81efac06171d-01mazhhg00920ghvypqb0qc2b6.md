---
title: Spec drift — openspec-integration/package-inventory-omits-intent-driven-testing
type: brief
project: ai-coding-agent-skills
slug: wave-drift-1c9159cc81efac06171d
change_id: wave-drift-1c9159cc81efac06171d-01mazhhg00920ghvypqb0qc2b6
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-29
scope_specs: openspec-integration
drift_key: openspec-integration/package-inventory-omits-intent-driven-testing
---

# Spec drift — openspec-integration/package-inventory-omits-intent-driven-testing

Verify code-ahead in openspec-integration (package-inventory-omits-intent-driven-testing). Evidence: openspec/specs/openspec-integration/spec.md:53, openspec/specs/openspec-integration/spec.md:56, openspec/specs/openspec-integration/spec.md:169, .claude-plugin/marketplace.json:43, scripts/build-distribution.mjs:25, CONTRIBUTING.md:49, openspec/specs/executable-specs-and-tdd/spec.md:39

> The `Isolated package choice` requirement and its `Complete package inventory` scenario list three bundles containing seven skills. They omit the shipped fourth bundle, `intent-driven-testing`, with `openspec-spec-as-source` and `test-driven-development`. Wave 53 updated the security requirement in the same spec to nine packages but left this inventory unchanged. The bundle is specified separately in executable-specs-and-tdd, so the gap is confined to this capability's inventory.

Wave wave-53 recorded 1 event(s).
Verification record: waves/wave-53/verification.json (SHA-256 fd31826aa7cbda0d39bc3e117bde7690ba1665cc2e5b5ff11aeb75210f063997)
Drift findings: waves/wave-53/drift-results.json (SHA-256 c4ef4079f8adc765f9827f1a71b0f3204ba638a8062eabf2a2926fd33495d6c8)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

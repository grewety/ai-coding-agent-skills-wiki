---
title: Spec drift — delivery-preflight-automation/packaged-skill-script-sink-scope
type: brief
project: ai-coding-agent-skills
slug: wave-drift-71b3a2125507a84cac17
change_id: wave-drift-71b3a2125507a84cac17-01mazhhg00wvzync29txj1vd6t
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-29
scope_specs: delivery-preflight-automation
drift_key: delivery-preflight-automation/packaged-skill-script-sink-scope
---

# Spec drift — delivery-preflight-automation/packaged-skill-script-sink-scope

Verify code-ahead in delivery-preflight-automation (packaged-skill-script-sink-scope). Evidence: openspec/specs/delivery-preflight-automation/spec.md:126, openspec/specs/delivery-preflight-automation/spec.md:131, scripts/check-candidate-sinks.mjs:9, scripts/check-candidate-sinks.mjs:18, scripts/check-candidate-sinks.mjs:228, scripts/check-candidate-sinks.mjs:239, scripts/check-candidate-sinks.mjs:255, scripts/check-candidate-sinks.mjs:281, scripts/check-candidate-sinks.mjs:287

> The spec limits the filesystem sink gate to added or modified top-level repository scripts. The gate also inspects changed `skills/**/scripts/**/*.mjs` files, with different rules. Added dynamic `open`, `openSync` and `writeFile` calls fail the candidate, while other packaged sinks and packaged-script inspection errors only warn. The requirement describes neither the packaged scope nor the split between failures and warnings.

Wave wave-53 recorded 1 event(s).
Verification record: waves/wave-53/verification.json (SHA-256 fd31826aa7cbda0d39bc3e117bde7690ba1665cc2e5b5ff11aeb75210f063997)
Drift findings: waves/wave-53/drift-results.json (SHA-256 c4ef4079f8adc765f9827f1a71b0f3204ba638a8062eabf2a2926fd33495d6c8)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

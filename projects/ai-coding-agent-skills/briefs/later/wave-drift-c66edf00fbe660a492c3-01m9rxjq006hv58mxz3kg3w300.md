---
title: Spec drift — external-contribution-intake/wiki-check-reverify-decision-proof
type: brief
project: ai-coding-agent-skills
slug: wave-drift-c66edf00fbe660a492c3
change_id: wave-drift-c66edf00fbe660a492c3-01m9rxjq006hv58mxz3kg3w300
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-14
drift_key: external-contribution-intake/wiki-check-reverify-decision-proof
scope_specs: external-contribution-intake
---

# Spec drift — external-contribution-intake/wiki-check-reverify-decision-proof

Verify spec-ahead in external-contribution-intake (wiki-check-reverify-decision-proof). Evidence: openspec/specs/external-contribution-intake/spec.md:306, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs:542

> wiki-check inspectLocalIntake only performs structural shape checks on retained decision records instead of calling admissionTuple/readAdmission/verifyDecision to reverify proofs (including offline ed25519 signatures) against current policy and latest revision.

Wave wave-2026-12-14-w141 recorded 1 event(s).
Verification record: waves/wave-2026-12-14-w141-verification.json (SHA-256 152415e238f440f8d758a55eda54f89c2ea10089b0ac86127402451bbe939c45)
Drift findings: waves/wave-2026-12-14-w141-drift-findings.json (SHA-256 2f4cd3b78c3bff04002f1b9e1d5c37a01e0d8707e36014f11f5d9c6c25c6ac76)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

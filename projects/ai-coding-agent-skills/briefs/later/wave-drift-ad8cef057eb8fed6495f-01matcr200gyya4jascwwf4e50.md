---
title: Spec drift — delivery-wiki/brief-new-intake-lanes-narrower-than-spec
type: brief
project: ai-coding-agent-skills
slug: wave-drift-ad8cef057eb8fed6495f
change_id: wave-drift-ad8cef057eb8fed6495f-01matcr200gyya4jascwwf4e50
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-27
scope_specs: delivery-wiki
drift_key: delivery-wiki/brief-new-intake-lanes-narrower-than-spec
---

# Spec drift — delivery-wiki/brief-new-intake-lanes-narrower-than-spec

Verify contradiction in delivery-wiki (brief-new-intake-lanes-narrower-than-spec). Evidence: openspec/specs/delivery-wiki/spec.md:26, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs:65, tests/delivery-operations.test.mjs:655

> The 'Create and move a brief' scenario says a brief given a slug is exclusively created under briefs/{now,next,later,parked,contributed}/. brief-new rejects now and next and only admits later, parked or contributed, and a test asserts the now rejection. The spec does not separate creation lanes from move destinations.

Wave wave-22 recorded 1 event(s).
Verification record: waves/wave-22/wave-record.json (SHA-256 fbbce91abada88babd781347bb13ef39ccc38e83c606cbf14ff459b3f5dd4fb2)
Drift findings: waves/wave-22/drift-findings.json (SHA-256 ae20f7acc93e89155094848074f4f59eb54e822c9ecfcd5ac83deb7df26d42f3)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

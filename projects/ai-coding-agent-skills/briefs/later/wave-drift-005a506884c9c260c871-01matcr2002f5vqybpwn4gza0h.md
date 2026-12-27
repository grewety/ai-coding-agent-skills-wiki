---
title: Spec drift — delivery-wiki/brief-new-contributed-intake-docs-stale
type: brief
project: ai-coding-agent-skills
slug: wave-drift-005a506884c9c260c871
change_id: wave-drift-005a506884c9c260c871-01matcr2002f5vqybpwn4gza0h
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-27
scope_specs: delivery-wiki
drift_key: delivery-wiki/brief-new-contributed-intake-docs-stale
---

# Spec drift — delivery-wiki/brief-new-contributed-intake-docs-stale

Verify contradiction in delivery-wiki (brief-new-contributed-intake-docs-stale). Evidence: openspec/specs/delivery-wiki/spec.md:26, docs/delivery-operations.md:854, docs/delivery-operations.md:313, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs:65, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-claims.mjs:583

> The claim custody guide says brief-new admits only Later or Parked. The spec includes contributed as a creation lane. The runtime accepts it, including in the shared-claim intake check, and the same guide documents a Contributed next_action default for brief-new.

Wave wave-22 recorded 1 event(s).
Verification record: waves/wave-22/wave-record.json (SHA-256 fbbce91abada88babd781347bb13ef39ccc38e83c606cbf14ff459b3f5dd4fb2)
Drift findings: waves/wave-22/drift-findings.json (SHA-256 ae20f7acc93e89155094848074f4f59eb54e822c9ecfcd5ac83deb7df26d42f3)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

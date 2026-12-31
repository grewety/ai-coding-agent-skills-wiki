---
title: Spec drift — delivery-wiki-context/context-projects-rules-outside-active-section
type: brief
project: ai-coding-agent-skills
slug: wave-drift-a0e5bd4f31c4c89407c7
change_id: wave-drift-a0e5bd4f31c4c89407c7-01mb4pay00d3vfmwy77qs7vk84
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-31
scope_specs: delivery-wiki-context
drift_key: delivery-wiki-context/context-projects-rules-outside-active-section
---

# Spec drift — delivery-wiki-context/context-projects-rules-outside-active-section

Verify contradiction in delivery-wiki-context (context-projects-rules-outside-active-section). Evidence: openspec/specs/delivery-wiki-context/spec.md:62, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-context.mjs:116, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-context.mjs:351, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-runtime.mjs:349, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-pitfalls.mjs:140

> Context resolves `## **Active Rules**` to the required `active-rules` anchor. The pitfall parser recognizes only the literal `## Active Rules` heading, so it can return a numbered introduction as active rules and omit the actual active section.

Wave wave-63 recorded 1 event(s).
Verification record: waves/wave-63/verification.json (SHA-256 568afaf4be5741e9f7bb5c48bd0e61ad9b732c82975152c8e00f129796caba5d)
Drift findings: waves/wave-63/drift-results.json (SHA-256 4958ce4d297a0b09a2784e38bd2f261a077bf74de96ddc2c14ed6682516dbc97)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

---
title: Spec drift — contained-independent-review/managed-reviewer-quarantine-path
type: brief
project: ai-coding-agent-skills
slug: wave-drift-e22bcfba320aeed1f020
change_id: wave-drift-e22bcfba320aeed1f020-01mazhhg00wzz1mwjea6sakkza
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-29
scope_specs: contained-independent-review
drift_key: contained-independent-review/managed-reviewer-quarantine-path
---

# Spec drift — contained-independent-review/managed-reviewer-quarantine-path

Verify contradiction in contained-independent-review (managed-reviewer-quarantine-path). Evidence: openspec/specs/contained-independent-review/spec.md:333, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/worker-handoff.mjs:418, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/worker-handoff.mjs:424, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/agent-configuration.mjs:86, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/agent-configuration.mjs:149, docs/claude-reviewer.md:175, openspec/specs/xdg-records-layout/spec.md:49

> The spec requires every superseded reviewer clone to be renamed into `openspec-trash/obsolete-<change>-<timestamp>-*`. For the managed cache layout, the code instead moves the clone to `<cache>/trash/obsolete-<change>-<timestamp>-<uuid>/review-workspace`. It uses `openspec-trash` only for unmanaged workspace paths. The reviewer guide and the xdg-records-layout spec both describe the `trash` location, so this scenario is stale for the default layout.

Wave wave-53 recorded 1 event(s).
Verification record: waves/wave-53/verification.json (SHA-256 fd31826aa7cbda0d39bc3e117bde7690ba1665cc2e5b5ff11aeb75210f063997)
Drift findings: waves/wave-53/drift-results.json (SHA-256 c4ef4079f8adc765f9827f1a71b0f3204ba638a8062eabf2a2926fd33495d6c8)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

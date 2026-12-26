---
title: Spec drift — delivery-wiki/new-brief-scope-default-incomplete
type: brief
project: ai-coding-agent-skills
slug: wave-drift-a2a3c1cb42d68dfac9c8
change_id: wave-drift-a2a3c1cb42d68dfac9c8-01maqtbb00x0tkmx42vwa5ptss
github_issue: "1066"
lane: shipped
status: shipped
stage: proposing
next_action: "Phase 1 OpenSpec proposal and charter-v1 review"
worktree_head: 9d8b2acc
priority: 9
depends_on: wave-headroom-near-miss-01maqtbb00nbjvgsmtsjbtqa97
gate: full-delivery
track: loop-improvement
updated: 2026-12-26
drift_key: delivery-wiki/new-brief-scope-default-incomplete
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-heartbeat.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs, skills/delivery-operations/wiki-delivery-sync/templates/change-brief.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-workflows.mjs, tests/wiki-issue-intake.mjs
scope_specs: none
shipped_date: 2026-12-26
shipped_commit: 021d2279379c67217354a56ba58903e9ba140662
review_gates_required: none
receipt_sha256: none
prs: "1067, 1068"
summary: "Defaulted recap, heartbeat, intake, and starter briefs to scope_specs: none and synced wiki-delivery-sync 1.39.5"
---

# Spec drift — delivery-wiki/new-brief-scope-default-incomplete

Verify spec-ahead in delivery-wiki (new-brief-scope-default-incomplete). Evidence: openspec/specs/delivery-wiki/spec.md:751, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-transition.mjs:93, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs:555, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-heartbeat.mjs:230, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs:333, skills/delivery-operations/wiki-delivery-sync/templates/change-brief.md:6

> The spec requires new briefs to default to scope_specs: none, but only brief-new emits it. Later briefs from recap friction and review-gate candidates, heartbeat signals, issue intake, and templates/change-brief.md omit scope_specs, triggering missing shipped scope errors if shipped without adding it.

Wave wave-16 recorded 1 event(s).
Verification record: waves/wave-16/wave-record.json (SHA-256 51300308c74a2f06f38585af1a700372293828a5b3c0780326885860bbdc2b77)
Drift findings: waves/wave-16/drift-findings.json (SHA-256 7bca4e44a0d60712c143c198a322ea649024164a668e46ad341de927fb821c9a)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

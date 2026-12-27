---
title: Spec drift — release-train-supervision/herdr-handoff-extra-content-unspecified
type: brief
project: ai-coding-agent-skills
slug: wave-drift-6b7ec6a273727646c4b6
change_id: wave-drift-6b7ec6a273727646c4b6-01matcr2000j87nbxg77xxxw8w
github_issue: "1080"
prs: "1082, 1084"
lane: shipped
status: shipped
stage: integrated
gate: full-delivery
track: loop-improvement
priority: 7
depends_on: none
worktree_head: 009e62f07310c19b74e42710af78a9e0966906b8
next_action: "Merged PR #1082; awaiting Wave 23 batched archive after #1081"
updated: 2026-12-27
scope_paths: skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/herdr.md, tests/delivery-operations-supervisor.test.mjs, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, docs/claude-installation.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/documentation.test.mjs, tests/release-notes.test.mjs, tests/well-known-skills.test.mjs
scope_specs: release-train-supervision
drift_key: release-train-supervision/herdr-handoff-extra-content-unspecified
shipped_date: 2026-12-27
shipped_commit: 009e62f07310c19b74e42710af78a9e0966906b8
review_gates_required: none
receipt_sha256: none
summary: Reconciled release-train-supervision Herdr handoff spec with guide and test
---

# Spec drift — release-train-supervision/herdr-handoff-extra-content-unspecified

Verify code-ahead in release-train-supervision (herdr-handoff-extra-content-unspecified). Evidence: openspec/specs/release-train-supervision/spec.md:593, skills/delivery-operations/release-train-supervisor/references/herdr.md:68, skills/delivery-operations/release-train-supervisor/references/herdr.md:76, tests/delivery-operations-supervisor.test.mjs:1188, tests/delivery-operations-supervisor.test.mjs:1190

> The notification requirement limits the hc send to newly created relative brief paths and the wiki-check --strict result. The Herdr guide also requires an 'uncommitted, awaiting upstream custody' status and permits a non-private linked-worktree label or branch name in the handoff and the unnotified record. Tests pin both additions, but no requirement covers them.

Wave wave-22 recorded 1 event(s).
Verification record: waves/wave-22/wave-record.json (SHA-256 fbbce91abada88babd781347bb13ef39ccc38e83c606cbf14ff459b3f5dd4fb2)
Drift findings: waves/wave-22/drift-findings.json (SHA-256 ae20f7acc93e89155094848074f4f59eb54e822c9ecfcd5ac83deb7df26d42f3)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

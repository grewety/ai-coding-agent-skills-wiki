---
title: Spec drift — delivery-wiki/brief-ship-accepts-missing-receipt
type: brief
project: ai-coding-agent-skills
slug: wave-drift-514ccca1ad47228c4b3b
change_id: wave-drift-514ccca1ad47228c4b3b-01maqtbb00wzsqsckqk5a17nep
github_issue: "1081"
prs: "1083, 1084"
lane: shipped
status: shipped
stage: integrated
gate: full-delivery
track: loop-improvement
priority: 6
depends_on: wave-drift-265cb3573c9dd67cf893-01maqtbb000jn6qb608dq4m18y
worktree_head: 20f043eac654a594af836a208f427a4bc12b381a
next_action: "Merged PR #1083; awaiting main CI, Pages parity, and Wave 23 archive"
updated: 2026-12-27
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/references/closeout.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki
drift_key: delivery-wiki/brief-ship-accepts-missing-receipt
shipped_date: 2026-12-27
shipped_commit: 20f043eac654a594af836a208f427a4bc12b381a
review_gates_required: none
receipt_sha256: none
summary: "Clarified authority-specific brief-ship receipt evidence in spec, closeout guide, and tests"
---

# Spec drift — delivery-wiki/brief-ship-accepts-missing-receipt

Verify contradiction in delivery-wiki (brief-ship-accepts-missing-receipt). Evidence: openspec/specs/delivery-wiki/spec.md:43, openspec/specs/delivery-wiki/spec.md:44, openspec/specs/delivery-wiki/spec.md:45, skills/delivery-operations/wiki-delivery-sync/references/closeout.md:25, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs:233, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs:242, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs:275, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs:289

> The spec requires missing receipt evidence to be flagged before success is claimed, with the active brief kept, and closeout.md says missing evidence stops the write. For projects without external merge authority, brief-ship treats an omitted receipt as valid, stamps receipt_sha256 as none, moves the brief to shipped and reports success without a warning. Only external shipments require a receipt hash.

Wave wave-20 recorded 1 event(s).
Verification record: waves/wave-20/wave-record.json (SHA-256 2557bd745a26fa40e665d82532b4bbc68ddadbbcd9c3e5ea1d4da70395b15da8)
Drift findings: waves/wave-20/drift-findings.json (SHA-256 abc244ab86c020a22fdc85626f1b0a1ba28005efc14d034e94c907b58d1d76bb)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

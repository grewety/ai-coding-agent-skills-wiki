---
title: Spec drift — delivery-wiki/brief-new-omits-required-frontmatter
type: brief
project: ai-coding-agent-skills
slug: wave-drift-265cb3573c9dd67cf893
change_id: wave-drift-265cb3573c9dd67cf893-01maqtbb000jn6qb608dq4m18y
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-26
scope_specs: delivery-wiki
drift_key: delivery-wiki/brief-new-omits-required-frontmatter
---

# Spec drift — delivery-wiki/brief-new-omits-required-frontmatter

Verify spec-ahead in delivery-wiki (brief-new-omits-required-frontmatter). Evidence: openspec/specs/delivery-wiki/spec.md:26, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs:78, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs:90, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-transition.mjs:84, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-transition.mjs:92, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-transition.mjs:97

> The spec requires created briefs to carry stage, prs, next_action and worktree_head along with status, null github_issue and updated. The brief-new command writes the briefTemplate output, which omits those four fields and does not report the gap. The manual skill procedure and the bundled Change Brief template do cover them, so the gap is limited to the CLI creation path.

Wave wave-20 recorded 1 event(s).
Verification record: waves/wave-20/wave-record.json (SHA-256 2557bd745a26fa40e665d82532b4bbc68ddadbbcd9c3e5ea1d4da70395b15da8)
Drift findings: waves/wave-20/drift-findings.json (SHA-256 abc244ab86c020a22fdc85626f1b0a1ba28005efc14d034e94c907b58d1d76bb)

## Scope

Verify the evidence and establish concrete scope before promotion.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

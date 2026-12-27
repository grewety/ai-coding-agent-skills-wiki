---
title: Spec drift — delivery-wiki/brief-new-omits-required-frontmatter
type: brief
project: ai-coding-agent-skills
slug: wave-drift-265cb3573c9dd67cf893
change_id: wave-drift-265cb3573c9dd67cf893-01maqtbb000jn6qb608dq4m18y
github_issue: "1075"
lane: now
status: active
stage: proposing
gate: full-delivery
track: loop-improvement
priority: 5
depends_on: none
worktree_head: 699ad864192d3a23c192af96373d9d9d74634003
next_action: "Codex Driver running Phase 1 proposal (#1075)"
updated: 2026-12-27
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-transition.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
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

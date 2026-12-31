---
title: "Change Brief — Enforce OpenSpec delta sync on review fix rounds and clarify drift findings schema in wave-recap"
type: brief
project: ai-coding-agent-skills
slug: fix-round-spec-sync-and-drift-findings-schema
change_id: fix-round-spec-sync-and-drift-findings-schema-01mb6f2hvwtfzxg65xr7kbv3yg
github_issue: null
friction_id: fix-round-spec-sync-and-drift-schema-20261231
scope_paths: skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, openspec/specs/delivery-wiki/spec.md, openspec/specs/delivery-wiki-recap/spec.md, tests/delivery-operations-wave-recap.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md
scope_specs: delivery-wiki, delivery-wiki-recap
lane: later
status: brief
stage: brief
priority: 20
depends_on: none
prs: []
next_action: Dual-model brief review and headroom verification before promotion
worktree_head: null
updated: 2026-12-31
---

# Change Brief: Synchronize OpenSpec Deltas During Fix Rounds and Document Drift Findings Schema

## Goal

Prevent review-driven fix rounds from introducing verified `code-ahead` spec drift in adopted projects, and expose the exact `wave-recap --findings` JSON item schema directly in drift requests and CLI help so read-only drift auditors emit schema-valid JSON on the first pass.

## Scope

1. **Fix-round spec delta sync in `release-train-supervisor` & `autonomous-implementation-review`:**
   - Update fix-round prompt/checklist guidance (`references/cli-efficiency.md`, `references/driver-safeguards.md`, and `autonomous-implementation-review` checklist/prompts): whenever a Stage 1 / Stage 2 review fix round adds, removes, or narrows user-facing controls, edge-case guards, or config outputs, synchronize the active change's `specs/<cap>/spec.md` delta alongside code and regression tests before re-review and `openspec archive`.
2. **Expose drift finding schema in `wiki-wave-recap.mjs` (`wiki-delivery-sync`):**
   - Document the required `findings[]` item shape (`request_id`, `findings: [{ key, type, confirmed, summary, citations }]` and allowed `type` values `spec-ahead | code-ahead | contradiction`) in `wave-recap --help` and emit a non-breaking structured `finding_schema` hint on drift preview output.

## Hard Invariants

- Preserve `validateDivergence` fail-closed checks (repo-relative line citations, privacy hygiene, and `openspec/` + implementation citations).
- Fix-round spec-delta updates stay inside the active change's existing OpenSpec change/store; never authorize widening unrelated `scope_paths`.

## Non-Goals

- Weakening `validateDivergence` schema checks or bypassing independent fix re-reviews.

## Done Looks Like

- Fix-round templates/checklists enforce behavior-delta spec sync prior to re-review/archive, and `wave-recap` drift preview + `--help` expose the exact `validateDivergence` schema cleanly with regression tests passing.

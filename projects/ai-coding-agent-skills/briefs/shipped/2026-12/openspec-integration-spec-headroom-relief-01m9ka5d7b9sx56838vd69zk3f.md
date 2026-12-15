---
title: Change Brief — Relieve openspec-integration Spec Byte Headroom
type: brief
project: ai-coding-agent-skills
slug: openspec-integration-spec-headroom-relief
change_id: openspec-integration-spec-headroom-relief-01m9ka5d7b9sx56838vd69zk3f
github_issue: 723
lane: shipped
status: shipped
stage: pr-open
prs: "726, 727"
next_action: "Waiting for rebased PR #726 docs-only CI to settle on 9a7da365"
worktree_head: 9a7da3659274fe959064ada4a0016d1c0db012fa
track: loop-improvement
priority: 75
depends_on: none
scope_paths: none
scope_specs: openspec-integration
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: f013c8a8d2d22ab5e544c6bc4f7415d2dac6c827
receipt_sha256: none
summary: "Relieved openspec-integration/spec.md byte headroom from 32,344 B to 30,499 B (+4,001 B margin below 34,500 B cap)"
---

# Change Brief: Relieve `openspec-integration` Spec Byte Headroom

## Goal

Reclaim byte-cap headroom on `openspec/specs/openspec-integration/spec.md` (currently `32,344 / 34,500 B`, `93.8%` of its `AGENTS.md` line 90 ceiling, leaving `2,156 B`) via an OpenSpec delta spec (`## MODIFIED Requirements`) so the projected spec drops cleanly `< 30,500 B` (`>= 4,000 B` headroom):

1. **Tighten repetitive prose in verbose requirement blocks (`openspec/changes/openspec-integration-spec-headroom-relief-01m9ka5d7b9sx56838vd69zk3f/specs/openspec-integration/spec.md`):**
   - Identify the most verbose requirement blocks in `openspec/specs/openspec-integration/spec.md` and tighten redundant phrasing under `## MODIFIED Requirements` without dropping or altering any normative requirement, carve-out, or scenario assertion.
   - Keep precision high: preserve exact subjects/qualifiers (e.g., avoid dropping worker/scope subjects or splitting `SHALL NOT ... except ...` carve-out clauses).
2. **Author complete OpenSpec change artifacts:**
   - Under `openspec/changes/openspec-integration-spec-headroom-relief-01m9ka5d7b9sx56838vd69zk3f/`: `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-11` — do NOT set `skip_specs: true`), `proposal.md`, `design.md`, `tasks.md` (all `[x]`), and `specs/openspec-integration/spec.md` (**NO YAML frontmatter**, `## MODIFIED Requirements` only).

## Scope

1. `openspec/changes/openspec-integration-spec-headroom-relief-01m9ka5d7b9sx56838vd69zk3f/**` (including `specs/openspec-integration/spec.md` delta spec)

## Hard Invariants

- Do NOT directly edit `openspec/specs/openspec-integration/spec.md` (`main_spec_edits` rule).
- Preserve 100% of all 46 requirement headings, all scenario headings, every backticked identifier, every numeric threshold/cadence, and every normative polarity invariant (`scripts/spec-semantic-lint.mjs` 0 failures, 0 warnings); projected `openspec/specs/openspec-integration/spec.md` MUST be strictly `< 30,500 B` (`>= 4,000 B` below the `34,500 B` ceiling).
- Do NOT touch `scripts/**`, `skills/**`, `tests/**`, `docs/**`, `.claude-plugin/**`, or `.github/workflows/**` (100% file-disjoint for 3-Driver parallel Wave 94 and eligible for fast docs-only CI).

## Done Looks Like

- `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs,tests/check-candidate.test.mjs`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, zero `headroomAlerts`, and projected `openspec/specs/openspec-integration/spec.md < 30,500 B`.

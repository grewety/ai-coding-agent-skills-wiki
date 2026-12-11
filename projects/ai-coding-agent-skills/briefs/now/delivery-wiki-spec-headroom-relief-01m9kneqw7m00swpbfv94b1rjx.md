---
title: Change Brief — Relieve delivery-wiki Spec Byte Headroom
type: brief
project: ai-coding-agent-skills
slug: delivery-wiki-spec-headroom-relief
change_id: delivery-wiki-spec-headroom-relief-01m9kneqw7m00swpbfv94b1rjx
github_issue: "#737"
lane: now
status: active
stage: implementing
next_action: Driver authoring delivery-wiki delta spec to reclaim byte headroom (< 31,500 B)
worktree_head: ae0b5977
track: loop-improvement
priority: 75
depends_on: none
scope_paths: none
scope_specs: delivery-wiki
updated: 2026-12-12
---

# Change Brief: Relieve `delivery-wiki` Spec Byte Headroom

## Goal

Reclaim byte-cap headroom on `openspec/specs/delivery-wiki/spec.md` (currently `33,013 / 36,000 B`, `91.7%` of its `AGENTS.md` line 93 ceiling — the tightest spec in the repository) via a clean OpenSpec delta spec (`## MODIFIED Requirements`) so the projected spec drops strictly `< 31,500 B` (`>= 4,500 B` below the `36,000 B` ceiling):

1. **Tighten repetitive prose in verbose requirement blocks (`openspec/changes/delivery-wiki-spec-headroom-relief-01m9kneqw7m00swpbfv94b1rjx/specs/delivery-wiki/spec.md`):**
   - Identify the most verbose requirement blocks in `openspec/specs/delivery-wiki/spec.md` and tighten redundant phrasing under `## MODIFIED Requirements` without dropping or weakening any normative requirement, carve-out, or scenario assertion.
   - Preserve exact wording precision: keep every subject/qualifier, disjunctive trigger, `SHALL NOT ... except ...` carve-out, and scenario heading character-for-character intact.
2. **Author complete OpenSpec change artifacts:**
   - Under `openspec/changes/delivery-wiki-spec-headroom-relief-01m9kneqw7m00swpbfv94b1rjx/`: `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-11`, do NOT set `skip_specs: true`), `proposal.md`, `design.md`, `tasks.md` (all `[x]`), and `specs/delivery-wiki/spec.md` (**NO YAML frontmatter**, `## MODIFIED Requirements` only).

## Scope

1. `openspec/changes/delivery-wiki-spec-headroom-relief-01m9kneqw7m00swpbfv94b1rjx/**` (including `specs/delivery-wiki/spec.md` delta spec)

## Hard Invariants

- Do NOT directly edit `openspec/specs/delivery-wiki/spec.md` (`main_spec_edits` rule).
- Preserve 100% of requirement headings, scenario headings (exact character-for-character match), backticked identifiers, numeric thresholds/cadences, and normative polarity (`scripts/spec-semantic-lint.mjs` 0 failures, 0 warnings); projected `openspec/specs/delivery-wiki/spec.md` MUST be strictly `< 31,500 B` (`>= 4,500 B` below the `36,000 B` ceiling).
- Do NOT touch `scripts/**`, `skills/**`, `tests/**`, `docs/**`, `.claude-plugin/**`, or `.github/workflows/**` (100% file-disjoint for 3-Driver parallel Wave 96 and eligible for fast docs-only CI).

## Done Looks Like

- `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs,tests/check-candidate.test.mjs`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, zero `headroomAlerts`, and projected `openspec/specs/delivery-wiki/spec.md < 31,500 B`.

---
title: Change Brief — Relieve delivery-wiki Spec Byte Headroom (< 32,000 B)
type: brief
project: ai-coding-agent-skills
slug: delivery-wiki-spec-headroom-relief
change_id: delivery-wiki-spec-headroom-relief-01m9kzh38hm3yv9wefj8gc6mjz
github_issue: 762
lane: now
status: active
stage: implementing
worktree_head: 3baec22c158f261be913f74939e184b3eccc8a15
next_action: Running Wave 100-A Codex Driver in isolated worktree
track: loop-improvement
priority: 95
depends_on: none
scope_paths: openspec/specs/delivery-wiki/spec.md
scope_specs: delivery-wiki
updated: 2026-12-12
---

# Change Brief: Relieve `delivery-wiki` Spec Byte Headroom (`< 32,000 B`)

## Goal

Relieve byte headroom on `openspec/specs/delivery-wiki/spec.md` (`33,013 B -> < 32,000 B`, reclaiming `>= 1,014 B`) via a clean OpenSpec delta so only one spec above `32,000 B` remains (handled in parallel by Wave 100-B):

1. **Author OpenSpec delta (`openspec/changes/delivery-wiki-spec-headroom-relief-01m9kzh38hm3yv9wefj8gc6mjz/`):**
   - Tighten verbose prose in selected `MODIFIED Requirements` of `openspec/specs/delivery-wiki/spec.md` without dropping any requirement, scenario, invariant, qualifier, cadence, literal code span, or fail-closed distinction.
   - Include `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-12`), `proposal.md` (with `github_issue`), `design.md`, `tasks.md` (all `[x]`), and `specs/delivery-wiki/spec.md`.
2. **Apply clean delta to `openspec/specs/delivery-wiki/spec.md`:**
   - Reclaim enough bytes so `openspec/specs/delivery-wiki/spec.md` sits strictly `< 32,000 B` (target `31,500–31,900 B`).
   - Preserve all 43 `### Requirement:` headings, all 114 `#### Scenario:` headings, all scenario bullets, ASCII quotes/apostrophes only (zero `U+2018`/`U+2019`/`U+201C`/`U+201D`), and all existing blank lines after `#### Scenario:` headings (verified offline by `scripts/spec-semantic-lint.mjs` via `check-candidate.mjs`).

## Scope

1. `openspec/specs/delivery-wiki/spec.md`
2. OpenSpec change artifacts under `openspec/changes/delivery-wiki-spec-headroom-relief-01m9kzh38hm3yv9wefj8gc6mjz/` (including `specs/delivery-wiki/spec.md`)

## Hard Invariants

- Behavior-preserving prose tightening ONLY: do NOT drop any requirement, scenario, condition, cadence, literal backtick span, or fail-closed qualifier (every `MODIFIED` requirement MUST pass `scripts/spec-semantic-lint.mjs` with zero errors).
- `openspec/specs/delivery-wiki/spec.md` MUST drop strictly `< 32,000 B` with `0` typographic quotes and zero stripped scenario blank lines.
- Do NOT touch `openspec/specs/contained-independent-review/spec.md`, any other spec, `scripts/**`, `skills/**`, `tests/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, or `.github/workflows/**` (100% file-disjoint & spec-disjoint for 3-Driver parallel Wave 100, hitting fast docs-only CI).

## Done Looks Like

- `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, `0` `headroomAlerts`, and `openspec/specs/delivery-wiki/spec.md` `< 32,000 B`.

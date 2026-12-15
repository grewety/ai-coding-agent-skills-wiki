---
title: Change Brief — Relieve delivery-wiki Spec Byte Headroom (< 32,000 B)
type: brief
project: ai-coding-agent-skills
slug: delivery-wiki-spec-headroom-relief
change_id: delivery-wiki-spec-headroom-relief-01m9kzh38hm3yv9wefj8gc6mjz
github_issue: 762
prs: "767, 768"
lane: shipped
status: shipped
stage: merged
worktree_head: d2bd19630caf22512a4b56cc82867fb93d7508bb
next_action: "Merged PR #767 at d2bd1963; archiving Wave 100 in batched archive PR"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: openspec/specs/delivery-wiki/spec.md
scope_specs: delivery-wiki
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: d2bd19630caf22512a4b56cc82867fb93d7508bb
receipt_sha256: 6f43b27b5f17b41726b56bddfb75fc4af6f4988f7f720d02bd66f126f915715f
summary: "Relieved openspec/specs/delivery-wiki/spec.md byte headroom (33,013 B -> 31,970 B, -1,043 B) via clean OpenSpec delta preserving all 43 requirements, 114 scenarios, existing scenario blank lines, and ASCII quotes (Issue #762, PR #767 at d2bd1963, Archive PR #768 at e0d7bcb6)"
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

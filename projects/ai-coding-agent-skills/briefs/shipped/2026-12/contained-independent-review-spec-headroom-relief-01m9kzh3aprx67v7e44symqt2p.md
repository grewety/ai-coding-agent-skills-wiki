---
title: Change Brief — Relieve contained-independent-review Spec Byte Headroom (< 32,000 B)
type: brief
project: ai-coding-agent-skills
slug: contained-independent-review-spec-headroom-relief
change_id: contained-independent-review-spec-headroom-relief-01m9kzh3aprx67v7e44symqt2p
github_issue: 763
prs: "766, 768"
lane: shipped
status: shipped
stage: merged
worktree_head: 485a2a49ddedf808bcbb92e8722f065495b9b3a4
next_action: "Merged PR #766 at 485a2a49; waiting for W100-A for batched archive PR"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: openspec/specs/contained-independent-review/spec.md
scope_specs: contained-independent-review
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 485a2a49ddedf808bcbb92e8722f065495b9b3a4
receipt_sha256: f459bcf670396008565f78625e93b40408d368e48c8c6d6934721bd76224c7c9
summary: "Relieved openspec/specs/contained-independent-review/spec.md byte headroom (32,746 B -> 31,846 B, -900 B) via clean OpenSpec delta preserving all 41 requirements, 97 scenarios, scenario blank lines, and ASCII quotes, bringing 22/22 specs < 32,000 B (Issue #763, PR #766 at 485a2a49, Archive PR #768 at e0d7bcb6)"
---

# Change Brief: Relieve `contained-independent-review` Spec Byte Headroom (`< 32,000 B`)

## Goal

Relieve byte headroom on `openspec/specs/contained-independent-review/spec.md` (`32,746 B -> < 32,000 B`, reclaiming `>= 747 B`) via a clean OpenSpec delta so that alongside Wave 100-A, **100% of all 22 `openspec/specs/*/spec.md` files sit strictly `< 32,000 B`**:

1. **Author OpenSpec delta (`openspec/changes/contained-independent-review-spec-headroom-relief-01m9kzh3aprx67v7e44symqt2p/`):**
   - Tighten verbose prose in selected `MODIFIED Requirements` of `openspec/specs/contained-independent-review/spec.md` without dropping any requirement, scenario, invariant, qualifier, cadence, literal code span, or fail-closed distinction.
   - Include `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-12`), `proposal.md` (with `github_issue`), `design.md`, `tasks.md` (all `[x]`), and `specs/contained-independent-review/spec.md`.
2. **Apply clean delta to `openspec/specs/contained-independent-review/spec.md`:**
   - Reclaim enough bytes so `openspec/specs/contained-independent-review/spec.md` sits strictly `< 32,000 B` (target `31,500–31,900 B`).
   - Preserve all 41 `### Requirement:` headings, all 97 `#### Scenario:` headings, all scenario bullets, ASCII quotes/apostrophes only (zero `U+2018`/`U+2019`/`U+201C`/`U+201D`), and all existing blank lines after `#### Scenario:` headings (verified offline by `scripts/spec-semantic-lint.mjs` via `check-candidate.mjs`).

## Scope

1. `openspec/specs/contained-independent-review/spec.md`
2. OpenSpec change artifacts under `openspec/changes/contained-independent-review-spec-headroom-relief-01m9kzh3aprx67v7e44symqt2p/` (including `specs/contained-independent-review/spec.md`)

## Hard Invariants

- Behavior-preserving prose tightening ONLY: do NOT drop any requirement, scenario, condition, cadence, literal backtick span, or fail-closed qualifier (every `MODIFIED` requirement MUST pass `scripts/spec-semantic-lint.mjs` with zero errors).
- `openspec/specs/contained-independent-review/spec.md` MUST drop strictly `< 32,000 B` with `0` typographic quotes and zero stripped scenario blank lines.
- Do NOT touch `openspec/specs/delivery-wiki/spec.md`, any other spec, `scripts/**`, `skills/**`, `tests/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, or `.github/workflows/**` (100% file-disjoint & spec-disjoint for 3-Driver parallel Wave 100, hitting fast docs-only CI).

## Done Looks Like

- `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, `0` `headroomAlerts`, and `openspec/specs/contained-independent-review/spec.md` `< 32,000 B`.

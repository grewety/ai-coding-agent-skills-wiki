---
title: Change Brief — Polish delivery-wiki Spec Wave 101-C R1/Archive Clarity Advisories (< 32,000 B)
type: brief
project: ai-coding-agent-skills
slug: delivery-wiki-spec-r1-precision-polish
change_id: delivery-wiki-spec-r1-precision-polish-01m9m5pt28q545k0jjeen65x2a
github_issue: 778
lane: now
status: active
stage: implementing
worktree_head: 5ee83f6b
next_action: Running Codex Driver (low) in isolated worktree for #778
track: loop-improvement
priority: 80
depends_on: none
scope_paths: openspec/specs/delivery-wiki/spec.md
scope_specs: delivery-wiki
updated: 2026-12-12
---

# Change Brief: Polish `delivery-wiki` Spec Wave 101-C R1/Archive Clarity Advisories (`< 32,000 B`)

## Goal

Close all 4 Wave 101-C (`#771`) Claude Opus 5.5 R1 and Archive R1 low-severity clarity advisories on `openspec/specs/delivery-wiki/spec.md` (`31,960 B`, `40 B` headroom) via a tiny, 4-requirement OpenSpec delta (`## MODIFIED Requirements`) adding only `+25 B` so projected size lands cleanly at `31,985 B` (`< 32,000 B`, `15 B` headroom) with ZERO speculative trimming needed:

1. **Author OpenSpec delta (`openspec/changes/delivery-wiki-spec-r1-precision-polish-01m9m5pt28q545k0jjeen65x2a/`):**
   - `Roster-backed custody and publication` / `Dependencies and publication change`: restore `proved explicit absence` (replacing `proof of merges or explicit absence of declared PRs` with `proved merges or proved explicit absence of declared PRs`, `+9 B`).
   - `Read-only wave recommendations` / `Unmet dependency`: restore `among proposed Driver briefs` (replacing `unmet deps incl. proposed Driver briefs` with `unmet deps incl. among proposed Driver briefs`, `+6 B`).
   - `Diagnose pre-dispatch readiness offline` / `No online opt-in`: restore `THEN no network` (replacing `THEN offline`, `+3 B`).
   - `Configuration overview`: restore `on-demand detail:` (replacing `on-demand:`, `+7 B`).
   - Include `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-12`), `proposal.md` (with `github_issue`), `design.md`, `tasks.md` (all `[x]`), and `specs/delivery-wiki/spec.md` (**NO YAML frontmatter**, `## MODIFIED Requirements` ONLY, containing ONLY those 4 modified requirements).
2. **Preserve all structural & formatting invariants:**
   - Do **NOT** directly edit `openspec/specs/delivery-wiki/spec.md` (`main_spec_edits` rule; delta is applied at `openspec archive`).
   - Preserve all 43 `### Requirement:` headings, all 114 `#### Scenario:` headings, all 4 existing post-heading blank lines, `0` standalone `\bMUST\b`, all `\bonly\b` exclusivity counts, and ASCII-only quotes (`0` typographic quotes).

## Scope

1. `openspec/specs/delivery-wiki/spec.md` (via OpenSpec delta only, applied at archive)
2. OpenSpec change artifacts under `openspec/changes/delivery-wiki-spec-r1-precision-polish-01m9m5pt28q545k0jjeen65x2a/`

## Hard Invariants

- Do NOT directly edit `openspec/specs/delivery-wiki/spec.md` (`main_spec_edits` rule).
- Projected `openspec/specs/delivery-wiki/spec.md` MUST stay strictly `< 32,000 B` (`~31,985 B`), with `0` `\bMUST\b`, `0` typographic quotes, `0` dropped `\bonly\b` counts, and `0` `spec-semantic-lint` errors.
- Do NOT touch `openspec/specs/contained-independent-review/spec.md`, `scripts/**`, `skills/**`, `tests/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, or `.github/workflows/**` (100% file-disjoint & spec-disjoint for parallel Wave 102, hitting fast docs-only CI).

## Done Looks Like

- `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, `0` `headroomAlerts`, and projected `openspec/specs/delivery-wiki/spec.md` `< 32,000 B`.

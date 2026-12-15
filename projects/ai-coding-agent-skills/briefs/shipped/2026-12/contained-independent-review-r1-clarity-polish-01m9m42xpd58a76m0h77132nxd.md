---
title: Change Brief — Polish contained-independent-review Spec Wave 100-B R1 Clarity Advisories
type: brief
project: ai-coding-agent-skills
slug: contained-independent-review-r1-clarity-polish
change_id: contained-independent-review-r1-clarity-polish-01m9m42xpd58a76m0h77132nxd
github_issue: 770
lane: shipped
status: shipped
stage: merged
prs: "772, 774"
worktree_head: 084dc6ae1cabb159a868adcc62ee9f0873962c1c
next_action: "Merged via PR #772; waiting for Wave 101 siblings to batch-archive"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: openspec/specs/contained-independent-review/spec.md
scope_specs: contained-independent-review
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 084dc6ae
receipt_sha256: none
summary: "Restored both Wave 100-B R1 clarity phrases on openspec/specs/contained-independent-review/spec.md (31,861 B < 32,000 B, 139 B headroom) via 2-requirement OpenSpec delta (Issue #770, PR #772 at 084dc6ae, Archive PR #774 at 224c76d8)"
---

# Change Brief: Polish `contained-independent-review` Spec Wave 100-B R1 Clarity Advisories

## Goal

Close both Wave 100-B (#763) Claude Opus 5.5 R1 low-severity clarity advisories on `openspec/specs/contained-independent-review/spec.md` (`31,846 B`) via a tiny, 2-requirement OpenSpec delta (`## MODIFIED Requirements`) while keeping the projected spec strictly `< 32,000 B` (`~31,865 B`, leaving `~135 B` headroom):

1. **Author OpenSpec delta (`openspec/changes/contained-independent-review-r1-clarity-polish-01m9m42xpd58a76m0h77132nxd/`):**
   - In `Pinned bounded reviewer fallback`: restore `'verify receipts against pinned model that ran each packet'` (replacing `'check receipts against the pinned model run per packet'`).
   - In `Windows reviewer launch paths` / `Preserve a Windows batch executable`: restore `'ends in a CMD or BAT extension'` (replacing `'ends in CMD or BAT'`).
   - Include `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-12`), `proposal.md` (with `github_issue`), `design.md`, `tasks.md` (all `[x]`), and `specs/contained-independent-review/spec.md` (**NO YAML frontmatter**, `## MODIFIED Requirements` ONLY).
2. **Preserve all structural & formatting invariants:**
   - Do **NOT** directly edit `openspec/specs/contained-independent-review/spec.md` (`main_spec_edits` rule; delta is applied at `openspec archive`).
   - Preserve all 41 `### Requirement:` headings, all 97 `#### Scenario:` headings, all existing blank lines after `#### Scenario:` headings, `- **WHEN**`/`- **THEN**`/`- **AND**` bullets, and ASCII-only quotes (`0` typographic quotes).

## Scope

1. `openspec/specs/contained-independent-review/spec.md` (via OpenSpec delta only, applied at archive)
2. OpenSpec change artifacts under `openspec/changes/contained-independent-review-r1-clarity-polish-01m9m42xpd58a76m0h77132nxd/`

## Hard Invariants

- Do NOT directly edit `openspec/specs/contained-independent-review/spec.md` (`main_spec_edits` rule).
- Projected `openspec/specs/contained-independent-review/spec.md` MUST stay strictly `< 32,000 B` (`~31,865 B`) with `0` typographic quotes, `0` stripped scenario blank lines, and `0` `spec-semantic-lint` errors.
- Do NOT touch `openspec/specs/delivery-wiki/spec.md`, `scripts/**`, `skills/**`, `tests/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, or `.github/workflows/**` (100% file-disjoint & spec-disjoint for 3-Driver parallel Wave 101, hitting fast docs-only CI).

## Done Looks Like

- `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, `0` `headroomAlerts`, and projected `openspec/specs/contained-independent-review/spec.md` `< 32,000 B`.

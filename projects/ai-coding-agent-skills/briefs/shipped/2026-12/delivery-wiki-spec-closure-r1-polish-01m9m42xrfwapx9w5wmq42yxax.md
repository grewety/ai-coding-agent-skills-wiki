---
title: Change Brief — Restore Consistent SHALL Keywords and Short-Skill Qualifier in delivery-wiki Spec (< 32,000 B)
type: brief
project: ai-coding-agent-skills
slug: delivery-wiki-spec-closure-r1-polish
change_id: delivery-wiki-spec-closure-r1-polish-01m9m42xrfwapx9w5wmq42yxax
github_issue: 771
lane: shipped
status: shipped
stage: merged
prs: "773, 774"
worktree_head: 31485f108c01ba3bdef85bec6e371b7ff325d9b7
next_action: "Merged via PR #773; waiting for Wave 101-A to batch-archive"
track: loop-improvement
priority: 75
depends_on: none
scope_paths: openspec/specs/delivery-wiki/spec.md
scope_specs: delivery-wiki
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 31485f10
receipt_sha256: none
summary: "Restored consistent SHALL normative keywords (all 38 MUST -> SHALL, 0 MUST remaining) and short skill qualifier on openspec/specs/delivery-wiki/spec.md (31,960 B < 32,000 B, 40 B headroom) via OpenSpec delta (Issue #771, PR #773 at 31485f10, Archive PR #774 at 224c76d8)"
---

# Change Brief: Restore Consistent `SHALL` Keywords and `short skill` Qualifier in `delivery-wiki` Spec (`< 32,000 B`)

## Goal

Close both Wave 100 Closure R1 advisories on `openspec/specs/delivery-wiki/spec.md` (`31,970 B`) via a clean OpenSpec delta (`## MODIFIED Requirements`) while keeping the projected spec strictly `< 32,000 B` (`<= 31,990 B`):

1. **Restore consistent `SHALL` normative keywords (+35 B):**
   - Replace the 35 `MUST` occurrences introduced in Wave 100-A back to `SHALL` so all 43 requirements in `openspec/specs/delivery-wiki/spec.md` use `SHALL` consistently (zero mixed `MUST`/`SHALL` normative keywords).
2. **Restore `short skill` qualifier in `Minimal train invocation guidance / New project scaffold` (+12 B):**
   - Change `- THEN link invocation, omit evolving rules; plain resume manual; no authority` back to `- THEN link short skill invocation, omit evolving rules; plain resume manual; no authority`.
3. **Offset the +47 B cleanly without dropping any qualifier (~55–70 B trimmed):**
   - Trim ~55–70 B of harmless redundant words across modified requirements so projected `openspec/specs/delivery-wiki/spec.md` stays strictly `< 32,000 B` (target `31,930–31,985 B`), strictly preserving every `only` exclusivity qualifier, backticked literal span, numeric bound, cadence, all 43 requirement headings, all 114 scenario headings, all 4 existing post-heading blank lines, and ASCII-only quotes.
4. **Author OpenSpec change artifacts (`openspec/changes/delivery-wiki-spec-closure-r1-polish-01m9m42xrfwapx9w5wmq42yxax/`):**
   - `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-12`), `proposal.md` (with `github_issue`), `design.md`, `tasks.md` (all `[x]`), and `specs/delivery-wiki/spec.md` (**NO YAML frontmatter**, `## MODIFIED Requirements` ONLY).

## Scope

1. `openspec/specs/delivery-wiki/spec.md` (via OpenSpec delta only, applied at archive)
2. OpenSpec change artifacts under `openspec/changes/delivery-wiki-spec-closure-r1-polish-01m9m42xrfwapx9w5wmq42yxax/`

## Hard Invariants

- Do NOT directly edit `openspec/specs/delivery-wiki/spec.md` (`main_spec_edits` rule).
- Projected `openspec/specs/delivery-wiki/spec.md` MUST be strictly `< 32,000 B`, use `SHALL` consistently (`0` `MUST`), preserve `short skill` in `Minimal train invocation guidance`, preserve all 43 requirements, 114 scenarios, 4 existing post-heading blank lines, all `only` exclusivity qualifiers, and `0` typographic quotes.
- Do NOT touch `openspec/specs/contained-independent-review/spec.md`, `scripts/**`, `skills/**`, `tests/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, or `.github/workflows/**` (100% file-disjoint & spec-disjoint for 3-Driver parallel Wave 101, hitting fast docs-only CI).

## Done Looks Like

- `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, `0` `headroomAlerts`, and projected `openspec/specs/delivery-wiki/spec.md` `< 32,000 B`.

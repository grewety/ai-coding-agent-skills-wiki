---
title: Change Brief — Complete SHALL Normative Standardization Across Last 3 Specs (22/22 Zero MUST)
type: brief
project: ai-coding-agent-skills
slug: openspec-normative-shall-completion
change_id: openspec-normative-shall-completion-01m9mewke1cabp8nppfwtps6mp
github_issue: 783
lane: shipped
status: shipped
stage: merged
track: loop-improvement
priority: 95
depends_on: none
scope_paths: openspec/specs/openspec-integration/spec.md, openspec/specs/lossless-closeout-evidence/spec.md, openspec/specs/openspec-protected-finish/spec.md
scope_specs: openspec-integration, lossless-closeout-evidence, openspec-protected-finish
worktree_head: 9139dade
prs: "799, 801"
summary: Complete SHALL Normative Standardization Across Last 3 Specs (22/22 Zero MUST)
next_action: Shipped in Wave 106
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 9139dade
receipt_sha256: none
---

# Change Brief: Complete `SHALL` Normative Standardization Across Last 3 Specs (22/22 Zero `MUST`)

## Goal

Bring all **22/22** repository OpenSpec specs to **0 standalone `\bMUST\b` tokens** by normalizing the final 3 remaining specs (`openspec-integration`: 50 `MUST` -> `SHALL`, `lossless-closeout-evidence`: 1 `MUST NOT` -> `SHALL NOT`, `openspec-protected-finish`: 1 `MUST NOT` -> `SHALL NOT`) via clean OpenSpec deltas exercising Wave 102-A's new `<!-- switch-normative: <requirement> -->` opt-in:

1. **Author OpenSpec deltas under `openspec/changes/openspec-normative-shall-completion-01m9mewke1cabp8nppfwtps6mp/specs/`:**
   - `specs/openspec-integration/spec.md` (**NO YAML frontmatter**, `## MODIFIED Requirements` ONLY): convert all 50 standalone `\bMUST\b` occurrences to `SHALL` across the affected requirements (current main after Wave 105: `31,271 B` -> projected `~31,321 B`, `< 32,000 B` with `~679 B` headroom; zero speculative trimming needed). Place the required `<!-- switch-normative: <requirement-name> -->` annotations in the **delta preamble above `## MODIFIED Requirements`** (enabled by `spec-semantic-lint-preamble-optins-and-w103-r1-polish-01m9mk2a50sep1dxx6axrebt9d`) so `openspec archive` strips them completely and zero dead lint comments are copied into `openspec/specs/openspec-integration/spec.md` (Wave 103 proved inline statement comments add `+2,953 B`, pushing archived size to `33,601 B` vs the `< 32,000 B` Hard Invariant).
   - `specs/lossless-closeout-evidence/spec.md` (**NO YAML frontmatter**, `## MODIFIED Requirements` ONLY): in `### Requirement: Runnable lossless evidence commands`, replace the 1 standalone `MUST NOT` with `SHALL NOT` (note: base already uses `SHALL` and `MUST`, so no `switch-normative` comment needed unless required by lint).
   - `specs/openspec-protected-finish/spec.md` (**NO YAML frontmatter**, `## MODIFIED Requirements` ONLY): in `#### Scenario: Blocked sync` (find its enclosing requirement heading), replace the 1 standalone `MUST NOT` with `SHALL NOT`.
   - Include `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-12`), `proposal.md` (with `github_issue`), `design.md`, and `tasks.md` (all `[x]`, numbered `1.1`, etc.).
2. **Preserve all structural & formatting invariants:**
   - Do **NOT** directly edit any file under `openspec/specs/**` (`main_spec_edits` rule; deltas are applied at `openspec archive`).
   - Preserve every `### Requirement:` heading, every `#### Scenario:` heading, every existing post-heading blank line, all `\bonly\b` exclusivity counts, and ASCII-only quotes (`0` typographic quotes).

## Scope

1. `openspec/specs/openspec-integration/spec.md` (via OpenSpec delta only)
2. `openspec/specs/lossless-closeout-evidence/spec.md` (via OpenSpec delta only)
3. `openspec/specs/openspec-protected-finish/spec.md` (via OpenSpec delta only)
4. OpenSpec change artifacts under `openspec/changes/openspec-normative-shall-completion-01m9mewke1cabp8nppfwtps6mp/`

## Hard Invariants

- Do NOT directly edit `openspec/specs/**` (`main_spec_edits` rule).
- Projected `openspec-integration/spec.md`, `lossless-closeout-evidence/spec.md`, and `openspec-protected-finish/spec.md` MUST each have **0 standalone `\bMUST\b` tokens**, remain strictly `< 32,000 B`, and pass `spec-semantic-lint` with `0` errors.
- Do NOT touch `scripts/**`, `skills/**`, `tests/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, or `.github/workflows/**` (100% file-disjoint & spec-disjoint for parallel Wave 103, hitting fast docs-only CI).

## Done Looks Like

- `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, `0` `headroomAlerts`, and `0` standalone `\bMUST\b` projected across all 3 specs.

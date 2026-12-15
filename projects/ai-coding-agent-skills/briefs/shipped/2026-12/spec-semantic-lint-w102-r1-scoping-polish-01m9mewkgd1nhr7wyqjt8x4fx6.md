---
title: Change Brief — Tighten spec-semantic-lint switch-normative Block Scoping and Normalized Heading Lookup (Wave 102-A R1)
type: brief
project: ai-coding-agent-skills
slug: spec-semantic-lint-w102-r1-scoping-polish
change_id: spec-semantic-lint-w102-r1-scoping-polish-01m9mewkgd1nhr7wyqjt8x4fx6
github_issue: 784
lane: shipped
status: shipped
stage: merged
prs: "785, 787"
next_action: "Merged PR #785 at 75ed2aaa; waiting for W103-A (#782) before batched OpenSpec archive"
worktree_head: 75ed2aaa146722235a0acb9b5be4ee64b1406179
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/spec-semantic-lint.mjs, tests/openspec-metadata.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 75ed2aaa
receipt_sha256: none
summary: Scoped switch-normative strictly to requirement statements and normalized requirement headings for shared-name drop-only checks with unit tests
---

# Change Brief: Tighten `spec-semantic-lint` `switch-normative` Block Scoping & Normalized Heading Lookup (Wave 102-A R1)

## Goal

Close both actionable Wave 102-A (`#777`) Claude Opus 5.5 R1 low-severity scoping advisories in `scripts/spec-semantic-lint.mjs` (`5,664 B`) with unit regression tests in `tests/openspec-metadata.test.mjs`:

1. **Scope `<!-- switch-normative: <name> -->` to the requirement statement block (`scripts/spec-semantic-lint.mjs`):**
   - Look for `<!-- switch-normative: <name> -->` inside the requirement statement block (`formatted.get(null)`) rather than across all scenario blocks in the requirement body, so a comment left inside a scenario block cannot inadvertently excuse a normative keyword switch in the requirement statement.
2. **Normalize requirement heading names consistently before shared-name collision check (`scripts/spec-semantic-lint.mjs`):**
   - Compare `prose(name, "<!---->")` (matching `formattingBlocks`'s `normalizeName` for scenario headings) when checking whether a requirement shares a name with a scenario (`formatted.has(normalizedName)`), eliminating the raw-vs-normalized mismatch on line 68 when a requirement heading contains an inline HTML comment.
3. **Pin unit regression tests & OpenSpec change artifacts (`skip_specs: true`):**
   - Add regression tests in `tests/openspec-metadata.test.mjs` verifying that:
     - `<!-- switch-normative: <name> -->` inside the requirement statement allows a normative keyword switch, whereas placing it only inside a `#### Scenario:` block is rejected.
     - A requirement heading with an inline HTML comment sharing its normalized name with a scenario still enforces independent block-local `drop-only` scoping.
   - Author `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-12`, `skip_specs: true`), `proposal.md` (with `github_issue`), `design.md`, and `tasks.md` (all `[x]`, numbered `1.1`, etc.) under `openspec/changes/spec-semantic-lint-w102-r1-scoping-polish-01m9mewkgd1nhr7wyqjt8x4fx6/`.

## Scope

1. `scripts/spec-semantic-lint.mjs`
2. `tests/openspec-metadata.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `checkModifiedSpecSemantics` and `check-candidate.mjs` checks, exit codes, and JSON output structure; `node scripts/check-candidate.mjs --base origin/main --json` MUST pass with `0` failures, `0` warnings, and `0` `headroomAlerts`.
- Keep `scripts/spec-semantic-lint.mjs` compact and zero-dependency; preserve the 75-file `tests/` inventory.
- Do NOT touch `openspec/specs/**`, `scripts/recursive-cleanup-check.mjs`, `skills/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, or `.github/workflows/**` (100% file-disjoint for parallel Wave 103).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

---
title: Change Brief — Support Delta-Preamble switch-normative Opt-Ins and Close Wave 103-C R1 Advisories
type: brief
project: ai-coding-agent-skills
slug: spec-semantic-lint-preamble-optins-and-w103-r1-polish
change_id: spec-semantic-lint-preamble-optins-and-w103-r1-polish-01m9mk2a50sep1dxx6axrebt9d
github_issue: "#788"
lane: now
status: active
stage: implementing
worktree_head: a8531c25f59eb2926b44e4f103638366718adc4e
next_action: Launch Wave 104-A Codex Driver in isolated worktree
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/spec-semantic-lint.mjs, tests/openspec-metadata.test.mjs
scope_specs: none
updated: 2026-12-12
---

# Change Brief: Support Delta-Preamble `switch-normative` Opt-Ins & Close Wave 103-C R1 Advisories

## Goal

Unblock `#783` (`openspec-normative-shall-completion`) cleanly without bloating archived `openspec/specs/` with permanent dead HTML comments, and close both Wave 103-C (`#784`) Claude Opus 5.5 R1 low-severity advisories in `scripts/spec-semantic-lint.mjs` (`6,100 B`):

1. **Accept `<!-- switch-normative: <name> -->` in the delta preamble above `## MODIFIED Requirements` (`scripts/spec-semantic-lint.mjs`):**
   - Verified in Wave 103 against `openspec 2.3.0`: HTML comments placed above `## MODIFIED Requirements` pass `openspec validate --all --strict` AND are completely stripped when `openspec archive` merges deltas into `openspec/specs/<capability>/spec.md` (`HAS_COMMENT=false`).
   - Allow `<!-- switch-normative: <name> -->` in **either** the delta preamble before the first `## ` heading (excluding fenced code blocks and inline backtick code spans) **or** the requirement's own statement block (`formatted.get(null)`), while continuing to **reject** annotations placed inside `#### Scenario:` blocks or inside code spans/fences.
   - This lets bulk normative shifts like `#783` (`openspec-integration`: 46 requirements) archive at `30,648 B` (`< 32,000 B`) with zero lingering `<!-- switch-normative: ... -->` comments inside `openspec/specs/`.
2. **Close both Wave 103-C (`#784`) R1 low-severity advisories (`scripts/spec-semantic-lint.mjs`):**
   - Remove the redundant `formatted.has(formattingName(name))` check from `sharedName` (scenario keys already pass through `formattingName` + trim, so `annotationName(scenario) === requirementName` covers it cleanly).
   - Preserve distinct scenario heading keys (rather than collapsing to comment-stripped `target`) in `drop-only` rejection messages and disambiguation when two scenarios in the same requirement differ only by an inline HTML comment.
3. **Add unit regression tests & OpenSpec change artifacts (`skip_specs: true`):**
   - Add regression tests in `tests/openspec-metadata.test.mjs` covering:
     - Delta-preamble `<!-- switch-normative: <name> -->` above `## MODIFIED Requirements` allows the normative switch (and verifies `projectSpec` omits preamble comments from projected output).
     - Preamble `<!-- switch-normative: <name> -->` inside a code span or fenced block, or for a different requirement name, is rejected.
     - Existing statement-block placement remains accepted and scenario-block placement remains rejected.
     - Two scenarios differing only by an inline HTML comment retain distinct diagnostic naming.
   - Author `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-12`, `skip_specs: true`), `proposal.md` (with `github_issue`), `design.md`, and `tasks.md` (all `[x]`) under `openspec/changes/spec-semantic-lint-preamble-optins-and-w103-r1-polish-01m9mk2a50sep1dxx6axrebt9d/`.

## Scope

1. `scripts/spec-semantic-lint.mjs`
2. `tests/openspec-metadata.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `checkModifiedSpecSemantics` and `check-candidate.mjs` checks, exit codes, and JSON output structure; `node scripts/check-candidate.mjs --base origin/main --json` MUST pass with `0` failures, `0` warnings, and `0` `headroomAlerts`.
- Keep `scripts/spec-semantic-lint.mjs` compact and zero-dependency; preserve the 75-file `tests/` inventory.
- Do NOT touch `openspec/specs/**`, `skills/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, or `.github/workflows/**`.

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

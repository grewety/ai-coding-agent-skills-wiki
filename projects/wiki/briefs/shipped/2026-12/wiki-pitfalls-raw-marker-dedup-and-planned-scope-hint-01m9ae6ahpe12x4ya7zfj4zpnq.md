---
title: Change Brief — Wiki Pitfalls Raw-Marker Boundary, Shipped Lookup Dedup, and Planned-Scope Hint
type: brief
project: wiki
slug: wiki-pitfalls-raw-marker-dedup-and-planned-scope-hint
change_id: wiki-pitfalls-raw-marker-dedup-and-planned-scope-hint-01m9ae6ahpe12x4ya7zfj4zpnq
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Driver implementing W23-C (wiki scripts + tests)
worktree_head: 36646e8d814562bdcc4a4fcff6c30ed0c909618b
track: loop-improvement
priority: 80
depends_on: none
scope_paths: scripts/wiki-overlap.mjs, scripts/wiki-wave-recap.mjs, scripts/wiki.test.mjs
scope_specs: none
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 45c617a
receipt_sha256: none
summary: "Test raw list-marker boundaries outside code fences, deduplicate shippedPitfallIds warnings across audit and prune, and clarify missing-scope readiness warnings (32/32 tests, Claude Opus 5.5 R1 approve)."
---

# Change Brief: Wiki Pitfalls Raw-Marker Boundary, Shipped Lookup Dedup, and Planned-Scope Hint

## Goal

Close the final three low-severity advisories from Wave 22-C independent Claude Opus 5.5 R2 review in `ai-coding-agent-skills-wiki`:

1. **Test list-marker interruption against raw lines outside fences (`scripts/wiki-wave-recap.mjs`):**
   - In `parsePitfallRules`, test ordered (`\d+[.)][ \t]`) and unordered (`[-+*][ \t]`) list-marker interruptions against the raw `line` (when outside fenced code blocks) rather than inline-code-stripped `visible`, so an unindented line consisting only of a list marker plus an inline code span (e.g., `2. \`[external]\`` or `- \`x\``) is never absorbed into the preceding rule as lazy continuation.
2. **Deduplicate `shippedPitfallIds` lookup across `auditPitfalls` and `planPitfallsPrune` (`scripts/wiki-wave-recap.mjs`):**
   - Allow `auditPitfalls` / `planPitfallsPrune` to reuse a single computed `shippedPitfallIds` set during a `wave-recap` / `wave-close` run so a malformed file in `briefs/shipped/` emits its diagnostic stderr warning once instead of twice.
3. **Clarify missing-scope readiness warning wording (`scripts/wiki-overlap.mjs`):**
   - Keep `lintNextBriefs` missing concrete `scope_paths` as a non-blocking readiness warning, and clarify the message so operators can immediately tell it flags either a typo or a planned new file not yet on disk.
4. **Unit tests (`scripts/wiki.test.mjs`):**
   - Add tests verifying code-span-only numbered/bullet lines end lazy continuation cleanly, malformed shipped-lane warnings emit once per `wave-recap` run, and clarified missing-scope readiness warning text matches cleanly.

## Problem Statement

Observed in Wave 22-C Claude Opus 5.5 R2 review (`8dbc3c8`):
- `markdownOutsideCode` strips inline code spans before `trimEnd()`, turning `2. \`[external]\`` into `2.` which no longer matches `\d+[.)][ \t]`.
- `shippedPitfallIds` ran independently inside both `auditPitfalls` and `planPitfallsPrune`, printing duplicate stderr warnings for a single malformed shipped brief.
- `has missing scope <name>` did not distinguish planned new files from typos in its advisory message.

## Scope

1. Update `scripts/wiki-wave-recap.mjs` (`parsePitfallRules` raw list-marker check outside code fences + shared/cached `shippedPitfallIds` across audit and prune).
2. Update `scripts/wiki-overlap.mjs` (`lintNextBriefs` warning wording).
3. Add unit tests in `scripts/wiki.test.mjs` covering all 3 behaviors (verified from both worktree CWD and external CWD).

## Hard Invariants

- Strictly preserves backward compatibility for `wave-plan`, `wave-recap`, `wave-close`, `overlap-check`, and `wiki-check`.
- Never removes `[external]` rules or rules linked to non-shipped briefs.
- Full `node --test scripts/*.test.mjs` (both worktree and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`).

## Done Looks Like

- `parsePitfallRules` separates code-span-only list items cleanly without breaking fenced-code comments.
- Malformed shipped-lane warnings fire once per `wave-recap` run, and `lintNextBriefs` emits clear typo-or-planned-file guidance.
- All `scripts/*.test.mjs` tests and `wiki-check.mjs --strict` pass cleanly.

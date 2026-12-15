---
title: Change Brief — Split Check-Candidate SAST Sink Module and Close Full-Span SAST Advisories
type: brief
project: ai-coding-agent-skills
slug: check-candidate-sink-module-split-and-full-span-sast
change_id: check-candidate-sink-module-split-and-full-span-sast-01m9nabn1fnth4cr6brszxmn5x
github_issue: 837
lane: shipped
status: shipped
stage: merged
prs: "839, 841"
worktree_head: 53051e7692199eeea6f132278ea5cd170bcb2715
next_action: "PR #839 merged at 53051e76; awaiting W114-B (#838) merge for batched Wave 114 archive"
track: loop-improvement
priority: 96
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/check-candidate-sinks.mjs, scripts/worktree-lifecycle.mjs, tests/check-candidate.test.mjs, tests/worktree-lifecycle.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 53051e76
receipt_sha256: none
summary: "Extracted SAST sink linting out of check-candidate.mjs (29.8 KB) into check-candidate-sinks.mjs (11.7 KB), closed full-span/destructured SAST advisories, and clarified worktree-lifecycle Windows swap comment (#837, PR #839, Archive #841)"
---

# Change Brief: Split `check-candidate` SAST Sink Module & Close Full-Span SAST Advisories

## Goal

Relieve the #1 largest script in the repository (`scripts/check-candidate.mjs`, now `39,481 B`) and close all three Wave 113-A Claude Opus 5.5 R1 advisories while remaining 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 114-B (`wiki-delivery-sync-top-scripts-pure-helper-split-01m9nabn3xebkh50hc3m7kp69a`):

1. **Extract SAST sink linting out of `scripts/check-candidate.mjs` into `scripts/check-candidate-sinks.mjs`:**
   - Move `lintScriptSinks` and its sink-scanning helpers (token/call scanning, dynamic-path/descriptor checks, `addedScriptLines` / `checkScriptSinks` helpers) into `scripts/check-candidate-sinks.mjs` so `scripts/check-candidate.mjs` drops comfortably below `30,000 B` (and `scripts/check-candidate-sinks.mjs` sits well below `20,000 B`), keeping 100% export/re-export compatibility (`lintScriptSinks` still exported from `scripts/check-candidate.mjs` for callers and tests).
2. **Close both Wave 113-A Opus 5.5 R1 SAST-parity advisories in `lintScriptSinks` (`scripts/check-candidate-sinks.mjs`):**
   - **Catch bare/destructured `writeFile(dynamic)` and renamed destructured opens on added lines in packaged `skills/**` scripts:** Track direct `import { writeFile, open, openSync } from "node:fs"` / `"node:fs/promises"` (including `as alias` and destructured `const { writeFile, openSync: o } = ...`) so newly added dynamic-path bare `writeFile(...)` or aliased `open`/`openSync` calls in `skills/**` fail locally in `<1s` (not only receiver-based `.writeFile(`), while keeping untouched `origin/main` baseline lines passing.
   - **Check added lines across the full call argument span:** Extend the added-line check for packaged `open`/`openSync`/`writeFile` calls to cover the full call argument list (up to the closing `)`) rather than stopping at the first comma, so multiline edits to later arguments (flags, options, data) on added lines are caught locally before PR push.
   - Add focused regression tests in `tests/check-candidate.test.mjs` covering (a) direct-import/destructured bare `writeFile(dynamic)` and renamed `openSync: o` on added lines failing `script_sast_sinks`, (b) multiline edit to a second argument of `open`/`writeFile` failing `script_sast_sinks`, (c) export parity of `lintScriptSinks` from both `scripts/check-candidate.mjs` and `scripts/check-candidate-sinks.mjs`, and (d) clean `origin/main` baseline staying at `0` failures.
3. **Close Wave 113-A Opus 5.5 R1 comment-accuracy advisory in `scripts/worktree-lifecycle.mjs`:**
   - Update the comment above `chmodSync(file, 0o666)` in `removeVerifiedWorktree` so it accurately explains that checking single-link regular-file metadata before `chmodSync` and rechecking `removalIdentity` afterward detects concurrent swaps rather than claiming atomic symlink-swap prevention.

## Scope

1. `scripts/check-candidate.mjs` (`39.5 KB -> <30 KB`)
2. `scripts/check-candidate-sinks.mjs` (new helper module, `<20 KB`)
3. `scripts/worktree-lifecycle.mjs` (comment precision update)
4. `tests/check-candidate.test.mjs`
5. `tests/worktree-lifecycle.test.mjs`
6. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/check-candidate-sink-module-split-and-full-span-sast-01m9nabn1fnth4cr6brszxmn5x/`

## Hard Invariants

- **STRICTLY DISJOINT FROM WAVE 114-B:** Do NOT touch `skills/**`, `packages/**`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/**`, `.claude-plugin/**`, `openspec/specs/**`, or packaging/delivery-operations tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/wiki-bootstrap-installers.test.mjs`, `tests/delivery-operations*.test.mjs`).
- Keep `scripts/check-candidate.mjs` `< 30,000 B`, `scripts/check-candidate-sinks.mjs` `< 20,000 B`, and `scripts/worktree-lifecycle.mjs` `< 35,000 B` with uniform 2-space indentation, cycle-free top-of-file ESM imports, and `node scripts/check-candidate.mjs --base origin/main --json` passing with `0` failures on both `origin/main` and the candidate diff.

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/worktree-lifecycle.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

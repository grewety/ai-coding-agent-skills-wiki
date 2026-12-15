---
title: Change Brief — Arrow/Label/Regex Sink Scoping Polish and AIR Extracted Helper Test Depth
type: brief
project: ai-coding-agent-skills
slug: sinks-arrow-label-regex-and-air-test-depth-polish
change_id: sinks-arrow-label-regex-and-air-test-depth-polish-01m9njnz8w5jy0f8grch74d7nm
github_issue: 862
prs: "865, 866"
lane: shipped
status: shipped
stage: finishing
next_action: "PR #865 open; waiting for Verify skills & Aikido checks to settle"
worktree_head: 7aa2784e57b58fc8d82b6e2fcfbc9a44988666ad
track: loop-improvement
priority: 96
depends_on: none
scope_paths: scripts/check-candidate-sinks.mjs, scripts/recursive-cleanup-check.mjs, tests/check-candidate.test.mjs, tests/review-candidate.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: daf6b89e715de667bab52d9c4cd7fe452cf51c5d
receipt_sha256: none
summary: "Closed all 4 Wave 118 Opus 5.5 low advisories (expression-bodied arrow boundary, labeled braceless loops, bare regex-literal ASI, direct legacyReplayResult/checkLocalFixBinding/checkCitationScope tests) and dropped check-candidate-sinks.mjs to 15,104 B"
---

# Change Brief: Arrow/Label/Regex Sink Scoping Polish & AIR Extracted Helper Test Depth

## Goal

Close all four Wave 118 Claude Opus 5.5 low advisories while building fresh byte headroom on `scripts/check-candidate-sinks.mjs` (currently `15,961 B` / `16,000 B`) and remaining 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 119-B (`openspec-delivery-top5-33kb-pure-helper-split-01m9njnzb1z2bq4e53bmw0gqfa`):

1. **Close both Wave 118-A Opus 5.5 R2 low advisories in `scripts/check-candidate-sinks.mjs` (and reclaim headroom via `scripts/recursive-cleanup-check.mjs` if needed, keeping `check-candidate-sinks.mjs` comfortably `< 15,600 B` and `recursive-cleanup-check.mjs` `< 21,000 B`):**
   - **Expression-bodied arrow function boundary (`scripts/check-candidate-sinks.mjs:50`):** Treat expression-bodied arrow functions (`const f = p => ...; const fs = require("fs");`) as a function boundary in `runtimeBindings` so `crossedFunction` skips same-scope TDZ exclusion for closures inside expression-bodied arrows referencing a later outer-scope runtime `fs` declaration.
   - **Labeled braceless loop bodies & bare regex-literal ASI (`scripts/check-candidate-sinks.mjs:125`):** Handle labeled braceless loop bodies (e.g., `for (const fs of l) outer: for (...) { } const { open: o } = fs; o(p);`) and statements ending in a bare regex literal (`/.../g` treated as expression-ending in the ASI heuristic) in `statementEnd` so loop scopes terminate accurately instead of swallowing following declarations.
   - **Proactive headroom:** Move pure statement-extent or callback-range helpers into `scripts/recursive-cleanup-check.mjs` (currently `19,065 B`) if needed so `scripts/check-candidate-sinks.mjs` drops comfortably below `15,600 B` (`>400 B` headroom below `16,000 B`).
   - Add focused regression tests in `tests/check-candidate.test.mjs` covering expression-bodied arrow closures, labeled braceless loops, bare regex-literal ASI termination, and clean `origin/main` baseline (`0` failures).
2. **Close both Wave 118-B Opus 5.5 R1 low test-depth advisories in `tests/review-candidate.test.mjs`:**
   - **Direct `legacyReplayResult` coverage (`tests/review-candidate.test.mjs:75`):** Exercise the `request.mode === "approach"` branch with `reconstructed.observed.phase === "complete"`, distinct `status` vs `reconstructed` objects, and the `rejection` passthrough directly (positive + negative assertions).
   - **Direct `checkLocalFixBinding` & `checkCitationScope` field-mismatch coverage (`tests/review-candidate.test.mjs:49`):** Populate non-undefined fixtures for `policy`, `fileAcceptance`, `authority`, `scope`, `acceptance`, `outcome`, `nonGoals`, `identity.inputs`, `parentDirectory`, and `base`, verifying positive passes AND targeted field-mismatch rejections (parent target, session-scoped policy, inputs, base, authority).

## Scope

1. `scripts/check-candidate-sinks.mjs` (`< 16,000 B`, target `< 15,600 B`)
2. `scripts/recursive-cleanup-check.mjs` (`< 21,000 B`, optional pure helper destination for headroom)
3. `tests/check-candidate.test.mjs`
4. `tests/review-candidate.test.mjs`
5. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/sinks-arrow-label-regex-and-air-test-depth-polish-01m9njnz8w5jy0f8grch74d7nm/`

## Hard Invariants

- **STRICTLY DISJOINT FROM WAVE 119-B:** Do NOT touch `skills/**`, `packages/**`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/**`, `.claude-plugin/**`, `openspec/specs/**`, or packaging/delivery tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`, `tests/skills.test.mjs`, `tests/delivery-*.test.mjs`, `tests/protected-finish.test.mjs`, `tests/operator-*.test.mjs`, `tests/low-touch-delivery.test.mjs`, `tests/item55-*.test.mjs`).
- Keep `scripts/check-candidate-sinks.mjs` `< 16,000 B` (target `< 15,600 B`) and `scripts/recursive-cleanup-check.mjs` `< 21,000 B`, uniform 2-space indentation, cycle-free top-of-file ESM imports, zero added dynamic-path FS/process sinks, and `node scripts/check-candidate.mjs --base origin/main --json` passing with `0` failures, `0` warnings, and `0` `headroomAlerts`.

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/review-candidate.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

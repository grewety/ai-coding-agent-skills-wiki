---
title: Change Brief — Close Wave 110-A R3 SAST Sink Parity, Contract Precision, and Error Stack Wrapping Advisories
type: brief
project: ai-coding-agent-skills
slug: w110-r3-sast-append-write-and-contract-precision-polish
change_id: w110-r3-sast-append-write-and-contract-precision-polish-01m9n36fzafpnw470wbejv67dt
github_issue: 822
prs: "824, 826"
lane: shipped
status: shipped
stage: merged
worktree_head: f4335cf41ab58898219db4f331d9eea202b75187
next_action: "Merged PR #824 at f4335cf4 (#822 CLOSED); awaiting PR #825 to batch archive PR"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/check-candidate-contracts.mjs, scripts/validate-openspec-metadata.mjs, tests/check-candidate.test.mjs, tests/openspec-metadata.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: f4335cf41ab58898219db4f331d9eea202b75187
receipt_sha256: none
summary: "Closed R3 SAST append/stream added-line parity, exact BigInt byte-limit contracts, and wrapped metadata error cause/stack (#822)"
---

# Change Brief: Close Wave 110-A R3 SAST Sink Parity, Contract Precision & Error Stack Wrapping Advisories

## Goal

Close all 3 concrete Wave 110-A Claude Opus 5.5 R3 advisories while remaining 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 111-B (`reviewer-top-monoliths-pure-helper-split-01m9n36g1868e67d6jg9mmzgab`):

1. **Close exempt root-script added-line SAST sink parity gap in `scripts/check-candidate.mjs` (`lintScriptSinks`):**
   - Currently, added/modified lines in exempt existing root scripts check only `skillSinkMethods` (7 sinks), skipping added dynamic-path `appendFile`, `appendFileSync`, and `createWriteStream` calls that non-exempt root scripts already catch via `sinkMethods`.
   - Extend the exempt existing root-script added-line check in `lintScriptSinks` to cover the full `sinkMethods` set (`appendFile`, `appendFileSync`, `createWriteStream` in addition to `readFile`, `readFileSync`, `writeFile`, `writeFileSync`, `open`, `openSync`, `createReadStream`), preserving clean `origin/main` behavior and existing `build-release-notes.mjs` / literal-path / numeric-descriptor exemptions.
   - Add focused regression tests in `tests/check-candidate.test.mjs` verifying that an added `appendFile(dynamicPath, ...)` or `createWriteStream(dynamicPath)` line in an exempt existing root script fails `script_sast_sinks` locally while untouched legacy lines remain exempt.
2. **Tighten decimal byte-limit tolerance in `scripts/check-candidate-contracts.mjs` (`checkAgentLimits`):**
   - Replace the overly loose fixed `1e-6` byte tolerance (which accepted imprecise non-exact literals like `"Warn at 0.04600000000001 megabytes."`) with a tight float-rounding tolerance (e.g., `expected * 1e-12` or exact decimal scaling / `Math.abs(scaled - expected) > 1e-9`) so genuine binary float representation noise on exact fractions (`"Warn at 0.046 megabytes."`, `"Fail above 0.05 megabytes."`, `"Fail above 48.828125KiB."`) passes while imprecise values (`"Warn at 0.04600000000001 megabytes."` or `"Warn at 0.046000001 megabytes."`) fail cleanly.
   - Update `tests/check-candidate.test.mjs` so `"Warn at 0.04600000000001 megabytes."` is tested as a rejection case while exact decimal/binary byte fractions remain passing.
3. **Preserve qualified `error.stack` & `cause` in `scripts/validate-openspec-metadata.mjs` (`readText`):**
   - Instead of mutating `error.message` in place (which leaves `error.stack` unqualified), wrap non-`ENOENT` `readClosed` / `decodeText` errors with `new Error(`${relative}: ${error.message}`, { cause: error })` (preserving `error.code` when present).
   - Update `tests/openspec-metadata.test.mjs` to verify both `error.message` and `error.stack` include the repository-relative path and `error.cause` preserves the underlying error.

## Scope

1. `scripts/check-candidate.mjs`
2. `scripts/check-candidate-contracts.mjs`
3. `scripts/validate-openspec-metadata.mjs`
4. `tests/check-candidate.test.mjs`
5. `tests/openspec-metadata.test.mjs`
6. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/w110-r3-sast-append-write-and-contract-precision-polish-01m9n36fzafpnw470wbejv67dt/`

## Hard Invariants

- **STRICTLY DISJOINT FROM WAVE 111-B:** Do NOT touch `skills/**`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/**`, `.claude-plugin/**`, `openspec/specs/**`, or packaging/reviewer tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/low-touch-review.test.mjs`, `tests/review-candidate.test.mjs`, `tests/review-direct-runtime.test.mjs`).
- Keep `scripts/check-candidate.mjs` (`38.3 KB`), `scripts/check-candidate-contracts.mjs` (`14.7 KB`), and `scripts/validate-openspec-metadata.mjs` (`12.4 KB`) well below `46,000 B` warn / `50,000 B` cap with uniform 2-space indentation.

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

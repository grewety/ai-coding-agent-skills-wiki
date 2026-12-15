---
title: Change Brief — Harden Check-Candidate Token-Scoped Exemption, Shared Sync/Async Read Coverage, and Retry Precedence
type: brief
project: ai-coding-agent-skills
slug: check-candidate-shared-read-coverage-and-comment-safe-exemption
change_id: check-candidate-shared-read-coverage-and-comment-safe-exemption-01m9jjjq7fy003wzfqefk75rvt
github_issue: 652
prs: "656, 657"
lane: shipped
status: shipped
stage: pr-checks
worktree_head: fc6d7dc411d204c26cdca9ac5703c1392ec9a3c1
next_action: "Watch PR #656 checks to settle and merge"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/recursive-cleanup-check.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 186b483b
receipt_sha256: none
summary: "Made releaseReadLine token-scoped and comment/template-safe, rejected unparenthesized unary +/- before ** in constantRetry with BigInt tests, and expanded shared-read test to guard sync readFileSync calls (Issue #652, PR #656 at 186b483b, Archive PR #657 at ae29f00a)."
---

# Change Brief: Harden Check-Candidate Token-Scoped Exemption, Shared Sync/Async Read Coverage, and Retry Precedence

## Goal

Close all 3 Wave 83-A (`#644` / PR `#649`) R1 low advisories cleanly while keeping `scripts/check-candidate.mjs < 44,500 B` and zero cold-worktree headroom alerts:

1. **Make `releaseReadLine` comment- and template-literal-safe (`scripts/check-candidate.mjs` — W83-A R1 low #2):**
   - Currently `releaseReadLine` locates the approved `scripts/build-release-notes.mjs` helper by raw line-text matching, so an earlier block comment or multi-line template literal containing the exact helper text would shift the exempted line onto the comment and falsely reject the real helper.
   - Match the approved `const readJson = async (file) => JSON.parse(await readFile(file, "utf8"));` declaration directly from the tokenized `scriptTokens` stream (preserving non-bypassability so a second declaration or differently shaped helper is still caught), and add a unit test in `tests/check-candidate.test.mjs` verifying that an earlier block comment / template literal containing the helper text does NOT shift the exemption while a second raw `readJson` declaration is still caught.
2. **Tighten `constantRetry` unary/exponentiation and BigInt handling (`scripts/recursive-cleanup-check.mjs` — W83-A R1 low #3):**
   - Reject unparenthesized unary `+/-` directly preceding `**` (e.g., `-2 ** 2`, `+2 ** 2`, which JavaScript rejects as a `SyntaxError`) cleanly in `constantRetry` and document BigInt/operator semantics concisely in code comments.
   - Add unit tests in `tests/check-candidate.test.mjs` covering `-2 ** 2`, `(-2) ** 2`, `-(2 ** 2)`, and BigInt arithmetic (`1n + 1n`).
3. **Close the sync-read blind spot in the shared-read regression test (`tests/check-candidate.test.mjs` — W83-A R1 low #1):**
   - Expand the shared-read regression test (`tests/check-candidate.test.mjs:308`) to also assert that `fs.readFileSync` is NOT called redundantly for `.mjs` scripts covered by `scriptReader` across `recursive_cleanup_retries`, `script_static_scope`, `script_sast_sinks`, and `export_host_paths`, proving single-read caching across both async and sync FS APIs.
4. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/check-candidate-shared-read-coverage-and-comment-safe-exemption-01m9jjjq7fy003wzfqefk75rvt/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/check-candidate.mjs`
2. `scripts/recursive-cleanup-check.mjs`
3. `tests/check-candidate.test.mjs`
4. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Zero external npm dependencies; zero Aikido SAST findings on `readFile`/`readFileSync`.
- `scripts/check-candidate.mjs` MUST stay strictly `< 44,500 B` (currently `43,744 B`, well below `49,500 B` cap), and `scripts/recursive-cleanup-check.mjs` well below `49,500 B` (currently `13,345 B`).
- Keep the single narrow exemption for the intentional async outer retry loop in `tests/agent-setup.test.mjs` and zero false positives across all current `scripts/*.mjs`.
- Preserve `main_spec_edits` non-archive guard behavior and zero cold-worktree `recursive_cleanup_retries` headroom alerts.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 84).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and `scripts/check-candidate.mjs < 44,500 B`.

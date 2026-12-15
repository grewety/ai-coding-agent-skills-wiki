---
title: Change Brief — Polish test-shard.test.mjs Diagnostics and Reclaim Extra Headroom
type: brief
project: ai-coding-agent-skills
slug: test-shard-test-diagnostic-polish-and-extra-headroom
change_id: test-shard-test-diagnostic-polish-and-extra-headroom-01m9k2zvrfy4xkw1xg9t74g0a7
github_issue: 701
prs: "705, 706"
lane: shipped
status: shipped
stage: pr-watch
worktree_head: d57a0418
next_action: "Waiting for PR #705 CI and Aikido checks to settle before squash merge"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: tests/test-shard.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 7fe01699
receipt_sha256: none
summary: "Trimmed tests/test-shard.test.mjs by 1,511 B (41,990 B -> 40,479 B, 4,021 B below ceiling), restored natural shard placement diagnostic phrasing, and restored independent expected TEST_SHARD_TIMINGS_MS JSON literal (Issue #701, PR #705 at 7fe01699, Archive PR #706 at e94a3101)."
---

# Change Brief: Polish `test-shard.test.mjs` Diagnostics and Reclaim Extra Headroom

## Goal

Close all 3 Wave 90-B R1 Claude Opus 5.5 low advisories on `tests/test-shard.test.mjs` (currently `41,990 B`, only `10 B` under `42,000 B`):

1. **Reclaim `>= 1,500 B` of additional byte headroom (`tests/test-shard.test.mjs < 40,500 B`):**
   - Consolidate remaining duplicated shard/replay setup boilerplate into crisp helpers/tables so `tests/test-shard.test.mjs` drops cleanly `< 40,500 B` (`>= 4,000 B` headroom below the `44,500 B` ceiling) without weakening any assertion, regex, layout fingerprint, or `fixture_duration_parity` check.
2. **Restore clear diagnostic wording on shard placement checks (W90-B R1 low #2):**
   - Update the placement failure message around line 330 so it reads `` `${file} should run on ${placement}` `` (matching the natural phrasing prior to Wave 90-B) while preserving identical assertion semantics.
3. **Restore independent expected `TEST_SHARD_TIMINGS_MS` literal in incomplete-timings test (W90-B R1 low #3):**
   - Around line 869, compare against an explicit independent expected `TEST_SHARD_TIMINGS_MS` JSON string rather than deriving expected output from the same input table/map, so table bugs cannot mask themselves.
4. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/test-shard-test-diagnostic-polish-and-extra-headroom-01m9k2zvrfy4xkw1xg9t74g0a7/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `tests/test-shard.test.mjs`
2. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Test-only change: `tests/test-shard.test.mjs` MUST drop `< 40,500 B` with zero weakened assertions, zero dropped test cases, and identical `fixture_duration_parity` pass.
- Do NOT touch `scripts/**`, `skills/**`, `tests/check-candidate.test.mjs`, `tests/pr-watch.test.mjs`, `tests/review-direct-runtime.test.mjs`, `docs/**`, `.claude-plugin/**`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 91).
- Zero external npm dependencies; do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and `tests/test-shard.test.mjs < 40,500 B`.

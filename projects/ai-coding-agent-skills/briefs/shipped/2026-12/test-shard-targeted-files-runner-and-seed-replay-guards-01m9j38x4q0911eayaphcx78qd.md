---
title: Change Brief — Add Targeted-Files Private Runner Mode and Seed/Replay Guards to test-shard
type: brief
project: ai-coding-agent-skills
slug: test-shard-targeted-files-runner-and-seed-replay-guards
change_id: test-shard-targeted-files-runner-and-seed-replay-guards-01m9j38x4q0911eayaphcx78qd
github_issue: 602
lane: shipped
status: shipped
stage: implementing
worktree_head: e42ecc00
next_action: Driver W77-A implementing --files runner, seed/replay guards, and spec delta in worktree
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/test-shard.mjs, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 84f5ce5e
receipt_sha256: 1a674380
prs: "605, 608"
summary: "Added --files/--file targeted private-runner mode in scripts/test-shard.mjs, validated blacksmithWindowsSeedGroups against win32/6 hotspot rules, exported pure assertBlacksmithWindowsReplayConfig, and synced native-test-scheduling spec at 38,245 B (Issue #602, PR #605 at 84f5ce5e, Archive PR #608 at 1a674380)"
---

# Change Brief: Add Targeted-Files Private Runner Mode and Seed/Replay Guards to test-shard

## Goal

Eliminate the `+6–10 m` Windows Driver verification rework observed on Wave 76-B (`#596`) and Wave 76-C (`#597`) — where running `node --test <suites...>` directly under `%TEMP%` failed Windows owner-private `privatePath()` directory-custody checks until Drivers re-invoked tests through the repository's private-fixture runner — and close both Wave 76-A (`#595`) R1 low advisory findings:

1. **Add targeted-file execution mode (`--files <file1,file2,...>` or repeatable `--file <name>`) to `scripts/test-shard.mjs`:**
   - Allow Drivers and developers to run a specific subset of discovered `tests/*.test.mjs` files through `runTestFiles(filenames, [], { timings: true })` (which provisions owner-private fixture temp directories on Windows and emits deterministic per-file wall-time summaries), accepting basename or `tests/<name>` forms, rejecting unknown/duplicate/empty filenames or mixing `--shard` with `--files` cleanly with nonzero exit, and supporting `--list` / `--json` dry-run inspection without running tests.
2. **Close Wave 76-A R1 low finding #1 (`scripts/test-shard.mjs:214`):**
   - Validate every group in `blacksmithWindowsSeedGroups` against the `win32/6` `separate` hotspot groups (pairwise eligibility check) before placing seed bins, throwing a descriptive `Error` if a future hotspot rule conflicts with a seed group instead of silently carrying an unrepairable seed violation into refinement.
3. **Close Wave 76-A R1 low finding #2 (`tests/test-shard.test.mjs:398`):**
   - Export a pure validator helper (e.g., `assertBlacksmithWindowsReplayConfig(runs, ceilings)`) from `scripts/test-shard.mjs` and test run-count mismatch rejection directly against that pure helper in `tests/test-shard.test.mjs` instead of mutating and restoring the shared `blacksmithWindows.runs` JSON module instance.
4. **Author concise OpenSpec spec delta for `openspec/specs/native-test-scheduling/spec.md` (`skip_specs` omitted / `false`):**
   - Document `--files` targeted execution through the private-fixture runner and seed-group hotspot validation while keeping projected `openspec/specs/native-test-scheduling/spec.md` strictly `<= 38,500 B` (currently `38,089 B` — tighten redundant wording inside the modified requirement if needed so projected size stays `<= 38,500 B`).

## Scope

1. `scripts/test-shard.mjs`
2. `tests/test-shard.test.mjs`
3. OpenSpec change artifacts including `specs/native-test-scheduling/spec.md` delta (`skip_specs` omitted / `false`)

## Hard Invariants

- All sharded layouts (`win32/6`, `win32/8`, `darwin/2`, `darwin/4`) MUST remain 100% identical to `main`, deterministic, disjoint, and cover all 75 test files with 0 drops/duplicates.
- Both `hostedWindowsSixShardCeilings` and `blacksmithWindowsReplayCeilings` MUST remain exported, deeply frozen, and pinned via `assert.deepEqual` in `tests/test-shard.test.mjs`.
- Projected `openspec/specs/native-test-scheduling/spec.md` MUST stay `<= 38,500 B` (strictly `< 40,000 B`), and `scripts/test-shard.mjs` well below `49,500 B`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `skills/**`, `.github/workflows/**`, or any test file outside `tests/test-shard.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 77).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and projected `native-test-scheduling/spec.md <= 38,500 B`.

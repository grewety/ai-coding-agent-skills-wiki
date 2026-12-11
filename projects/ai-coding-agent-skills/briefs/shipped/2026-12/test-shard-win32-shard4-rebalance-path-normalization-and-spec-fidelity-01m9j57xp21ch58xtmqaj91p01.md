---
title: Change Brief — Rebalance win32/6 Shard 4/6 Tail, Normalize ./tests/ Targeted Paths, and Restore Normative Spec Clauses
type: brief
project: ai-coding-agent-skills
slug: test-shard-win32-shard4-rebalance-path-normalization-and-spec-fidelity
change_id: test-shard-win32-shard4-rebalance-path-normalization-and-spec-fidelity-01m9j57xp21ch58xtmqaj91p01
github_issue: 609
lane: shipped
status: shipped
stage: implementing
next_action: Driver W78-A implementing Shard 4/6 rebalance, ./tests/ normalization, and spec fidelity
worktree_head: 1a674380f9285f19dc1901d11685fb24ed7cd458
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/test-shard.mjs, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 7a3470cf0a4f72af1308ec1e9bd003a6a214dcf2
receipt_sha256: none
prs: "613, 615"
summary: "Rebalanced win32/6 Shard 4/6 onto 5/6, normalized ./tests/ and .\\tests\\ targeted paths, verified shipped seed groups, and restored RFC 2119 SHALL + scenario clauses in native-test-scheduling (38,235 B)"
---

# Change Brief: Rebalance win32/6 Shard 4/6 Tail, Normalize ./tests/ Targeted Paths, and Restore Normative Spec Clauses

## Goal

Eliminate the remaining `+24–30 s` Blacksmith Windows (`win32/6`) Shard `4/6` tail skew observed across all 3 live Wave 77 PR CI runs (`48747392081`, `48747981822`, `48748539911` — where `4/6` was consistently slowest at `148 s` median: `148 s`, `141 s`, `155 s`, while `5/6` ran `118 s` median: `128 s`, `118 s`, `116 s`, and `6/6` ran `124 s` median: `124 s`, `110 s`, `134 s`) and close all 3 Wave 77-A (`#602`) R1 low advisory findings:

1. **Rebalance `win32/6` Shard `4/6` tail onto underloaded Shard `5/6` in `scripts/test-shard.mjs`:**
   - Add a targeted `win32/6` hotspot separation rule (and/or seed adjustment validated by `assertBlacksmithWindowsSeedGroups`) so Shard `4/6`'s stacked heavy subprocess suites (such as `item55-pr-fix-lineage-task-guided.test.mjs`, `item55-finish-credits.test.mjs`, `delivery-operations-supervisor.test.mjs`, `implementer-claims.test.mjs`, `local-profile-installation.test.mjs`) shed heavy work onto underloaded `5/6` while preserving all existing `win32/6` hotspot rules, `hostedWindowsSixShardCeilings`, and `blacksmithWindowsReplayCeilings`, and keeping `win32/8`, `darwin/2`, and `darwin/4` layouts 100% identical to `main`.
2. **Close Wave 77-A R1 low finding #3 (`scripts/test-shard.mjs:424`):**
   - Normalize optional leading `./` (and `.\`) prefixes before `tests/` in `--files` / `--file` targeted-file normalization (for example `./tests/test-shard.test.mjs` and `.\tests\test-shard.test.mjs`), while continuing to reject unknown, duplicate, empty, or path-traversal names strictly against the discovered `tests/*.test.mjs` inventory.
3. **Close Wave 77-A R1 low finding #2 (`tests/test-shard.test.mjs:416`):**
   - Export `blacksmithWindowsSeedGroups` (or a dedicated verifier) if needed and add a direct unit assertion in `tests/test-shard.test.mjs` proving that the shipped `blacksmithWindowsSeedGroups` satisfy `assertBlacksmithWindowsSeedGroups` against the `win32/6` hotspot rules, alongside unit tests for `./tests/` and `.\tests\` targeted-file normalization and the new Shard `4/6` separation rule.
4. **Close Wave 77-A R1 low finding #1 (`openspec/specs/native-test-scheduling/spec.md`):**
   - Restore strict RFC 2119 `SHALL` normative wording on every sentence in the `Measured shard file durations` requirement and restore both dropped scenario clauses (`the runner returns the test exit status` on interrupted telemetry and `emits the final TEST_SHARD_TIMINGS_MS summary` on full macOS CI timings) plus document `./tests/` normalization and the Shard `4/6` separation cleanly, keeping projected `openspec/specs/native-test-scheduling/spec.md` strictly `<= 38,500 B` (currently `38,245 B` — tighten redundant non-normative phrasing elsewhere in the modified requirement without dropping any `SHALL` or scenario clause).

## Scope

1. `scripts/test-shard.mjs`
2. `tests/test-shard.test.mjs`
3. OpenSpec change artifacts including `specs/native-test-scheduling/spec.md` delta (`skip_specs` omitted / `false`)

## Hard Invariants

- All layouts (`win32/6`, `win32/8`, `darwin/2`, `darwin/4`) MUST remain 100% deterministic, disjoint, and cover all 75 test files with 0 drops/duplicates.
- `win32/8`, `darwin/2`, and `darwin/4` layouts MUST remain 100% unchanged from `main`.
- Both `hostedWindowsSixShardCeilings` and `blacksmithWindowsReplayCeilings` MUST remain exported, deeply frozen, pinned via `assert.deepEqual`, and satisfied by the layout.
- Projected `openspec/specs/native-test-scheduling/spec.md` MUST stay `<= 38,500 B` (strictly `< 40,000 B`), and `scripts/test-shard.mjs` well below `49,500 B`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `scripts/build-distribution.mjs`, `scripts/build-well-known-skills.mjs`, `scripts/check-candidate.mjs`, `scripts/install-local-skills.mjs`, `scripts/worktree-lifecycle.mjs`, `tests/agent-setup.test.mjs`, `skills/**`, or `.github/workflows/**` (100% file-disjoint for 3-Driver parallel Wave 78).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,./tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and projected `native-test-scheduling/spec.md <= 38,500 B`.

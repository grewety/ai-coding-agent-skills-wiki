---
title: Change Brief — Rebalance Blacksmith Windows 6-Shard Layout and Separate Protected Finish from Delivery Runtime
type: brief
project: ai-coding-agent-skills
slug: blacksmith-windows-six-shard-rebalance-and-protected-finish-separation
change_id: blacksmith-windows-six-shard-rebalance-and-protected-finish-separation-01m9hypjms8z5g3bxgj01vw381
github_issue: 588
prs: "591, 594"
lane: shipped
status: shipped
stage: implementing
worktree_head: 3646731865348824fb85d57e049fb4b6cf854a8a
next_action: Driver W75-A implementing win32/6 rebalance & protected-finish separation
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/test-shard.mjs, tests/test-shard.test.mjs
scope_specs: native-test-scheduling
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: e7391d09
receipt_sha256: none
summary: "Separated protected-finish and delivery-runtime on win32/6 and rebalanced Blacksmith Windows 6-shard layout, cutting live Shard 6/6 from 163-169s to 117s median across 5 runs (Issue #588, PR #591 at e7391d09, Archive PR #594 at f5ce462d)"
---

# Change Brief: Rebalance Blacksmith Windows 6-Shard Layout and Separate Protected Finish from Delivery Runtime

## Goal

Eliminate the new Blacksmith CI critical path on Windows (`win32/6`) observed across live Wave 74 runs after macOS `darwin/2` dropped to `109–131 s` (run `48730759989`: `3/6` `113 s` vs `4/6` `149 s`, `5/6` `148 s`, `6/6` `142 s`; run `48731491241`: `3/6` `98 s` vs `6/6` `169 s`; run `48732054208`: `3/6` `108 s` vs `6/6` `163 s`; run `48732546094`: `3/6` `98 s` vs `4/6` `139 s` — a persistent `+41–71 s` spread where Shard `6/6` currently carries `181.7 s` modeled sum and packs BOTH `delivery-runtime.test.mjs` (`50.2 s`) and `protected-finish.test.mjs` (`49.9 s`) onto the same shard even though `win32/8` separates them):

1. **Separate `protected-finish.test.mjs` from `delivery-runtime.test.mjs` on `win32/6` and rebalance the 6 Blacksmith Windows shards in `scripts/test-shard.mjs`:**
   - Update `win32/6` hotspot separation / balancing in `scripts/test-shard.mjs` so `protected-finish.test.mjs` and `delivery-runtime.test.mjs` occupy different shards on `win32/6` (matching `win32/8`'s existing hotspot rule) while keeping all existing `win32/6` hotspot rules and hosted `win32/6` replay ceilings (`hostedWindowsSixShardCeilings`: `[[197_234, 394_402], [197_604, 394_843], [186_163, 371_190]]`) satisfied.
   - Tighten the modeled Blacksmith `win32/6` per-shard sum balance across all 6 shards (eliminating the `181.7 s` vs `168.3 s` / `172.3 s` imbalance so every shard stays tightly balanced, e.g. `<= 177 s` median sum with load ratio `<= 1.03`), targeting live Blacksmith Windows shards `<= ~140 s`, without altering `win32/8`, `darwin/2`, or `darwin/4` assignments or ceilings.
2. **Add independent regression assertions in `tests/test-shard.test.mjs`:**
   - Assert independently of the scheduler's tables that `protected-finish.test.mjs` and `delivery-runtime.test.mjs` occupy distinct shards on `win32/6`, assert the tightened Blacksmith `win32/6` summed-work + peak balance bounds, and preserve the pinned `assert.deepEqual(hostedWindowsSixShardCeilings, ...)` and all `win32/8`, `darwin/2`, and `darwin/4` assertions unchanged.
3. **Author an OpenSpec spec delta for `openspec/specs/native-test-scheduling/spec.md` (`skip_specs` omitted / `false`):**
   - Update `openspec/specs/native-test-scheduling/spec.md` to record the `win32/6` `protected-finish` vs `delivery-runtime` separation and tightened Blacksmith six-shard Windows balance ceiling, keeping projected `openspec/specs/native-test-scheduling/spec.md` strictly `<= 38,500 B` (currently `37,281 B`).

## Scope

1. `scripts/test-shard.mjs`
2. `tests/test-shard.test.mjs`
3. OpenSpec change artifacts including `specs/native-test-scheduling/spec.md` delta (`skip_specs` omitted / `false`)

## Hard Invariants

- All layouts (`win32/6`, `win32/8`, `darwin/2`, `darwin/4`) MUST remain 100% deterministic, disjoint, and cover all 75 test files with 0 drops/duplicates.
- `win32/8`, `darwin/2`, and `darwin/4` assignments and ceilings MUST remain 100% unchanged.
- Hosted `win32/6` replay ceilings (`hostedWindowsSixShardCeilings`) MUST remain satisfied and pinned via `assert.deepEqual`.
- Projected `openspec/specs/native-test-scheduling/spec.md` MUST stay `<= 38,500 B` (strictly `< 40,000 B`), and `scripts/test-shard.mjs` well below `49,500 B`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `.github/workflows/**`, `skills/**`, `tests/test-shards.mjs`, `tests/pr-watch.test.mjs`, `tests/delivery-preflight.test.mjs`, `tests/herdr-lifecycle-watch.test.mjs`, `tests/git-fixture-template.mjs`, `tests/delivery-runtime-setup.mjs`, or `tests/implementer-runtime-fixtures.mjs` (100% file-disjoint for 3-Driver parallel Wave 75).

## Done Looks Like

- `node --test tests/test-shard.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, projected `native-test-scheduling/spec.md` `<= 38,500 B`, and live Blacksmith Windows `win32/6` peak drops toward `<= ~140 s`.

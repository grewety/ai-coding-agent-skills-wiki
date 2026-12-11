---
title: Change Brief — Pin Win32 Max Shard Sum and Harden Non-Mutating Shard 5 Stability Tests
type: brief
project: ai-coding-agent-skills
slug: test-shard-non-tautological-stability-and-max-sum-pin
change_id: test-shard-non-tautological-stability-and-max-sum-pin-01m9jmppesr8wd36tw1a5ez73s
github_issue: 659
lane: shipped
status: shipped
stage: implementing
worktree_head: ae29f00aa1e5ec53869b2866a209b87a955bcb3f
next_action: Driver W85-C implementing non-mutating Shard 5 stability tests and win32/6 176,800 ms max sum pin
track: loop-improvement
priority: 90
depends_on: none
scope_paths: scripts/test-shard.mjs, tests/test-shard.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: d9bb3c86
receipt_sha256: none
prs: "662, 664"
summary: "Hardened non-mutating Shard 5/6 perturbation stability tests with isolated blacksmithWindowsWeights override and pinned win32/6 176,800 ms max sum ceiling"
---

# Change Brief: Pin Win32 Max Shard Sum and Harden Non-Mutating Shard 5 Stability Tests

## Goal

Close both Wave 84-A (`#651` / PR `#655`) R1 low advisories (#1 and #2) and verify `win32/6` Shard `6/6` (`171s` on `#655`) / Shard `1/6` (`167s` on `#656`) headroom:

1. **Harden the Shard `5/6` stability regression without mutating the imported JSON singleton (`scripts/test-shard.mjs`, `tests/test-shard.test.mjs` — W84-A R1 low #1):**
   - Replace in-place mutation of the imported `fixture-durations.json` object in `tests/test-shard.test.mjs` with an isolated weight-map copy (supporting an optional weights override or pure helper cleanly) and test non-tautological Shard `5/6` placement stability across broader unrelated light-suite weight perturbations (`±250 ms`, `±1,000 ms`, `±2,500 ms`) while verifying zero side effects on subsequent calls.
2. **Pin the Wave 84-A `176,800 ms` `win32/6` max shard sum ceiling (`tests/test-shard.test.mjs` — W84-A R1 low #2):**
   - Explicitly assert the tightened `win32/6` modeled max shard sum (`<= 176,800 ms`) in `tests/test-shard.test.mjs` (instead of relying only on the older `177,000 ms` cap) so the Wave 84-A `publishing.test.mjs` Shard `4/6` refinement cannot silently regress.
   - Audit current `win32/6` modeled Shard `1/6` and Shard `6/6` weights against Wave 84 live Blacksmith wall times (`131s–167s` on Shard `1/6`, `153s–171s` on Shard `6/6`); if a clean, spec-preserving refinement further narrows spread without breaking any ceiling or hotspot separation, apply and pin it, otherwise keep the `ae29f00a` seed layout intact.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/test-shard-non-tautological-stability-and-max-sum-pin-01m9jmppesr8wd36tw1a5ez73s/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/test-shard.mjs`
2. `tests/test-shard.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- `win32/8`, `darwin/2`, and `darwin/4` layouts MUST remain 100% identical to `main` (`ae29f00a`); all 75 test files covered with zero drops or duplicates.
- All existing `openspec/specs/native-test-scheduling/spec.md` invariants, `hostedWindowsSixShardCeilings`, `blacksmithWindowsReplayCeilings`, and hotspot separations MUST remain 100% satisfied without editing `openspec/specs/native-test-scheduling/spec.md` (`37,707 B`).
- `scripts/test-shard.mjs` MUST stay well below `49,500 B` (currently `27,042 B`).
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `skills/**`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 85).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and zero `headroomAlerts`.

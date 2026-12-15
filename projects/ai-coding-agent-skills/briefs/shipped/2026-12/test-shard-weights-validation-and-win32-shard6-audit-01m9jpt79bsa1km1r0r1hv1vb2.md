---
title: Change Brief — Validate blacksmithWindowsWeights Override and Audit win32/6 Shard 6 Tail
type: brief
project: ai-coding-agent-skills
slug: test-shard-weights-validation-and-win32-shard6-audit
change_id: test-shard-weights-validation-and-win32-shard6-audit-01m9jpt79bsa1km1r0r1hv1vb2
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/667
lane: shipped
status: shipped
stage: archive-queued
prs: "669, 671"
summary: Validate blacksmithWindowsWeights Override and Audit win32/6 Shard 6 Tail
worktree_head: 63b5414b56650e993951b1c5513e36f6e4374703
next_action: "Merged PR #669 at 63b5414b and retired worktree; queued for batched Wave 86 archive PR"
track: loop-improvement
priority: 90
depends_on: none
scope_paths: scripts/test-shard.mjs, tests/test-shard.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 63b5414b
receipt_sha256: none
---

# Change Brief: Validate `blacksmithWindowsWeights` Override and Audit `win32/6` Shard 6 Tail

## Goal

Close Wave 85-C (`#659` / PR `#662`) R1 low advisory #1 and verify `win32/6` Shard `6/6` tail variance observed on Wave 85 Blacksmith CI:

1. **Add strict input validation for `blacksmithWindowsWeights` (`scripts/test-shard.mjs`, `tests/test-shard.test.mjs` — W85-C R1 low #1):**
   - Reject any `blacksmithWindowsWeights` override that is not a `Map` or iterable of `[nonEmptyString, finiteNonNegativeNumber]` entries (matching the validation discipline of `blacksmithWindowsHotspots`) with a clear `TypeError` or `RangeError` message rather than failing with a generic `"not iterable"` error or silently passing negative/`NaN` weights into placement and scoring.
   - Add deterministic unit tests in `tests/test-shard.test.mjs` covering plain-object rejection, non-string key rejection, negative/`NaN`/`Infinity` weight rejection, and valid `Map` + entry-array acceptance.
2. **Audit `win32/6` Shard `6/6` tail variance against Wave 85 Blacksmith runs (`tests/test-shard.test.mjs`):**
   - Wave 85 live Blacksmith `win32/6` timings showed strong balance on PR `#663` (`131s–150s`, 19s spread) and PR `#662` (`131s–168s`), with one `180s` Shard `6/6` tail on PR `#661` (`117s–180s`). Audit whether any safe, spec-preserving refinement reduces Shard `6/6` tail risk without breaking `<= 176,800 ms` max sum or hotspot separation; if the current `d9bb3c86` seed layout is already optimal, document the finding in `design.md` and keep the layout intact.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/test-shard-weights-validation-and-win32-shard6-audit-01m9jpt79bsa1km1r0r1hv1vb2/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/test-shard.mjs`
2. `tests/test-shard.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- `win32/8`, `darwin/2`, and `darwin/4` layouts MUST remain 100% identical to `main` (`b31ba4e1`); all 75 test files covered with zero drops or duplicates.
- All existing `openspec/specs/native-test-scheduling/spec.md` invariants, `hostedWindowsSixShardCeilings`, `blacksmithWindowsReplayCeilings`, `<= 176,800 ms` max shard sum pin, and hotspot separations MUST remain 100% satisfied without editing `openspec/specs/native-test-scheduling/spec.md` (`37,707 B`).
- `scripts/test-shard.mjs` MUST stay well below `49,500 B` (currently `27,386 B`).
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `skills/**`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 86).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and zero `headroomAlerts`.

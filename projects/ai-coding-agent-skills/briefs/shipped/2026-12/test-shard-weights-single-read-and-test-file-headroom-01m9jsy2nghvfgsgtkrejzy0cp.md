---
title: Change Brief — Single-Read Blacksmith Weights Validation and Reclaim test-shard.test.mjs Headroom
type: brief
project: ai-coding-agent-skills
slug: test-shard-weights-single-read-and-test-file-headroom
change_id: test-shard-weights-single-read-and-test-file-headroom-01m9jsy2nghvfgsgtkrejzy0cp
github_issue: 673
lane: shipped
status: shipped
stage: merged
prs: "#676, #678"
worktree_head: 4086f4f90bfb977ffa4ba9d0da62bc3184299415
next_action: "PR #676 merged at 4086f4f9; awaiting W87-A and Wave 87 batched archive PR"
track: loop-improvement
priority: 90
depends_on: none
scope_paths: scripts/test-shard.mjs, tests/test-shard.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 4086f4f90bfb977ffa4ba9d0da62bc3184299415
receipt_sha256: none
summary: "Eliminated double-index reads during blacksmithWindowsWeights validation with getter-backed regression test and reclaimed 3,054 B on tests/test-shard.test.mjs (49,478 B -> 46,424 B, 79 tests, 4 layouts 100% identical; #673, PR #676, Archive PR #678 at d0a015b7)"
---

# Change Brief: Single-Read Blacksmith Weights Validation and Reclaim `test-shard.test.mjs` Headroom

## Goal

Close Wave 86-C (`#667` / PR `#669`) R1 low advisories #2 and #3 cleanly:

1. **Eliminate double-index reads in `blacksmithWindowsWeights` validation (`scripts/test-shard.mjs`, `tests/test-shard.test.mjs` — W86-C R1 low #2):**
   - Destructure each validated entry once into local `[key, weight]` bindings before checking key and weight types/bounds so getter-backed arrays cannot return different values between validation and insertion.
   - Add a deterministic regression test in `tests/test-shard.test.mjs` using a getter-backed entry array confirming each index is read once and validated consistently.
2. **Reclaim `>= 3 KB` headroom in `tests/test-shard.test.mjs` (`tests/test-shard.test.mjs` — W86-C R1 low #3):**
   - On `f1c4603c`, `tests/test-shard.test.mjs` is `49,478 B` (only `22 B` under `49,500 B`).
   - Consolidate repetitive fixture/assertion boilerplate inside `tests/test-shard.test.mjs` using concise local helper functions without dropping any test case, assertion, layout fingerprint, or ceiling check so `tests/test-shard.test.mjs` drops `< 46,500 B`.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/test-shard-weights-single-read-and-test-file-headroom-01m9jsy2nghvfgsgtkrejzy0cp/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/test-shard.mjs`
2. `tests/test-shard.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- `win32/6`, `win32/8`, `darwin/2`, and `darwin/4` layouts MUST remain 100% identical to `main` (`f1c4603c`); all 75 test files covered with zero drops or duplicates.
- All existing `openspec/specs/native-test-scheduling/spec.md` invariants, ceilings, and hotspot separations MUST remain 100% satisfied without editing `openspec/specs/native-test-scheduling/spec.md`.
- `tests/test-shard.test.mjs` MUST drop `< 46,500 B` while preserving all test cases and assertions; `scripts/test-shard.mjs` MUST stay well below `49,500 B`.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/run-readonly-review.mjs`, `scripts/readonly-review-env.mjs`, `tests/run-readonly-review.test.mjs`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 87).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/test-shard.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and `tests/test-shard.test.mjs < 46,500 B`.

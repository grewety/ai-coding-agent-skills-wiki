---
title: Change Brief — Add Positive Control and Sync-API Coverage for Check-Candidate Shared-Read Test
type: brief
project: ai-coding-agent-skills
slug: check-candidate-sync-read-mock-positive-control
change_id: check-candidate-sync-read-mock-positive-control-01m9jmpphg842bn2bvzaj3pnh9
github_issue: 674
lane: shipped
status: shipped
stage: merged
prs: "#675, #678"
worktree_head: ffd1ba1ec253e75711e1c2577df315c093a44d5d
next_action: "PR #675 merged at ffd1ba1e; awaiting Wave 87 batched archive PR"
track: loop-improvement
priority: 80
depends_on: none
scope_paths: tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: ffd1ba1ec253e75711e1c2577df315c093a44d5d
receipt_sha256: none
summary: "Added explicit positive control to fs.readFileSync mock and guarded fs.openSync/readSync/closeSync against redundant cached script reads in tests/check-candidate.test.mjs while leaving scripts/check-candidate.mjs untouched at 44,054 B (#674, PR #675, Archive PR #678 at d0a015b7)"
---

# Change Brief: Add Positive Control and Sync-API Coverage for Check-Candidate Shared-Read Test

## Goal

Close Wave 84-B (`#652` / PR `#656`) R1 low advisory #1 cleanly without inflating `scripts/check-candidate.mjs`:

1. **Add a positive control to the synchronous-read mock in `tests/check-candidate.test.mjs` (W84-B R1 low #1):**
   - Currently the shared-read regression test (`tests/check-candidate.test.mjs:329`) asserts zero `readFileSync` calls for fixture `.mjs` scripts without proving that the `fs.readFileSync` mock actually intercepts synchronous reads performed by `check-candidate.mjs` (and omits `openSync`/`readSync`).
   - Add an explicit positive control (asserting the mock intercepts at least one expected synchronous read or controlled fixture probe) alongside guarding `openSync`/`readSync` against redundant reads of scripts already cached by `scriptReader`.
2. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/check-candidate-sync-read-mock-positive-control-01m9jmpphg842bn2bvzaj3pnh9/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `tests/check-candidate.test.mjs`
2. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Zero external npm dependencies; zero changes to `scripts/check-candidate.mjs` (remains `44,054 B < 44,500 B`).
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/**`.

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and zero `headroomAlerts`.

---
title: Change Brief — Enforce Readonly-Review Candidate-Base Parity, Scope Subtest Mocks, and Polish Worktree Recovery Hints
type: brief
project: ai-coding-agent-skills
slug: readonly-review-subtest-mock-scoping-and-base-mismatch-check
change_id: readonly-review-subtest-mock-scoping-and-base-mismatch-check-01m9jjjq9r0yqz35txzhmxr5pw
github_issue: 653
prs: "654, 657"
lane: shipped
status: shipped
stage: awaiting-archive
worktree_head: 6f31c24b0975f55db4bcc33cc5a71f4ec72487bd
next_action: "Batched Wave 84 archive PR after #655 and #656 merge"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/run-readonly-review.mjs, tests/run-readonly-review.test.mjs, scripts/worktree-lifecycle.mjs, tests/worktree-lifecycle.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 6f31c24b
receipt_sha256: none
summary: "Enforced --check-candidate repository.base SHA parity in run-readonly-review.mjs, scoped observeAncestryArgs subtest mocks to st.mock.fn, and polished cross-platform worktree retire recovery hints with unreadable-primary test (Issue #653, PR #654 at 6f31c24b, Archive PR #657 at ae29f00a)."
---

# Change Brief: Enforce Readonly-Review Candidate-Base Parity, Scope Subtest Mocks, and Polish Worktree Recovery Hints

## Goal

Eliminate the `--check-candidate` base-mismatch coverage limitation observed during Wave 83-A R1 review and close both Wave 83-C (`#646` / PR `#647`) R1 low advisories cleanly:

1. **Reject mismatched `--check-candidate` repository base in `run-readonly-review.mjs` (`scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`):**
   - During Wave 83-A R1 review, `check-candidate.json` had been captured against a newer `origin/main` (`71c512fb`) after a sibling PR merged while `run-readonly-review.mjs` reviewed against the exact pre-rebase base (`0bde4a12`), causing the independent reviewer to record a base-mismatch coverage limitation.
   - When `--check-candidate <path>` is supplied and its parsed `checks` array contains a `repository` entry with a 40-char `base` commit SHA, verify that it matches the resolved `--base` commit SHA (failing closed with a clear diagnostic message naming both SHAs if they differ), with deterministic unit tests in `tests/run-readonly-review.test.mjs` covering matching base, mismatched base, and absent `repository.base`.
2. **Scope the throwing-observer subtest mocks properly (`tests/run-readonly-review.test.mjs` — W83-C R1 low #1):**
   - Name the subtest's own test context argument (`async (st) => ...`) in the `observeAncestryArgs` throwing-error subtest and create the observer and launch mocks via `st.mock.fn` rather than parent `t.mock.fn`.
3. **Polish cross-platform empty-primary recovery wording and cover unreadable primary fallback (`scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs` — W83-C R1 low #2):**
   - Keep the existing fail-closed `retire` refusal and `--copy-node-modules` / `npm ci --offline` recovery guidance while making the phrasing accurate on all platforms (e.g., recommending `--copy-node-modules` for sandboxed Drivers such as Windows Codex rather than assuming Windows-only unconditionally).
   - Add a unit test in `tests/worktree-lifecycle.test.mjs` verifying that when primary `node_modules` is unreadable or fails inspection (non-empty/non-ENOENT error path), `retire` preserves the original fail-closed refusal cleanly without crashing.
4. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/readonly-review-subtest-mock-scoping-and-base-mismatch-check-01m9jjjq9r0yqz35txzhmxr5pw/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/run-readonly-review.mjs`
2. `tests/run-readonly-review.test.mjs`
3. `scripts/worktree-lifecycle.mjs`
4. `tests/worktree-lifecycle.test.mjs`
5. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- All existing `worktree-readonly-review` spec contracts for `run-readonly-review.mjs` and `worktree-lifecycle.mjs` MUST remain 100% intact.
- `scripts/run-readonly-review.mjs` MUST stay `< 41,000 B` (currently `40,063 B`), and `scripts/worktree-lifecycle.mjs` well below `49,500 B` (currently `29,102 B`).
- Zero external npm dependencies; zero Aikido SAST findings.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `scripts/check-candidate.mjs`, `scripts/recursive-cleanup-check.mjs`, `tests/check-candidate.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 84).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/run-readonly-review.test.mjs,tests/worktree-lifecycle.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and `scripts/run-readonly-review.mjs < 41,000 B`.

---
title: Change Brief — Add Readonly-Review Throwing-Observer Test and Harden Worktree Copy-Mode Diagnostics
type: brief
project: ai-coding-agent-skills
slug: readonly-review-observer-throw-test-and-worktree-copy-isolation
change_id: readonly-review-observer-throw-test-and-worktree-copy-isolation-01m9jgsq9gt0r5pemk2cjgfqt2
github_issue: 646
prs: "647, 650"
lane: shipped
status: shipped
stage: archive-pending
worktree_head: 71c512fbca89a37409cc43815a1ea62219491f4d
next_action: "PR #647 merged at 71c512fb; awaiting Wave 83 batched archive PR"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/worktree-lifecycle.mjs, tests/worktree-lifecycle.test.mjs, tests/run-readonly-review.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 71c512fb
receipt_sha256: none
summary: "Added fail-closed throwing observeAncestryArgs unit test, enriched worktree retire refusal with empty-primary recovery guidance, and added copy-mode round-trip isolation tests"
---

# Change Brief: Add Readonly-Review Throwing-Observer Test and Harden Worktree Copy-Mode Diagnostics

## Goal

Eliminate the Windows sandboxed Driver `node_modules` junction footgun surfaced during Wave 82 (superseding raw stubs `wave-cli-error-01m9h6cj0031757brs5b6d9k3s` and `wave-ci-failure-01m9h6cj00a7h1m7tjz4cxr459`) and close Wave 82-C (`#639` / PR `#640`) R1 low #1:

1. **Close W82-C R1 low #1 (`tests/run-readonly-review.test.mjs`):**
   - Add a unit test passing an `observeAncestryArgs` callback that throws an `Error` into `runReview` and assert that `requireAncestor` fails closed (propagating the error and rejecting the review without skipping or succeeding past the ancestry check).
2. **Harden `worktree-lifecycle.mjs` copy-mode diagnostics and Windows sandbox guidance (`scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`):**
   - Preserve 100% of existing `worktree-readonly-review` spec contracts for `--link-node-modules`, `--no-link-node-modules`, and `--copy-node-modules` (`create` defaults unchanged).
   - When `retire` detects that a linked worktree's `node_modules` was replaced with a real directory (e.g., when a sandboxed Windows Driver could not traverse an NTFS junction and ran `npm ci` locally), keep the existing fail-closed error recommending `--remove-copied-node-modules` AND check whether the primary checkout's `node_modules` is missing/empty (emitting an actionable recovery hint telling the caller to run `npm ci --offline` in the primary checkout and use `--copy-node-modules` for sandboxed Windows Drivers).
   - Add deterministic unit tests in `tests/worktree-lifecycle.test.mjs` covering:
     1. End-to-end `create --copy-node-modules` -> `retire --remove-copied-node-modules` round-trip proving primary `node_modules` stays untouched even if the worktree's copied `node_modules` is modified or emptied.
     2. `retire` diagnostic hint when a worktree contains a real `node_modules` directory while primary `node_modules` was emptied (without breaking any existing `retire` test assertions).
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/readonly-review-observer-throw-test-and-worktree-copy-isolation-01m9jgsq9gt0r5pemk2cjgfqt2/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/worktree-lifecycle.mjs`
2. `tests/worktree-lifecycle.test.mjs`
3. `tests/run-readonly-review.test.mjs`
4. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Existing `--link-node-modules`, `--no-link-node-modules`, and `--copy-node-modules` contracts in `openspec/specs/worktree-readonly-review/spec.md` MUST remain 100% intact.
- `scripts/worktree-lifecycle.mjs` MUST stay well below `49,500 B` (currently `28,642 B`).
- Zero external npm dependencies; zero Aikido SAST findings.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/run-readonly-review.mjs`, `scripts/check-candidate.mjs`, `scripts/recursive-cleanup-check.mjs`, `tests/check-candidate.test.mjs`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `skills/**`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 83).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/worktree-lifecycle.test.mjs,tests/run-readonly-review.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and zero `headroomAlerts`.

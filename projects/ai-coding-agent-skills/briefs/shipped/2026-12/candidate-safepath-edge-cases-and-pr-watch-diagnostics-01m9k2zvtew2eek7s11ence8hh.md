---
title: Change Brief — Expand safePath Edge-Case Coverage and pr-watch Failure Diagnostics
type: brief
project: ai-coding-agent-skills
slug: candidate-safepath-edge-cases-and-pr-watch-diagnostics
change_id: candidate-safepath-edge-cases-and-pr-watch-diagnostics-01m9k2zvtew2eek7s11ence8hh
github_issue: 702
prs: "703, 706"
lane: shipped
status: shipped
stage: merged
worktree_head: 2151ad72
next_action: "Squash-merged PR #703 at 2151ad72; awaiting batched Wave 91 archive PR and brief-ship"
track: loop-improvement
priority: 75
depends_on: none
scope_paths: tests/check-candidate.test.mjs, tests/pr-watch.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 2151ad72
receipt_sha256: none
summary: "Added 6 remaining safePath rejection branch tests in tests/check-candidate.test.mjs and per-pair (stderr, status) diagnostic labels on observations and sleeps assertions in tests/pr-watch.test.mjs (Issue #702, PR #703 at 2151ad72, Archive PR #706 at e94a3101)."
---

# Change Brief: Expand `safePath` Edge-Case Coverage and `pr-watch` Failure Diagnostics

## Goal

Close both Wave 90-C R1 Claude Opus 5.5 low advisories (#1 and #2) in a single fast, test-only change:

1. **Cover all remaining `safePath` rejection branches (`tests/check-candidate.test.mjs` — W90-C R1 low #1):**
   - Extend the `safePath` unit rejection assertions in `tests/check-candidate.test.mjs` (around line 53) to cover every remaining branch in `scripts/check-candidate-contracts.mjs:17`: colon/drive-letter paths (`"C:foo"`), leading-slash absolute paths (`"/etc/passwd"`), empty segments (`"a//b"`), dot segments (`"."`, `"a/./b"`), and NUL bytes (`"a\x00b"`), in addition to the existing traversal, backslash, and newline cases.
2. **Add per-pair diagnostic messages on `observations` and `sleeps` assertions (`tests/pr-watch.test.mjs` — W90-C R1 low #2):**
   - In the nested `(stderr, status)` transport-precedence loop in `tests/pr-watch.test.mjs` (around line 191), attach the pair label (naming the `stderr` / `status` combination) to the `observations` and `sleeps` assertions as well as `result.state` so any future failure immediately identifies the failing pair.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/candidate-safepath-edge-cases-and-pr-watch-diagnostics-01m9k2zvtew2eek7s11ence8hh/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `tests/check-candidate.test.mjs`
2. `tests/pr-watch.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Test-only change: do NOT modify any production script (`scripts/**`, `skills/**`), `docs/**`, `.claude-plugin/**`, `.github/workflows/**`, or `openspec/specs/**`.
- Do NOT touch `tests/test-shard.test.mjs`, `tests/review-direct-runtime.test.mjs`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, or `tests/release-notes.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 91).
- Zero external npm dependencies; do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/pr-watch.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and zero `headroomAlerts`.

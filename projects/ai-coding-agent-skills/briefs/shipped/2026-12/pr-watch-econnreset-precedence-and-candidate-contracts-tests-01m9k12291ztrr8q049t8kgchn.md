---
title: Change Brief — Expand pr-watch Transport Precedence and Pin check-candidate-contracts Exports
type: brief
project: ai-coding-agent-skills
slug: pr-watch-econnreset-precedence-and-candidate-contracts-tests
change_id: pr-watch-econnreset-precedence-and-candidate-contracts-tests-01m9k12291ztrr8q049t8kgchn
github_issue: 695
prs: "#696, #699"
lane: shipped
status: shipped
stage: shipped-pending-closeout
track: loop-improvement
priority: 75
depends_on: none
worktree_head: b44dca67
next_action: Post-merge Verify/Publish CI and live Pages parity check before wave-close
scope_paths: tests/pr-watch.test.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: b44dca67
receipt_sha256: none
summary: "Shipped Wave 90 3-way parallel loop-improvement changes (#693 PR #697 at 342adc72, #694 PR #698 at ace3887e, #695 PR #696 at b44dca67) + batched Archive PR #699 (9f228bc0) with 189/189 live Pages parity and 4-profile local sync"
---

# Change Brief: Expand `pr-watch` Transport Precedence and Pin `check-candidate-contracts` Exports

## Goal

Close Wave 89-C R1 Claude Opus 5.5 low advisory #1 and add direct unit coverage for the newly extracted `scripts/check-candidate-contracts.mjs` module in a single fast, test-only change:

1. **Expand `stderr` transport-token precedence coverage (`tests/pr-watch.test.mjs` — W89-C R1 low #1):**
   - Extend the `pr-watch` transport-precedence tests in `tests/pr-watch.test.mjs` so `ECONNRESET` and `TLS handshake timeout` in `stderr` paired with echoed HTTP status tokens (`HTTP 403` / `HTTP 404`) in `error.message` are explicitly verified to classify as transient via `stderr` transport matching.
2. **Pin direct exports of `scripts/check-candidate-contracts.mjs` (`tests/check-candidate.test.mjs`):**
   - Add concise direct unit assertions in `tests/check-candidate.test.mjs` covering `inside`, `safePath` (rejecting traversal/backslash/control characters), and `filesBelow` exported from `scripts/check-candidate-contracts.mjs` so future refactors cannot accidentally break the extracted module boundary.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/pr-watch-econnreset-precedence-and-candidate-contracts-tests-01m9k12291ztrr8q049t8kgchn/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `tests/pr-watch.test.mjs`
2. `tests/check-candidate.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Test-only change: do NOT modify any production script (`scripts/**`, `skills/**`), `.github/workflows/**`, or `openspec/specs/**`.
- Zero external npm dependencies; do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `tests/run-readonly-review.test.mjs` or `tests/test-shard.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 90).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/pr-watch.test.mjs,tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and zero `headroomAlerts`.

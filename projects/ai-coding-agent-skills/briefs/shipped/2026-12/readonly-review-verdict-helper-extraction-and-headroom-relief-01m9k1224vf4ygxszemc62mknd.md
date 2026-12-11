---
title: Change Brief — Extract readonly-review Verdict Helpers for Byte-Cap Headroom Relief
type: brief
project: ai-coding-agent-skills
slug: readonly-review-verdict-helper-extraction-and-headroom-relief
change_id: readonly-review-verdict-helper-extraction-and-headroom-relief-01m9k1224vf4ygxszemc62mknd
github_issue: 693
prs: "697, 699"
lane: shipped
status: shipped
stage: shipped-pending-closeout
track: loop-improvement
priority: 95
depends_on: none
worktree_head: 342adc72
next_action: Post-merge Verify/Publish CI and live Pages parity check before wave-close
scope_paths: scripts/run-readonly-review.mjs, scripts/readonly-review-verdict.mjs, scripts/AGENTS.md, tests/run-readonly-review.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 342adc72
receipt_sha256: none
summary: "Shipped Wave 90 3-way parallel loop-improvement changes (#693 PR #697 at 342adc72, #694 PR #698 at ace3887e, #695 PR #696 at b44dca67) + batched Archive PR #699 (9f228bc0) with 189/189 live Pages parity and 4-profile local sync"
---

# Change Brief: Extract `readonly-review` Verdict Helpers for Byte-Cap Headroom Relief

## Goal

Relieve script headroom pressure on `scripts/run-readonly-review.mjs` (currently `41,872 B`, `84.6%` of the `49,500 B` cap — now the largest script under `scripts/` after Wave 89-A cut `scripts/check-candidate.mjs` to `35,738 B`):

1. **Extract cohesive verdict-parsing and Claude transcript validation helpers (`scripts/run-readonly-review.mjs`, `scripts/readonly-review-verdict.mjs`, `scripts/AGENTS.md`):**
   - Move the pure verdict JSON parsing, leading-candidate-prefix, and Claude transcript validation helpers (`jsonPayload`, `json`, `completeCandidatePrefix`, `hasLeadingCandidateOutput`, `verdictJson`, `requireClaudeEvent`, `claudeFailureFieldsPresent`, `claudeEventSucceeded`, `validClaudeTranscriptEvent`, `claudeVerdict`, `parseVerdict`, `transportVerdict`, and any tightly coupled constants) into `scripts/readonly-review-verdict.mjs`.
   - Re-export `parseVerdict` from `scripts/run-readonly-review.mjs` so 100% of external imports, CLI flags, diagnostics, error messages, and JSON output remain identical.
   - Drop `scripts/run-readonly-review.mjs` cleanly `< 32,000 B` (`< 65%` of cap) while keeping `scripts/readonly-review-verdict.mjs < 16,000 B`.
   - Update `scripts/AGENTS.md` with a concise 1-line ownership entry for `readonly-review-verdict.mjs` (preserving all other script entries).
2. **Verify and preserve full test coverage (`tests/run-readonly-review.test.mjs`):**
   - Keep all existing `tests/run-readonly-review.test.mjs` assertions passing unchanged (updating or adding lightweight direct verification only if helpful).
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/readonly-review-verdict-helper-extraction-and-headroom-relief-01m9k1224vf4ygxszemc62mknd/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/run-readonly-review.mjs`
2. `scripts/readonly-review-verdict.mjs`
3. `scripts/AGENTS.md`
4. `tests/run-readonly-review.test.mjs`
5. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- `scripts/run-readonly-review.mjs` MUST drop `< 32,000 B` and `scripts/readonly-review-verdict.mjs` MUST remain `< 16,000 B` with zero behavior change to `parseVerdict`, `runReview`, or any CLI/error diagnostic.
- Zero external npm dependencies; zero Aikido SAST findings.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `skills/**`, `scripts/check-candidate.mjs`, `scripts/check-candidate-contracts.mjs`, `tests/check-candidate.test.mjs`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `tests/pr-watch.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 90).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/run-readonly-review.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and `scripts/run-readonly-review.mjs < 32,000 B`.

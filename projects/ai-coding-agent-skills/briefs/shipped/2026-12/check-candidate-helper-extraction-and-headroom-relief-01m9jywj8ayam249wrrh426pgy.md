---
title: Change Brief — Extract check-candidate Helpers for Byte-Cap Headroom Relief
type: brief
project: ai-coding-agent-skills
slug: check-candidate-helper-extraction-and-headroom-relief
change_id: check-candidate-helper-extraction-and-headroom-relief-01m9jywj8ayam249wrrh426pgy
github_issue: 686
lane: shipped
status: shipped
stage: merged-pending-archive
prs: "690, 692"
worktree_head: null
next_action: "PR #690 merged at 0ee48b90; awaiting batched Wave 89 archive PR"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/check-candidate-contracts.mjs, scripts/AGENTS.md, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 0ee48b90d66fe0b639e6422cc36dfe9660acf019
receipt_sha256: none
summary: "Extracted check-candidate contract helpers into scripts/check-candidate-contracts.mjs (9,089 B), cutting scripts/check-candidate.mjs from 44,054 B to 35,738 B"
---

# Change Brief: Extract `check-candidate` Helpers for Byte-Cap Headroom Relief

## Goal

Eliminate imminent 90% headroom-alert pressure on `scripts/check-candidate.mjs` (currently `44,054 B`, `89.0%` of the `49,500 B` cap — the closest repo script to the headroom ceiling):

1. **Extract cohesive static-contract / inventory helper logic out of `scripts/check-candidate.mjs` (`scripts/check-candidate.mjs`, `scripts/check-candidate-contracts.mjs`, `scripts/AGENTS.md`):**
   - Move a cleanly bounded subset of pure validation helpers (such as static-contract, doc/test-path, archive-projection, or byte-cap checks) into `scripts/check-candidate-contracts.mjs` so `scripts/check-candidate.mjs` drops cleanly `< 38,000 B` (`< 77%` of cap) while keeping `scripts/check-candidate-contracts.mjs` concise and well below `20,000 B`.
   - Preserve 100% identical CLI flags, JSON output fields, exit codes, check names, headroom thresholds, and error diagnostics.
   - Update `scripts/AGENTS.md` with a concise 1-line ownership entry for `check-candidate-contracts.mjs` (preserving all other script entries).
2. **Verify and preserve full test coverage (`tests/check-candidate.test.mjs`):**
   - Keep all existing `tests/check-candidate.test.mjs` assertions passing (updating any internal import path only if needed, and adding a lightweight regression check if helpful while keeping `tests/check-candidate.test.mjs` clean).
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/check-candidate-helper-extraction-and-headroom-relief-01m9jywj8ayam249wrrh426pgy/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/check-candidate.mjs`
2. `scripts/check-candidate-contracts.mjs`
3. `scripts/AGENTS.md`
4. `tests/check-candidate.test.mjs`
5. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- `scripts/check-candidate.mjs` MUST drop `< 38,000 B` and `scripts/check-candidate-contracts.mjs` MUST remain `< 20,000 B` with zero behavior change to any check in `check-candidate.mjs --json`.
- Zero external npm dependencies; zero Aikido SAST findings.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `skills/**`, `scripts/run-readonly-review.mjs`, `scripts/readonly-review-env.mjs`, `tests/run-readonly-review.test.mjs`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 89).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and `scripts/check-candidate.mjs < 38,000 B`.

---
title: Change Brief — Enforce Reviewer Python Script Caps and Fixture-Only Byte-Cap Tests
type: brief
project: ai-coding-agent-skills
slug: check-candidate-py-caps-and-fixture-determinism
change_id: check-candidate-py-caps-and-fixture-determinism-01m9ka5d5ayq9n53az32c3s9w7
github_issue: 722
lane: now
status: active
stage: implementing
next_action: Running Wave 94-B Codex gpt-6.2-sol Driver in linked worktree
worktree_head: f61122d65d65c81a6b08a96906b67a24c5a327c7
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/check-candidate-contracts.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-11
---

# Change Brief: Enforce Reviewer Python Script Caps and Fixture-Only Byte-Cap Tests

## Goal

Close both Wave 93-B R1 Claude Opus 5.5 advisories on `scripts/check-candidate-contracts.mjs` and `tests/check-candidate.test.mjs`:

1. **Cover packaged reviewer Python scripts in `checkByteCaps` (`scripts/check-candidate-contracts.mjs`):**
   - Extend the `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/` byte-cap row so `checkByteCaps` enforces the `41,500 B` hard ceiling (`AGENTS.md` line 92: "verify every script is at most 41,500 bytes") across BOTH `*.mjs` AND `*.py` scripts (`bounded-worker.py`, `herdr_panes.py`, `implementer-supervisor.py`, `review-direct-supervisor.py`), keeping `headroom: Infinity` (hard-cap failure only).
2. **Make `checkByteCaps` regression test fixture-only (`tests/check-candidate.test.mjs`):**
   - Refactor the `checkByteCaps` unit test added in Wave 93-B so it executes against an isolated synthetic fixture root rather than the live repository root (preventing unrelated root script or spec growth from breaking the unit test while duplicating `check-candidate`).
   - Add deterministic boundary coverage verifying a reviewer `.py` script at `41,500 B` passes and at `41,501 B` fails `byte_caps` cleanly.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/check-candidate-py-caps-and-fixture-determinism-01m9ka5d5ayq9n53az32c3s9w7/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/check-candidate-contracts.mjs`
2. `tests/check-candidate.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `checkStaticContracts`, `checkByteCaps`, and `checkArchiveProjection` checks and JSON output structure; `node scripts/check-candidate.mjs --base origin/main --json` MUST pass with `0` failures, `0` warnings, and `0` `headroomAlerts`.
- Keep `scripts/check-candidate-contracts.mjs` well below `49,500 B`.
- Zero external npm dependencies; do NOT create any new `tests/*.test.mjs` file (preserve 75-file inventory).
- Do NOT touch `skills/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 94).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero failures, zero warnings, and zero `headroomAlerts`.

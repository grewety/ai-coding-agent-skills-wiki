---
title: Change Brief — Enforce Compact Byte Units, SKILL.md Limit Parity, and OpenSpec 2.4 x-issue Diagnostics
type: brief
project: ai-coding-agent-skills
slug: w108-r1-r2-contract-units-and-reviewer-docs-polish
change_id: w108-r1-r2-contract-units-and-reviewer-docs-polish-01m9mz985d769344tcnyp0kqr5
github_issue: 813
lane: shipped
status: shipped
stage: pr
prs: "814, 816"
worktree_head: c6222e08891b8819054ef36d408dbda9ebec1d6a
next_action: "Waiting for PR #814 CI and Aikido rescan on c6222e08"
track: loop-improvement
priority: 94
depends_on: none
scope_paths: scripts/check-candidate-contracts.mjs, scripts/validate-openspec-metadata.mjs, skills/autonomous-ai-agents/AGENTS.md, tests/check-candidate.test.mjs, tests/openspec-metadata.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 976b3373
receipt_sha256: none
summary: "Enforced compact/alternate byte units (KB/KiB/MB/MiB/kilobytes/megabytes) and reviewer SKILL.md 5,500-char parity in check-candidate-contracts, added OpenSpec 2.4+ x-issue diagnostic and readClosed safety in validate-openspec-metadata"
---

# Change Brief: Enforce Compact Byte Units, `SKILL.md` Limit Parity, and OpenSpec 2.4 `x-issue` Diagnostics

## Goal

Close the concrete Wave 108 Claude Opus 5.5 advisories and OpenSpec 2.4.0 metadata friction while remaining 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 109-A (`delivery-monolith-pure-helper-split-01m9mxgffa8qe5tbndvh9bphzj`):

1. **Accept compact & alternate byte units in `scripts/check-candidate-contracts.mjs` (`checkAgentLimits`, Wave 108-B R2 advisory):**
   - Extend the script-threshold matcher in `checkAgentLimits` (around line 77) so compact and alternate byte units (`47KB`, `47.5KB`, `52 KiB`, `52 kilobytes`) are recognized and strictly enforced rather than silently skipped.
   - Add focused regression tests in `tests/check-candidate.test.mjs` covering `"Warn at 47KB."` (fails), `"Fail above 52 KiB."` (fails), `"Warn at 47.5 kilobytes."` (fails), while preserving all existing positive non-byte/non-script unit tests (`"The Supervisor warns at 30 minutes."`, `"Script runs warn at 30 and fail above 60 minutes."`, `"Release train supervision warns at 34,000 bytes."`).
2. **Fix stale `SKILL.md` character-cap prose in `skills/autonomous-ai-agents/AGENTS.md` and guard it in `checkAgentLimits` (Wave 108-A R1 advisory):**
   - Update `skills/autonomous-ai-agents/AGENTS.md` line 84 from `5,800` characters to the actually enforced `5,500`-character ceiling (`tests/well-known-skills.test.mjs`).
   - Add a lightweight check in `scripts/check-candidate-contracts.mjs` (`checkAgentLimits`) verifying `skills/autonomous-ai-agents/AGENTS.md` stays aligned with the `5,500`-character `SKILL.md` ceiling, with a regression test in `tests/check-candidate.test.mjs`.
3. **Add OpenSpec 2.4.0 `x-issue:` migration diagnostic in `scripts/validate-openspec-metadata.mjs` (Wave 108 retrospective finding):**
   - When an active change's `.openspec.yaml` contains a top-level `issue:` key instead of OpenSpec 2.4.0's strict `x-issue:` key, emit a clear actionable diagnostic pointing to `x-issue:` (tested in `tests/openspec-metadata.test.mjs`) so Drivers immediately see the exact key name if legacy `issue:` is written.

## Scope

1. `scripts/check-candidate-contracts.mjs`
2. `scripts/validate-openspec-metadata.mjs`
3. `skills/autonomous-ai-agents/AGENTS.md`
4. `tests/check-candidate.test.mjs`
5. `tests/openspec-metadata.test.mjs`
6. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <number>`) under `openspec/changes/w108-r1-r2-contract-units-and-reviewer-docs-polish-01m9mz985d769344tcnyp0kqr5/`

## Hard Invariants

- Do NOT touch `skills/software-development/**`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/**`, `.claude-plugin/**`, `openspec/specs/**`, or `tests/claude-packaging.test.mjs` / `tests/well-known-skills.test.mjs` / `tests/release-notes.test.mjs` (100% disjoint from Wave 109-A `delivery-monolith-pure-helper-split-01m9mxgffa8qe5tbndvh9bphzj` with zero `sharedCompanions`).
- Keep `scripts/check-candidate-contracts.mjs` and `scripts/validate-openspec-metadata.mjs` well below the `49,500 B` headroom threshold with uniform 2-space indentation.

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

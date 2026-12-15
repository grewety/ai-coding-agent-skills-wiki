---
title: Change Brief — Shift-Left Skill Open/WriteFile SAST Parity and Worktree Retire Error/ReadOnly Polish
type: brief
project: ai-coding-agent-skills
slug: check-candidate-skill-open-sinks-and-retire-polish
change_id: check-candidate-skill-open-sinks-and-retire-polish-01m9n8mj7feq1t51dz77dp6ssd
github_issue: 832
lane: shipped
status: shipped
stage: merged
prs: "834, 836"
worktree_head: 46adaf3ca4b8df2c51d03874278d95ee2a98fc8f
next_action: "PR #834 merged at 46adaf3c; awaiting W113-B (#833) merge for batched Wave 113 archive"
track: loop-improvement
priority: 96
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/worktree-lifecycle.mjs, tests/check-candidate.test.mjs, tests/worktree-lifecycle.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 46adaf3c
receipt_sha256: none
summary: "Extended check-candidate lintScriptSinks to block added dynamic-path open/openSync/.writeFile calls in skills/** and closed both W112-A worktree-lifecycle retire advisories (#832, PR #834, Archive #836)"
---

# Change Brief: Shift-Left Skill `open`/`writeFile` SAST Parity & Worktree Retire Error/Read-Only Polish

## Goal

Eliminate Wave 112's single preventable PR roundtrip (~8m Aikido PR #830 SAST remediation on moved `open`/`openSync`/`handle.writeFile` lines in `skills/**`) and close both Wave 112-A Claude Opus 5.5 R1 advisories while remaining 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 113-B (`delivery-top-scripts-pure-helper-split-01m9n8mj9df8k1wja221hvc73c`):

1. **Shift-left Aikido PR diff SAST parity for added `open`/`openSync`/`handle.writeFile` lines in `scripts/check-candidate.mjs` (`lintScriptSinks`):**
   - In Wave 112-B (PR #830), moving pre-existing `readClosed`/`writeClosed`/`readGitMetadata` helpers into `implementer-state.mjs` passed `check-candidate.mjs` locally (`0` errors) because `lintScriptSinks` on packaged `skills/**` scripts did not catch newly added `open(file, ...)`, `openSync(path.join(...), ...)`, or `handle.writeFile(...)` lines — yet Aikido PR SAST flagged all 4 added lines and blocked merge with 4 unresolved PR threads.
   - Extend `lintScriptSinks` in `scripts/check-candidate.mjs` so **added/modified lines** in packaged `skills/**` scripts flag dynamic-path `open(`, `openSync(`, and receiver-based `.writeFile(` calls (preserving clean `origin/main` behavior where untouched legacy lines remain exempt, and still allowing literal paths / numeric descriptors where safe) so any refactor that accidentally introduces or moves FS sinks into a new skill file fails locally in `<1s` before pushing a PR.
   - Add focused regression tests in `tests/check-candidate.test.mjs` verifying that added dynamic-path `open(...)`, `openSync(...)`, and `handle.writeFile(...)` lines in a `skills/**` script fail `script_sast_sinks` locally while untouched baseline lines on `origin/main` remain passing.
2. **Close both Wave 112-A Claude Opus 5.5 R1 advisories in `scripts/worktree-lifecycle.mjs`:**
   - **Scope transient-error matching away from file/worktree paths:** Match transient retry classification against `error.code` and Git stderr text rather than the full error message (which can include a worktree or entry path containing `EPERM` / `EACCES`, misclassifying a permanent safety refusal like `Worktree contents changed: .../EPERM` as transient and retrying it 5 times).
   - **Handle Windows read-only checked-out files during residual cleanup:** Before unlinking an inventoried residual file during deregistered worktree cleanup (or on initial `EPERM`/`EACCES`), clear the read-only attribute / use bounded retry-safe removal (matching Git's own removal behavior while preserving verified-entry safety) so read-only checked-out files on Windows do not fail permanently across all 5 retry attempts.
   - Add focused deterministic unit tests in `tests/worktree-lifecycle.test.mjs` covering (a) non-transient safety refusal whose path contains `EPERM` failing immediately on attempt 1 without retrying, and (b) read-only residual file cleanup succeeding cleanly without exhausting retries.

## Scope

1. `scripts/check-candidate.mjs` (`38.2 KB`)
2. `scripts/worktree-lifecycle.mjs` (`31.8 KB`)
3. `tests/check-candidate.test.mjs`
4. `tests/worktree-lifecycle.test.mjs`
5. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/check-candidate-skill-open-sinks-and-retire-polish-01m9n8mj7feq1t51dz77dp6ssd/`

## Hard Invariants

- **STRICTLY DISJOINT FROM WAVE 113-B:** Do NOT touch `skills/**`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/**`, `.claude-plugin/**`, `openspec/specs/**`, or packaging/delivery tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/openspec-delivery.test.mjs`, `tests/change-guard.test.mjs`, `tests/finish-readiness.test.mjs`, `tests/evidence-cli.test.mjs`, `tests/external-verification.test.mjs`, `tests/records-maintenance.test.mjs`).
- Keep `scripts/check-candidate.mjs` and `scripts/worktree-lifecycle.mjs` well below `46,000 B` warn / `50,000 B` cap with uniform 2-space indentation, and verify `node scripts/check-candidate.mjs --base origin/main --json` passes with `0` failures on `origin/main` as well as on the candidate diff.

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/worktree-lifecycle.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

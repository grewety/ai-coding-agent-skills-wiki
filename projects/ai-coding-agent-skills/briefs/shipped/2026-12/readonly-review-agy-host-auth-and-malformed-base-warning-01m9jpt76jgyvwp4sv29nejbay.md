---
title: Change Brief — Add Host-Auth AgY Fallback and Malformed Base Parity Guard in run-readonly-review
type: brief
project: ai-coding-agent-skills
slug: readonly-review-agy-host-auth-and-malformed-base-warning
change_id: readonly-review-agy-host-auth-and-malformed-base-warning-01m9jpt76jgyvwp4sv29nejbay
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/666
lane: shipped
status: shipped
stage: archived
prs: "670, 671"
summary: Add Host-Auth AgY Fallback and Malformed Base Parity Guard in run-readonly-review
worktree_head: 726c5e3e60f4bb34a9b376c304635de4cc3e49a5
next_action: "Monitoring PR #670 CI checks (--settle-all) before squash merge"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/run-readonly-review.mjs, tests/run-readonly-review.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 726c5e3e
receipt_sha256: none
---

# Change Brief: Add Host-Auth AgY Fallback and Malformed Base Parity Guard in `run-readonly-review`

## Goal

Eliminate Wave 85's live `--client agy` fallback friction (`Isolated reviewer authentication requires GEMINI_API_KEY`) and close Wave 85-A (`#660` / PR `#661`) R1 low advisory #1:

1. **Support `--host-auth` for `--client agy` in `scripts/run-readonly-review.mjs` (Wave 85 live friction):**
   - During Wave 85, invoking `run-readonly-review.mjs --client agy --model claude-opus-5-5-medium` as a `$0`-marginal-cost fallback failed closed with `Isolated reviewer authentication requires GEMINI_API_KEY`, forcing a manual `agy --print` wrapper script.
   - Extend `--host-auth` in `scripts/run-readonly-review.mjs` so `--client agy --host-auth` runs the host-authenticated `agy` CLI cleanly with `--mode plan --disable-slash-commands --output-format json` and an ephemeral read-only `--settings` file (`permissions.allow: ["read_file(*)", "grep_search(*)", "find_by_name(*)", "list_dir(*)"]`, `permissions.deny: ["command(*)", "write_file(*)", "edit_file(*)"]`), preserving fail-closed `parseVerdict` validation and leaving non-`--host-auth` isolated `agy` behavior unchanged.
   - Add deterministic unit tests in `tests/run-readonly-review.test.mjs` covering `--client agy --host-auth` launch arguments, ephemeral read-only settings cleanup, and verdict parsing.
2. **Reject malformed near-miss `repository.base` hex strings in `--check-candidate` parity (`scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs` — W85-A R1 low #1):**
   - When `--check-candidate` provides a non-empty `repository.base` string that is not a valid 40-char SHA matching `--base` (for example a 41-char near-miss `${otherSha}0` or an abbreviated hex prefix that does not match `--base`), fail closed with a clear diagnostic message instead of silently skipping parity verification; update the edge-case unit tests in `tests/run-readonly-review.test.mjs` accordingly.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/readonly-review-agy-host-auth-and-malformed-base-warning-01m9jpt76jgyvwp4sv29nejbay/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/run-readonly-review.mjs`
2. `tests/run-readonly-review.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- All existing `worktree-readonly-review` spec contracts for `run-readonly-review.mjs` MUST remain 100% intact.
- `scripts/run-readonly-review.mjs` MUST stay `< 43,500 B` (currently `40,620 B`, well below `49,500 B` cap).
- Zero external npm dependencies; zero Aikido SAST findings.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `skills/**`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 86).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/run-readonly-review.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and `scripts/run-readonly-review.mjs < 43,500 B`.

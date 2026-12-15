---
title: Change Brief — Restrict PR-Watch HTTP Classifier to Stderr and Cover EOF Code
type: brief
project: ai-coding-agent-skills
slug: pr-watch-http-stderr-precision-and-eof-coverage
change_id: pr-watch-http-stderr-precision-and-eof-coverage-01m9jsy2qppp6hqgpks2h4e8t6
github_issue: 681
lane: shipped
status: shipped
stage: merged
prs: "682, 685"
worktree_head: 1d4b6544bad96425422d68723fcfe588ad3666ab
next_action: "Merged PR #682 at 1d4b6544; awaiting batched Wave 88 archive PR"
track: loop-improvement
priority: 75
depends_on: none
scope_paths: skills/software-development/openspec-delivery/scripts/external-verification.mjs, skills/software-development/openspec-delivery/SKILL.md, skills/software-development/AGENTS.md, tests/pr-watch.test.mjs, .claude-plugin/marketplace.json, AGENTS.md, README.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/release-notes.test.mjs, tests/well-known-skills.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 1d4b6544bad96425422d68723fcfe588ad3666ab
receipt_sha256: none
summary: "Restricted pr-watch HTTP transient matching to stderr, covered EOF, and synced openspec-delivery 1.24.13 (#681, PR #682, Archive PR #685)"
---

# Change Brief: Restrict PR-Watch HTTP Classifier to Stderr and Cover `EOF` Code

## Goal

Close Wave 86-A (`#665` / PR `#668`) R1 low advisories #1 and #2:

1. **Restrict HTTP-status transient matching to `stderr` (with explicit fallback only when `stderr` is absent and `error.message` does not echo a command line, or strictly `stderr` — W86-A R1 low #1):**
   - Tighten `isTransientPollError` in `skills/software-development/openspec-delivery/scripts/external-verification.mjs` so HTTP status codes (`499`, `502`, `503`, `504`) are parsed cleanly without trusting arbitrary command-line substrings in `error.message`, and add deterministic unit tests in `tests/pr-watch.test.mjs` covering HTTP status detection from `stderr` and rejection when only `error.message` carries an HTTP-like token.
2. **Add explicit unit test coverage for `error.code === "EOF"` (W86-A R1 low #2):**
   - Either test `error.code === "EOF"` directly in `tests/pr-watch.test.mjs` or remove `EOF` from `error.code` matching while keeping `EOF` matched in `stderr`, matching real Node/`gh` behavior cleanly.
3. **Synchronize `openspec-delivery` / `openspec-development` version companions (`1.24.12` -> `1.24.13`) & author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/pr-watch-http-stderr-precision-and-eof-coverage-01m9jsy2qppp6hqgpks2h4e8t6/` with `.openspec.yaml`, `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `skills/software-development/openspec-delivery/scripts/external-verification.mjs`
2. `tests/pr-watch.test.mjs`
3. Synchronized `openspec-delivery` `1.24.13` version companions
4. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `pr-watch` JSON output fields, exact-head matching, `--settle-all` semantics, and `openspec-delivery` file count (`44/50` files, zero new files in `skills/**`).
- Keep `external-verification.mjs < 40,000 B` (currently `39,413 B`) and zero Aikido SAST findings.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/run-readonly-review.mjs`, `scripts/readonly-review-env.mjs`, `tests/run-readonly-review.test.mjs`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, `.github/workflows/**`, or `openspec/specs/**`.

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/pr-watch.test.mjs,tests/claude-packaging.test.mjs,tests/release-notes.test.mjs,tests/well-known-skills.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and zero `headroomAlerts`.

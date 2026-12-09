---
title: Change Brief — Worktree Junction Safety and Readonly-Review Envelope Diagnostics
type: brief
project: ai-coding-agent-skills
slug: worktree-junction-safety-and-readonly-review-envelope-diagnostics
change_id: worktree-junction-safety-and-readonly-review-envelope-diagnostics-01m9cqkc2cha7t2nr3dbzqfa43
github_issue: "#421"
prs: "422, 423, 424"
lane: shipped
status: shipped
stage: implementing
worktree_head: a2eeea9b9d4e7f3f75b351aac47a1f01c54b0dab
next_action: Implement Wave 40-B worktree junction safety and readonly-review envelope diagnostics in linked worktree
track: loop-improvement
priority: 90
depends_on: none
scope_paths: scripts/worktree-lifecycle.mjs, tests/worktree-lifecycle.test.mjs, scripts/run-readonly-review.mjs, tests/run-readonly-review.test.mjs
scope_specs: worktree-readonly-review
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 42fd622a
receipt_sha256: none
summary: "Wave 40 shipped W40-C wiki loud CI-health degradation & custom host support (7f0861a, 78/78 dual-CWD tests, wiki-check 48246622549), W40-B worktree --copy-node-modules + Claude envelope diagnostics (PR #422 at c5486be, 13/13 green 0 flakes), W40-A Wave 39 shard recalibration + Briefs fixture sharding (-49.6s Win32, ubuntu-latest 2m57s, PR #423 at 5cc9faa, 13/13 green 0 flakes), combined archive PR #424 (42fd622, 33s CI, 0-finding Claude closure), 4-profile sync, Publish skills (48249264474, build 3m51s, deploy 10s), and 181/181 live Pages parity"
---

# Change Brief: Worktree Junction Safety and Readonly-Review Envelope Diagnostics

## Goal

Eliminate both live Wave 39 operational footguns (Windows `node_modules` junction wipe during sandboxed Codex `npm ci` + opaque `claudeEventSucceeded` envelope failure) and close both Wave 39-B Claude Opus 5.5 R1 low advisories (`26fb211d`), 100% file/spec disjoint from sibling Wave 40 brief `ci-w39-shard-recalibration-fixture-sharding-and-test-hardening-01m9cqkc0325sg5k0zv24c2rve`:

1. **Prevent Windows `node_modules` junction wipes & support safe local dependency copies (`scripts/worktree-lifecycle.mjs`, `tests/worktree-lifecycle.test.mjs`, `specs/worktree-readonly-review/spec.md`):**
   - Observed live in Wave 39: `worktree-lifecycle.mjs create` links `worktree/node_modules` via a Windows junction to primary `node_modules`. When a sandboxed Windows Codex Driver runs `npm ci`, `npm ci` follows the junction and empties primary `node_modules` (breaking Supervisor `run-readonly-review.mjs` with `ERR_MODULE_NOT_FOUND: yaml`) before creating a real directory in the worktree, which then makes `worktree-lifecycle.mjs retire` fail with `"Worktree node_modules is not a symlink or junction"`.
   - Add `--copy-node-modules` to `worktree-lifecycle.mjs create` (copying primary `node_modules` cleanly into the linked worktree without linking back to primary `node_modules`, and verify it works cleanly alongside existing `--link-node-modules` and `--no-link-node-modules` flags—mutually exclusive with explicit validation), and add safe opt-in retirement (`--remove-copied-node-modules` or safe cleanup of an untracked real `node_modules` directory inside the worktree when no symlinks/junctions escape the worktree and primary `node_modules` stays untouched). Add focused regression tests in `tests/worktree-lifecycle.test.mjs`.

2. **Surface actionable `claudeEventSucceeded` failure fields in `scripts/run-readonly-review.mjs` (`tests/run-readonly-review.test.mjs`):**
   - Observed live in Wave 39-A R1 attempt 1 (`1m22s` wasted roundtrip): `run-readonly-review.mjs` rejected a Claude result with `Reviewer reported an unsuccessful result (type=result, subtype=success, rate_limit_info.status=missing, is_error=false, stop_reason=end_turn, terminal_reason=completed)` without naming which field inside `claudeEventSucceeded(result)` (`aborted`, `error`, `errors`, `permission_denials`) caused failure.
   - Extend `requireClaudeEvent` diagnostic formatting to report `aborted`, `error`, `errors` count, and `permission_denials` count (plus sanitized denied tool names when present) whenever any of those fields triggers rejection, with focused unit tests in `tests/run-readonly-review.test.mjs`.

3. **Close both Wave 39-B Claude Opus 5.5 R1 low advisories (`scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `specs/worktree-readonly-review/spec.md`):**
   - **Low #1 (stacked / multi-line leading JSON banners):** Recognize stacked leading JSON banners (e.g., `{"level":"info"}\n{"level":"debug"}\n{report}`), a closed JSON banner followed by prose, and multi-line closed banners (e.g., `{\nstatus: done}\n{report}`) preceding a valid candidate JSON object as leading-output diagnostics while keeping genuine unfinished single objects (`{"ok": true`, `{"a": 1, "b": {"c": 2}`) on the strict malformed-JSON error.
   - **Low #2 (mixed-line `bracketProse` vs `arrayFragment`):** Ensure `bracketProse` does not override a later unfinished array fragment on a subsequent prefix line (e.g., `[1] done\n[2, 3,\n{report}` keeps the strict malformed-JSON diagnostic rather than emitting the leading-output hint), with a focused regression test pinning this boundary.

## Problem Statement

Observed live in Wave 39 and Wave 39-B Claude Opus 5.5 R1 review (`26fb211d`):
- Linked Windows `node_modules` junctions let sandboxed Codex `npm ci` wipe primary `node_modules` and then break `worktree-lifecycle.mjs retire`.
- `requireClaudeEvent` omitted `aborted` / `error` / `errors` / `permission_denials` from its diagnostic string, hiding why a `subtype=success, is_error=false` Claude envelope was rejected.
- Stacked/multi-line leading JSON banners and mixed `[1] done\n[2, 3,\n{report}` prefixes had edge-case diagnostic misclassifications.

## Scope

1. `--copy-node-modules` create mode and safe untracked local `node_modules` retire handling in `scripts/worktree-lifecycle.mjs` + tests in `tests/worktree-lifecycle.test.mjs`.
2. Detailed `claudeEventSucceeded` failure-field diagnostics + stacked/multi-line banner & mixed-line `bracketProse` fixes in `scripts/run-readonly-review.mjs` + tests in `tests/run-readonly-review.test.mjs`.
3. Coherent `worktree-readonly-review` OpenSpec delta spec.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% file/spec disjoint from sibling Wave 40 brief `ci-w39-shard-recalibration-fixture-sharding-and-test-hardening-01m9cqkc0325sg5k0zv24c2rve`).
- Existing `--link-node-modules` and symlink/junction containment safety invariants in `worktree-lifecycle.mjs` remain fail-closed with zero regressions.
- `run-readonly-review.mjs` remains strictly fail-closed across all malformed, empty, non-object, leading-text, duplicate-key, and failed-envelope inputs.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `tests/test-shards.mjs`, `tests/fixture-*.json`, `tests/delivery-operations-briefs.test.mjs`, or `openspec/specs/native-test-scheduling`.

## Done Looks Like

- `worktree-lifecycle.mjs` supports safe copied `node_modules` creation and retirement without risking primary `node_modules` wipes, `run-readonly-review.mjs` surfaces exact `claudeEventSucceeded` failure fields and handles stacked/multi-line banners & mixed-line bracket prefixes cleanly, `worktree-readonly-review` spec matches 100%, and all targeted + candidate gates pass.

---
title: Change Brief — Wiki Main CI Health Loud Degradation and Custom Host Support
type: brief
project: wiki
slug: wiki-main-ci-health-loud-degradation-and-custom-host
change_id: wiki-main-ci-health-loud-degradation-and-custom-host-01m9cqkby036grbmjm7hcst75p
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: Implement Wave 40-C loud degradation and custom host support in linked worktree
track: loop-improvement
priority: 98
depends_on: none
scope_paths: scripts/wiki.mjs, scripts/wiki.test.mjs
scope_specs: none
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 7f0861a2
receipt_sha256: none
summary: "Wave 40 shipped W40-C wiki loud CI-health degradation & custom host support (7f0861a, 78/78 dual-CWD tests, wiki-check 48246622549), W40-B worktree --copy-node-modules + Claude envelope diagnostics (PR #422 at c5486be, 13/13 green 0 flakes), W40-A Wave 39 shard recalibration + Briefs fixture sharding (-49.6s Win32, ubuntu-latest 2m57s, PR #423 at 5cc9faa, 13/13 green 0 flakes), combined archive PR #424 (42fd622, 33s CI, 0-finding Claude closure), 4-profile sync, Publish skills (48249264474, build 3m51s, deploy 10s), and 181/181 live Pages parity"
---

# Change Brief: Wiki Main CI Health Loud Degradation and Custom Host Support

## Goal

Close all four actionable Wave 39-C Claude Opus 5.5 R1 low advisories (`95bf43ac`) on `reconcile --online` and `doctor --online` in `scripts/wiki.mjs` and `scripts/wiki.test.mjs` so `main`-branch CI-health and unpushed-commit guards never silently degrade:

1. **Loud warning when wiki `origin` remote is absent (`scripts/wiki.mjs`, `scripts/wiki.test.mjs`):**
   - Close Wave 39-C Claude R1 Low #1: currently when `git remote get-url origin` fails, the wiki repository is silently skipped with no `main_ci` warning, allowing `reconcile --online` to report `online: "verified"` when product projects exist even though wiki `main` CI was never checked.
   - Emit an explicit `main_ci` verification-pending / warning diagnostic whenever the wiki `origin` remote is missing (consistent with non-GitHub origin URLs) so `reconcile --online` and `doctor --online` degrade loudly instead of silently reporting verified.

2. **Loud warning when `origin/main` tracking ref or `refs/heads/main` is absent (`scripts/wiki.mjs`, `scripts/wiki.test.mjs`):**
   - Close Wave 39-C Claude R1 Low #2: currently when `git rev-list --left-right --count <main>...origin/main` fails (missing `refs/heads/main`, missing `origin/main`, or unborn `HEAD`), the unpushed-main check is silently skipped with no diagnostic.
   - Emit a clear non-fatal diagnostic / verification-pending notice when local `main` cannot be compared against `origin/main` (while keeping existing synthetic tests without an `origin/main` remote passing cleanly unless they assert verified push parity).

3. **Flag zero completed workflow runs as pending & cover all failure conclusions (`scripts/wiki.mjs`, `scripts/wiki.test.mjs`):**
   - Close Wave 39-C Claude R1 Low #3 & coverage note: currently if none of the 10 listed runs is `completed` (e.g., all runs are `in_progress`/`queued`), the repository is reported as `main_ci` ok (`"0 completed workflow(s) checked"`) instead of verification pending; also ensure `startup_failure` and `action_required` conclusions trigger `ci_failure` alongside `failure`, `timed_out`, and `cancelled`.

4. **Honor non-`github.com` `repository_host` on `gh run list --repo` (`scripts/wiki.mjs`, `scripts/wiki.test.mjs`):**
   - Close Wave 39-C Claude R1 Low #4: when a configured product project's private binding specifies a custom `repository_host` (other than `github.com`), pass `--repo <host>/<owner>/<name>` to `gh run list` (matching other `reconcile --online` GitHub queries) rather than bare `owner/name`.

## Problem Statement

Observed in Wave 39-C Claude Opus 5.5 R1 review (`95bf43ac`):
- Missing `origin` remote or missing `origin/main` ref silently skipped checks without warning.
- `0 completed workflow(s) checked` reported success instead of verification pending, and `startup_failure`/`action_required` conclusions were omitted.
- Custom `repository_host` bindings were dropped when invoking `gh run list --repo`.

## Scope

1. Loud degradation for missing `origin` / `origin/main`, pending status for zero completed runs, expanded failure conclusions (`startup_failure`, `action_required`), and custom `repository_host` support in `scripts/wiki.mjs`.
2. Focused mocked-`gh` unit tests in `scripts/wiki.test.mjs` (using `canonicalTmp()` for all temp directories).

## Hard Invariants

- Offline `reconcile` and `doctor` remain 100% network-free with zero regressions.
- Every temp directory in `scripts/*.test.mjs` uses `realpathSync.native(tmpdir())` (`canonicalTmp()`).
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 failures and 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`), `briefs/**`, `scripts/session-rotation.mjs`, or `AGENTS.md`.

## Done Looks Like

- All four Wave 39-C Claude R1 low advisories are resolved with unit test coverage in `scripts/wiki.test.mjs`, all dual-CWD tests pass, and `wiki-check --strict` passes with 0 warnings.

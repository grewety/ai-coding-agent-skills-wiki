---
title: Change Brief — Proactive Main CI Health Checks and Push Guard
type: brief
project: wiki
slug: wiki-proactive-main-ci-health-and-push-guard
change_id: wiki-proactive-main-ci-health-and-push-guard-01m9cn8cegwj0wkh6jwjh7n6sm
github_issue: null
lane: shipped
status: shipped
stage: verifying-ci
track: loop-improvement
priority: 99
depends_on: none
scope_paths: scripts/wiki.mjs, scripts/wiki.test.mjs, AGENTS.md, runbooks/supervisor-dispatch.md
scope_specs: none
worktree_head: 95bf43aca77dd0d450ef93b85ec1c899b235a58a
next_action: Push wiki main (95bf43ac) and verify hosted cross-OS wiki-check CI before wave-close ship
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 95bf43aca77dd0d450ef93b85ec1c899b235a58a
receipt_sha256: none
summary: "Wave 39 shipped W39-C wiki proactive main CI health & unpushed-main guard (95bf43ac, 78/78 tests, cross-OS wiki-check green), W39-B readonly-review leading JSON banner & bracket prose diagnostics (PR #417 at 6653beb), W39-A Wave 38 shard recalibration, Linux 2-worker Supervisor cap (-48s Publish skills build to 3m47s) & fixture inventory cleanup (PR #418 at 57d04d7, 13/13 green 0 flakes), combined archive PR #419 (a2eeea9b, 32s CI, 0-finding Claude closure), 4-profile sync, Publish skills (48243333583), and 181/181 live Pages parity"
---

# Change Brief: Proactive Main CI Health Checks and Push Guard

## Goal

Eliminate the blind spot where failed `main`-branch GitHub Actions runs (such as the 9 consecutive macOS `wiki-check` failures `47918109105`–`48207131342` on `grewety/ai-coding-agent-skills-wiki`) went undetected across multiple waves:

1. **Automated `main`-branch GitHub Actions CI-health checks in `reconcile --online` and `doctor --online` (`scripts/wiki.mjs`, `scripts/wiki.test.mjs`):**
   - When `--online` is passed to `reconcile` or `doctor`, query the latest completed `push` workflow runs on `main` (via `gh run list --repo <owner/repo> --branch main --event push --limit 10 --json workflowName,status,conclusion,databaseId,url,headSha`) for **both** the wiki repository itself (derived from `git remote get-url origin`) **and** every configured product repository (`projects/*/PROJECT.md` `repo:` field).
   - Group by `workflowName` and inspect the most recent completed run per workflow on `main`: whenever any workflow's latest completed `main` run has conclusion `failure`, `timed_out`, or `cancelled`, emit an explicit `ci_failure` drift/doctor failure naming the repository, workflow name, run ID, conclusion, head SHA, and URL, and exit non-zero so the Supervisor cannot silently ignore a broken `main` build.
   - Degrade loudly (matching existing `--online` GitHub degradation semantics) if `gh` is unavailable or returns an error.

2. **Detect unpushed local `main` commits in `reconcile --online` and `doctor --online` (`scripts/wiki.mjs`, `scripts/wiki.test.mjs`):**
   - Compare local `HEAD` against `origin/main` (via `git rev-list --left-right --count HEAD...origin/main`) in the wiki repository during `reconcile --online` / `doctor --online` and surface a clear diagnostic whenever local `main` has unpushed commits ahead of `origin/main` so local-only wiki commits do not skip hosted cross-OS `wiki-check` CI.

3. **Prevent macOS raw `tmpdir()` test regressions (`scripts/wiki.test.mjs`):**
   - Add a focused unit test in `scripts/wiki.test.mjs` covering:
     - `reconcile --online` and `doctor --online` passing when latest `main` workflow runs on wiki + product repos are `success` (even if an older run failed),
     - failing loudly with `ci_failure` when the latest completed `main` run for either the wiki repo or a product repo is `failure`/`cancelled`/`timed_out`,
     - surfacing unpushed wiki `main` commits when `HEAD` is ahead of `origin/main`,
     - verifying no test file under `scripts/*.test.mjs` calls raw `tmpdir()` outside a `realpathSync.native(...)` wrapper (preventing macOS `/var -> /private/var` symlink regressions).

4. **Update Supervisor closeout policy (`AGENTS.md`, `runbooks/supervisor-dispatch.md`):**
   - Document concisely in `AGENTS.md` and `runbooks/supervisor-dispatch.md` (§8 / §9) that before rotating or halting at wave closeout, the Supervisor MUST push wiki `main`, verify `wiki-check` GitHub Actions passes across all OS runners, and remediate any failed `main` CI run surfaced by `reconcile --online` before starting new feature work.

## Problem Statement

Observed in Wave 38 (raised by operator):
- 9 consecutive `wiki-check` runs on `grewety/ai-coding-agent-skills-wiki` `main` (`47918109105`–`48207131342`) failed on `macos-latest` due to raw `tmpdir()` calls in `scripts/wiki.test.mjs` (fixed immediately in `8196d64`), because `reconcile --online` and `doctor --online` only checked git heads and open PRs and never audited `main` GitHub Actions health or unpushed wiki commits.

## Scope

1. `main`-branch Actions health check + unpushed-wiki-`main` check in `scripts/wiki.mjs` (`reconcile --online` and `doctor --online`).
2. Mocked-`gh` unit tests + static `canonicalTmp` hygiene test in `scripts/wiki.test.mjs`.
3. Concise closeout/startup CI-health contract updates in `AGENTS.md` and `runbooks/supervisor-dispatch.md`.

## Hard Invariants

- Offline `reconcile` and `doctor` remain 100% network-free with zero regressions.
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 warnings.
- Every temp path in `scripts/*.test.mjs` uses `realpathSync.native(tmpdir())` so `ubuntu-latest`, `windows-latest`, and `macos-latest` CI all pass.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`) or `briefs/**`.

## Done Looks Like

- `reconcile --online` and `doctor --online` detect and fail loudly on any failed latest `main` workflow run across wiki + configured product repos, flag unpushed wiki `main` commits, unit tests verify all paths plus `canonicalTmp` hygiene, and `AGENTS.md` + `runbooks/supervisor-dispatch.md` codify proactive `wiki-check` push verification.

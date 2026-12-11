---
title: Change Brief — Retry Transient GraphQL-vs-REST Check-Run Rollup Lag in pr-watch
type: brief
project: ai-coding-agent-skills
slug: pr-watch-retry-transient-incomplete-check-run-rollup
change_id: pr-watch-retry-transient-incomplete-check-run-rollup-01m9hypjptffx7e2mkavdhdejb
github_issue: 589
prs: "592, 594"
lane: shipped
status: shipped
stage: implementing
worktree_head: 3646731865348824fb85d57e049fb4b6cf854a8a
next_action: Driver W75-B implementing retryable rollup lag in pr-watch & 1.24.10 sync
track: loop-improvement
priority: 85
depends_on: none
scope_paths: skills/software-development/openspec-delivery/scripts/evidence-cli.mjs, skills/software-development/openspec-delivery/SKILL.md, .claude-plugin/marketplace.json, CHANGELOG.md, AGENTS.md, README.md, skills/software-development/AGENTS.md, docs/worker-runtime.md, docs/openspec-workflow.md, docs/claude-installation.md, docs/openspec-installation.md, tests/pr-watch.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 01f57391
receipt_sha256: none
summary: "Made transient GraphQL-vs-REST check-run rollup lag retryable during pr-watch --settle-all while preserving fail-closed exact-head verification and bumping openspec-delivery to 1.24.10 (Issue #589, PR #592 at 01f57391, Archive PR #594 at f5ce462d)"
---

# Change Brief: Retry Transient GraphQL-vs-REST Check-Run Rollup Lag in `pr-watch`

## Goal

Eliminate the flaky observation-1 `pr-watch --settle-all` abort observed live on Wave 74 Archive PR `#587` (`{"state":"unverified","observations":1,"detail":"Incomplete check-run rollup"}`, immediately followed by a clean `state: "complete"` pass 2 seconds later):

1. **Treat transient GraphQL-vs-REST check-run count lag as retryable during `pr-watch --settle-all` polling in `skills/software-development/openspec-delivery/scripts/evidence-cli.mjs`:**
   - Currently `readPullRequest` (`evidence-cli.mjs:166-167`) executes `need(runs.length === checkRunCount, 'Incomplete check-run rollup')` unconditionally on the first pass, immediately aborting `pr-watch` as `state: "unverified"` whenever GitHub's GraphQL `statusCheckRollup` lags REST `commits/<sha>/check-runs` by ~100 ms right after a PR is created or new check runs register — even though lines `195-200` already handle rollup-vs-REST lag on the confirmation pass by returning `{ ..., checksChanged: true }` to keep polling!
   - When `settleAll` is true and `runs.length !== checkRunCount` (or a check-run match is transiently missing because GraphQL and REST observed adjacent snapshots during registration), return `{ head: value.headRefOid, prState: value.state, checks, checksChanged: true, incompleteRollup: true }` (or equivalent retryable snapshot) so `pr-watch` keeps polling on `intervalMs` until the rollup settles cleanly within `timeoutMs`, while still failing closed with an explicit unverified/timeout outcome if the rollup never reconciles before `timeoutMs` (preserving fail-closed behavior for stale `head_sha`, invalid run IDs, duplicate run IDs, and non-`settleAll` callers).
2. **Add deterministic unit regression tests in `tests/pr-watch.test.mjs`:**
   - Test that `pr-watch --settle-all` recovers cleanly when observation 1 sees a transient GraphQL-vs-REST check-run count mismatch (`runs.length !== checkRunCount`) and observation 2 sees a consistent settled rollup.
   - Test that `pr-watch --settle-all` still fails closed when the count mismatch persists until `timeoutMs` (and keep all existing `Incomplete check-run rollup` / `Ambiguous or stale check-run readback` tests passing).
3. **Synchronize `openspec-delivery` version bump (`1.24.9` -> `1.24.10`) across all companion docs, marketplace, changelog, and packaging tests, plus OpenSpec artifacts (`skip_specs: true`):**
   - Bump `openspec-delivery` and `openspec-development` from `1.24.9` to `1.24.10` across `skills/software-development/openspec-delivery/SKILL.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`, `skills/software-development/AGENTS.md`, `docs/worker-runtime.md`, `docs/openspec-workflow.md`, `docs/claude-installation.md`, `docs/openspec-installation.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, and `tests/release-notes.test.mjs`.
   - Author OpenSpec change artifacts (`skip_specs: true`) under `openspec/changes/pr-watch-retry-transient-incomplete-check-run-rollup-01m9hypjptffx7e2mkavdhdejb/`.

## Scope

1. `skills/software-development/openspec-delivery/scripts/evidence-cli.mjs`
2. `tests/pr-watch.test.mjs`
3. Synchronized `openspec-delivery` `1.24.10` version companions (`skills/software-development/openspec-delivery/SKILL.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`, `skills/software-development/AGENTS.md`, `docs/worker-runtime.md`, `docs/openspec-workflow.md`, `docs/claude-installation.md`, `docs/openspec-installation.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`)
4. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Fail-closed guarantees MUST NOT weaken: `pr-watch` MUST NEVER report `state: "complete"` unless the final GraphQL rollup and REST check-run inventory agree 100% on count, `head_sha`, run IDs, and settled states.
- Keep `skills/software-development/openspec-delivery` within its file-count (`<= 50`) and `SKILL.md` character caps.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `tests/test-shards.mjs`, `openspec/specs/**`, `tests/delivery-preflight.test.mjs`, `tests/herdr-lifecycle-watch.test.mjs`, `tests/git-fixture-template.mjs`, `tests/delivery-runtime-setup.mjs`, or `tests/implementer-runtime-fixtures.mjs` (100% file-disjoint for 3-Driver parallel Wave 75).

## Done Looks Like

- `node --test tests/pr-watch.test.mjs tests/claude-packaging.test.mjs tests/well-known-skills.test.mjs tests/release-notes.test.mjs tests/documentation.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, local shift-left `opengrep-cli` SAST scan on `evidence-cli.mjs`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings.

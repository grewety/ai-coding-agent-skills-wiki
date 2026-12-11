---
title: Change Brief — Wire Default Bounded Host OAuth Refresh and Scratch Cleanup Retries in run-readonly-review
type: brief
project: ai-coding-agent-skills
slug: readonly-review-default-host-oauth-refresh-and-scratch-retry
change_id: readonly-review-default-host-oauth-refresh-and-scratch-retry-01m9j38x6wg4z8qkhhnhf48t8k
github_issue: 603
lane: shipped
status: shipped
stage: implementing
worktree_head: e42ecc00
next_action: Driver W77-B implementing default host OAuth refresh, scratch retries, and spec delta in worktree
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/run-readonly-review.mjs, tests/run-readonly-review.test.mjs
scope_specs: worktree-readonly-review
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 8f205c9d
receipt_sha256: 1a674380
prs: "606, 608"
summary: "Wired default bounded 10s host OAuth refresh for --host-auth CLI invocations and added maxRetries: 6, retryDelay: 50 to launchWindowsHostClaude scratch cleanup in scripts/run-readonly-review.mjs with offline regression tests and worktree-readonly-review spec sync (Issue #603, PR #606 at 8f205c9d, Archive PR #608 at 1a674380)"
---

# Change Brief: Wire Default Bounded Host OAuth Refresh and Scratch Cleanup Retries in run-readonly-review

## Goal

Eliminate the expired-OAuth stop-and-retry roundtrip hit on both Wave 76-A (`#595`) and Wave 76-C (`#597`) — where `scripts/run-readonly-review.mjs` ALREADY implements bounded `10_000 ms` `AbortController` refresh orchestration in `hostOAuthToken(hostEnv, now, platform, refreshOAuth)`, yet its CLI entrypoint (`runReview(process.argv.slice(2))`) leaves `refreshOAuth` undefined so every expired Claude OAuth token fails immediately and forces a manual `claude -p "Reply with OK." ...` shell roundtrip — and harden Windows scratch directory teardown:

1. **Wire a bounded default `refreshOAuth` implementation for `--host-auth` in `scripts/run-readonly-review.mjs`:**
   - Provide a default non-interactive `refreshOAuth({ config, signal })` used when `--host-auth` runs via the CLI (or when `refreshOAuth` is not explicitly overridden by tests, while preserving `refreshOAuth: null` / explicit injection in unit tests so unit tests never spawn real `claude`).
   - Resolve the native `claude` executable outside the target repository (`resolveExecutable("claude", { excluded })` or `options.executable`), invoke it non-interactively with `["-p", "Reply with OK.", "--tools", "", "--disallowedTools", "mcp__*", "--permission-mode", "plan", "--no-session-persistence"]`, `stdio: ["ignore", "ignore", "ignore"]`, minimal host env with `CLAUDE_CONFIG_DIR: config`, `windowsHide: true`, and honor `signal` abort inside the existing `10_000 ms` deadline, failing closed with the exact existing guidance message if refresh fails or credentials remain expired.
2. **Add bounded retry options to `launchWindowsHostClaude` scratch cleanup in `scripts/run-readonly-review.mjs`:**
   - Update `await rm(scratch, { recursive: true, force: true })` (around line 530) to include `maxRetries: 6, retryDelay: 50` so transient Windows `EBUSY`/`ENOTEMPTY` handles right after Claude exits do not fail a completed review.
3. **Add unit regression tests in `tests/run-readonly-review.test.mjs`:**
   - Cover default refresh command arguments/env/stdin isolation, abort-signal cancellation/fail-closed behavior, and verify that existing injected `refreshOAuth` tests continue passing deterministically without spawning live network calls.
4. **Author concise OpenSpec spec delta for `openspec/specs/worktree-readonly-review/spec.md` (`skip_specs` omitted / `false`):**
   - Document default bounded host OAuth refresh on expired `--host-auth` credentials and fail-closed fallback guidance (`openspec/specs/worktree-readonly-review/spec.md` is `19,869 B`, plenty of headroom below `45,000 B`).

## Scope

1. `scripts/run-readonly-review.mjs`
2. `tests/run-readonly-review.test.mjs`
3. OpenSpec change artifacts including `specs/worktree-readonly-review/spec.md` delta (`skip_specs` omitted / `false`)

## Hard Invariants

- Never log, echo, or leak OAuth access/refresh tokens or `.credentials.json` contents in stdout, stderr, or errors.
- Keep `scripts/run-readonly-review.mjs` strictly `< 49,500 B` (currently `38,244 B`).
- Never bypass read-only tool restrictions or repository-exclusion checks when resolving `claude` for refresh.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `skills/**`, `.github/workflows/**`, or any test file assigned to Wave 77-C (100% file-disjoint for 3-Driver parallel Wave 77).

## Done Looks Like

- `node --test tests/run-readonly-review.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings.

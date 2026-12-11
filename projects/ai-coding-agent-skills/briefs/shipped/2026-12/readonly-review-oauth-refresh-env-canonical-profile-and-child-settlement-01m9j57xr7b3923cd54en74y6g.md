---
title: Change Brief — Harden Default OAuth Refresh Env, Canonical Profile Guard, Child Settlement, and Scratch-Retry Coverage
type: brief
project: ai-coding-agent-skills
slug: readonly-review-oauth-refresh-env-canonical-profile-and-child-settlement
change_id: readonly-review-oauth-refresh-env-canonical-profile-and-child-settlement-01m9j57xr7b3923cd54en74y6g
github_issue: 610
lane: shipped
status: shipped
stage: implementing
next_action: Driver W78-B hardening default OAuth refresh env, canonical profile guard, and child settlement
worktree_head: 1a674380f9285f19dc1901d11685fb24ed7cd458
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/run-readonly-review.mjs, tests/run-readonly-review.test.mjs
scope_specs: worktree-readonly-review
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: a89a307190a112db8e4c7fd321eb8255b4bdf8b0
receipt_sha256: none
prs: "614, 615"
summary: "Hardened default Claude OAuth refresh with canonical profile containment, sanitized PATH/temp/CA/proxy env forwarding, bounded 1s SIGKILL child settlement, and offline scratch-retry unit coverage"
---

# Change Brief: Harden Default OAuth Refresh Env, Canonical Profile Guard, Child Settlement, and Scratch-Retry Coverage

## Goal

Close all 4 actionable Wave 77-B (`#603`) R1 low advisory findings in `scripts/run-readonly-review.mjs` and `tests/run-readonly-review.test.mjs` so default host OAuth refresh works reliably across proxied/Windows hosts, resists symlink/junction profile escapes, settles killed child processes cleanly, and verifies scratch cleanup retries under test:

1. **Canonicalize `CLAUDE_CONFIG_DIR` before launching refresh (Wave 77-B R1 low #1, line ~560):**
   - Resolve the canonical real path of `config` (falling back cleanly to canonicalizing the nearest existing ancestor when the leaf does not yet exist) before verifying that it stays outside the target repository checkout and Git metadata directories, rejecting symlink/junction escapes into the repo or `.git`.
2. **Forward essential host/proxy/temp environment variables to the default refresh child (Wave 77-B R1 low #2, line ~562):**
   - Alongside `CLAUDE_CONFIG_DIR`, `HOME`, `USERPROFILE`, `APPDATA`, `LOCALAPPDATA`, and `SystemRoot`, selectively forward defined host runtime/network variables (`PATH`, `TEMP`, `TMP`, `HTTPS_PROXY`, `HTTP_PROXY`, `NO_PROXY`, `https_proxy`, `http_proxy`, `no_proxy`, `NODE_EXTRA_CA_CERTS`, `SSL_CERT_FILE`, `SSL_CERT_DIR`) without forwarding arbitrary secrets or API keys, so default refresh succeeds on Windows and corporate/proxied hosts wherever manual `claude -p` succeeds.
3. **Await bounded child exit settlement on abort/deadline (Wave 77-B R1 low #3, line ~606):**
   - When the `10_000 ms` deadline or caller `signal` fires, send `SIGKILL` to the refresh child and wait for `exit`/`close` (bounded by a short grace timer, e.g., `1_000 ms`, `unref()`-safe) before rejecting so no lingering child process writes `.credentials.json` after failure has been reported.
4. **Add deterministic unit regression coverage (Wave 77-B R1 low #4):**
   - Add offline unit tests in `tests/run-readonly-review.test.mjs` covering: (a) symlink/junction `CLAUDE_CONFIG_DIR` pointing inside the repo/Git dir rejected before spawning refresh, (b) proxy/CA/`TEMP`/`PATH` env forwarding without leaking unrelated secret vars, (c) killed refresh child settlement before rejection on abort, and (d) `launchWindowsHostClaude` scratch cleanup passing `{ recursive: true, force: true, maxRetries: 6, retryDelay: 50 }` (e.g., via injectable `rm` option or exported helper option tested directly without flaky OS locks).
5. **Update `openspec/specs/worktree-readonly-review/spec.md` concisely (`skip_specs` omitted / `false`):**
   - Document canonical profile containment, selective proxy/temp/PATH env forwarding, and bounded child settlement on refresh abort (`worktree-readonly-review/spec.md` is `20,778 B`, well below `45,000 B`).

## Scope

1. `scripts/run-readonly-review.mjs`
2. `tests/run-readonly-review.test.mjs`
3. OpenSpec change artifacts including `specs/worktree-readonly-review/spec.md` delta (`skip_specs` omitted / `false`)

## Hard Invariants

- Never log, echo, or leak OAuth access/refresh tokens, `.credentials.json` contents, or unrelated host secret env vars in stdout, stderr, or errors.
- Keep `scripts/run-readonly-review.mjs` strictly `< 49,500 B` (currently `40,399 B`).
- Never bypass read-only tool restrictions (`--tools ""`, `--disallowedTools mcp__*`, `--permission-mode plan`, `--no-session-persistence`) or repository-exclusion checks.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `scripts/build-distribution.mjs`, `scripts/build-well-known-skills.mjs`, `scripts/check-candidate.mjs`, `scripts/install-local-skills.mjs`, `scripts/worktree-lifecycle.mjs`, `tests/agent-setup.test.mjs`, `skills/**`, or `.github/workflows/**` (100% file-disjoint for 3-Driver parallel Wave 78).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/run-readonly-review.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings.

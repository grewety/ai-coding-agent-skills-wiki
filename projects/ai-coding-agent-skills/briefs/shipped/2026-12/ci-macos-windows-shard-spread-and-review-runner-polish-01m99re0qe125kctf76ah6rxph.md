---
title: Change Brief — macOS/Windows CI Shard Spread and Review/Preflight Runner Polish
type: brief
project: ai-coding-agent-skills
slug: ci-macos-windows-shard-spread-and-review-runner-polish
change_id: ci-macos-windows-shard-spread-and-review-runner-polish-01m99re0qe125kctf76ah6rxph
github_issue: 303
lane: shipped
status: shipped
stage: implementing
worktree_head: 946b60ba7040dd9cbf7d39d00a90a95a73ad4c7a
next_action: Driver W18-A implementing CI shard spread and review/preflight polish
track: loop-improvement
priority: 90
depends_on: none
scope_paths: scripts/test-shard.mjs, scripts/run-readonly-review.mjs, scripts/check-candidate.mjs, tests/test-shard.test.mjs, tests/run-readonly-review.test.mjs, tests/check-candidate.test.mjs
scope_specs: native-test-scheduling, worktree-readonly-review, delivery-preflight-automation
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: d5e911d6a4e3ca24cd1ff3f16fc2d15edc5eb257
receipt_sha256: none
prs: "306, 307, 308, 309"
summary: "Wave 18 shipped Windows/macOS CI shard spread + review/preflight polish (#306), wiki mechanical companions + 100%-capped spec headroom relief (#307), default Supervisor rotation pane cleanup + pr-watch retry + fast-gate policy (#308), and combined archive (#309)"
---

# Change Brief: macOS/Windows CI Shard Spread and Review/Preflight Runner Polish

## Goal

Cut 3–4 minutes off the 3-OS CI critical path and eliminate the minor review/preflight rough edges surfaced during Wave 17 PRs (#300, #301):
1. Spread the 4 heaviest Windows test suites individually across `windows-latest (1/4..4/4)` AND rebalance `macos-latest (1/2 vs 2/2)` (`9m24s` vs `3m34s` on PR #301) so both Windows and macOS shards finish tightly around `<= 6m`.
2. Harden `scripts/run-readonly-review.mjs` (`parseVerdict` extracting a fenced JSON block even when the reviewer prefixes a 1-line prose preamble, trimming `claudeAiOauth.accessToken`, and rejecting expired `expiresAt` tokens fail-closed before launching the sandbox probe).
3. Harden `scripts/check-candidate.mjs` (`script_sast_sinks` nested template / `&&` / `||` / `case` tokenizer edge cases, file-named oversized-script diagnostic, and checking `packages/delivery-wiki-cli/package.json` version parity with `wiki-delivery-sync` so `wiki_npm_prepack` mismatches are caught in `< 2s`).

## Problem Statement

Observed across Wave 17 PRs (#300, #301):
- PR #300 eliminated the near-empty `40s` `windows-latest (1/4)` shard (`4m28s`/`4m27s` on #300/#301, `2/4` at `4m10s–5m39s`), but `windows-latest (3/4)` (`9m08s–9m44s`) and `macos-latest (1/2)` (`9m24s` vs `3m34s` on `macos 2/2`) still dictate the ~9.5m CI critical path.
- `scripts/run-readonly-review.mjs --prior-review` rejected W17-A's Claude Opus R1 JSON envelope because Claude prefixed one sentence before ```` ```json ````; Claude Opus R1 also flagged untrimmed `accessToken` and missing `expiresAt` pre-launch validation.
- W17-B hit a preventable `wiki_npm_prepack` failure because `scripts/check-candidate.mjs` did not check `packages/delivery-wiki-cli/package.json` against `wiki-delivery-sync`'s version; Claude Opus R1 also noted nested-template/`&&`/`||`/`case` tokenizer edge cases and generic `readClosed` size errors in `script_sast_sinks`.

## Scope

1. **Windows 4-shard & macOS 2-shard rebalance (`scripts/test-shard.mjs`, `tests/test-shard.test.mjs`):**
   - Spread the 4 heaviest suites across distinct Windows shards `1/4..4/4` and add/recalibrate macOS 2-shard weights from Wave 17 PR #300/#301 timings (`1/2` `9m24s` vs `2/2` `3m34s`) so both OS matrices target `<= 6m` max shard duration.
   - Preserve `union === allTestFiles`, pairwise disjointness, and determinism.
2. **Review runner polish (`scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`):**
   - Allow `parseVerdict` to extract a single valid fenced ```` ```json ... ``` ```` block when preceded by brief non-JSON prose (still rejecting ambiguous/multiple JSON blocks or tampered fields).
   - Trim `claudeAiOauth.accessToken` (matching `CLAUDE_CODE_OAUTH_TOKEN` handling) and fail closed before launch when `claudeAiOauth.expiresAt` is a numeric timestamp in the past.
3. **Preflight self-gate polish (`scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`):**
   - Handle nested template literals and `&&`/`||`/`case` regex-preceding tokens cleanly in `script_sast_sinks`, and include the offending filename + byte cap in oversized-script errors.
   - Verify `packages/delivery-wiki-cli/package.json` version matches `wiki-delivery-sync` in `checkVersions()`.

## Hard Invariants

- Never skips or drops any test file across Windows, macOS, or Ubuntu shards (`union === allTestFiles`, pairwise disjoint, deterministic).
- Never weakens `run-readonly-review.mjs` read-only boundaries, worktree immutability, or strict verdict schema validation.
- Does not touch `AGENTS.md`, `skills/**`, or `openspec/specs/{openspec-integration,release-train-supervision,contained-independent-review,delivery-wiki,pr-watch-snapshot,path-containment-and-self-improvement}` (disjoint from siblings `mechanical-companions-and-spec-headroom-relief-01m99re0sezbdm97jpjv2w1vr5` and `supervisor-rotation-pane-cleanup-and-pr-watch-hardening-01m99txgk2efqcccvqn63xfw8r`).

## Non-Goals

- Modifying `skills/**` packages or editing `AGENTS.md` / top-level spec headroom (owned by sibling brief `mechanical-companions-and-spec-headroom-relief-01m99re0sezbdm97jpjv2w1vr5`).

## Done Looks Like

- Both `windows-latest (1/4..4/4)` and `macos-latest (1/2..2/2)` finish tightly balanced around `<= 6m` in CI.
- `run-readonly-review.mjs --prior-review` parses prose-prefixed fenced Claude JSON cleanly, trims OAuth tokens, and fails before launch on expired `expiresAt`.
- `check:candidate` catches `packages/delivery-wiki-cli/package.json` version drift and nested-template SAST edge cases locally in `< 5s`.

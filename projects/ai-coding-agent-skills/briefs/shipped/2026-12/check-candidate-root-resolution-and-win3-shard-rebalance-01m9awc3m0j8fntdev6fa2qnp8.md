---
title: Change Brief — Check-Candidate Root Resolution, Win3 Shard Rebalance, and Fast Driver Gates
type: brief
project: ai-coding-agent-skills
slug: check-candidate-root-resolution-and-win3-shard-rebalance
change_id: check-candidate-root-resolution-and-win3-shard-rebalance-01m9awc3m0j8fntdev6fa2qnp8
github_issue: "#350"
lane: shipped
status: shipped
stage: implementing
worktree_head: cb22df8d27b939bc3cd43af39a57f68759a3aca6
next_action: Driver W27-A implementing OpenSpec change and targeted gates in isolated worktree
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/shard-weights.json, scripts/test-shard.mjs, tests/check-candidate.test.mjs, tests/test-shard.test.mjs
scope_specs: native-test-scheduling, openspec-integration
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 4db08afe88b0dc3494569b0709cbb8bdd93e67f2
receipt_sha256: none
prs: "352, 353, 359"
summary: "Wave 27 shipped CWD-independent check-candidate + win32 shard rebalance + fast Driver gate rule (#352, 45a61e3), pr-watch pending aggregate-check support + delivery-wiki spec polish (#353, 73f8e3c), combined OpenSpec archive (#359, 4db08af), and wiki ASCII unknown-status hints + byte-exact recap idempotency + companions (0d733ac)"
---

# Change Brief: Check-Candidate Root Resolution, Win3 Shard Rebalance, and Fast Driver Gates

## Goal

Capture the top three Wave 26 speed and unblocking wins and close the Wave 26-A / Archive Claude R1 low wording advisories:

1. **Make `scripts/check-candidate.mjs` CWD-independent (`scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`):**
   - Resolve the repository root from `--repo <path>` (or default to the script's own checkout via `import.meta.url` rather than `process.cwd()`), so invoking `node <worktree>/scripts/check-candidate.mjs --base origin/main --json` from an external Supervisor vault never scans the wrong checkout and emits misleading failures.
   - Add regression tests in `tests/check-candidate.test.mjs` verifying external-CWD execution and explicit `--repo <path>`.
2. **Pull the last `>5m` CI shard (`windows (3/6)`) below `5m` (`scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `native-test-scheduling` delta):**
   - Wave 26 live `TEST_SHARD_TIMINGS_MS` runs (PR `#347` `run 48062630871` and PR `#348` `run 48064496411`) brought ALL 3 macOS shards `<5m` (`4m51s`, `3m41s`, `3m36s`) and 5/6 Windows shards `<5m` (`4m11s–4m54s`), leaving only `windows (3/6)` above `5m` (`5m42s–6m12s`: `protected-finish.test.mjs` `222s` + `low-touch-delivery.test.mjs` `141s` + `review-direct-receipts.test.mjs` `62s`).
   - Calibrate `win32` shard weights and hotspot cohorts so `protected-finish.test.mjs` is separated from `low-touch-delivery.test.mjs` on 6 Windows shards, targeting all 10 CI shards `<5m`.
3. **Clarify fast Driver local-gate contract (`AGENTS.md`, `openspec-integration` delta):**
   - Clarify in `AGENTS.md` that linked-worktree Drivers executing scoped changes run targeted affected `node --test` suites + `npm run build` + `openspec validate --all --strict` + `npm run validate:openspec -- --require-issue` + `npm run check:candidate` locally (reserving the full unsharded Windows `npm test` for CI's 10-shard matrix or explicit operator request), eliminating the ~15–17m redundant local `npm test` wait observed on Wave 26-A.
4. **Close Wave 26 Archive / W26-A Claude R1 low advisories (`openspec/specs/openspec-integration/spec.md`, `CHANGELOG.md`):**
   - Restore explicit fail-closed wording in `openspec-integration/spec.md`: `reject pending a clean isolated exact-candidate run` (`Candidate context contamination`), `WHEN generated output passes safe-path checks THEN allow only approved output` (`Approved generated output`), and `static assertions` (`Read matrix assertions from JavaScript`), keeping post-archive size `<= 34,000 B`.
   - Restore the omitted `1.24.7` / `0.38.7` / `1.28.7` version reference in `CHANGELOG.md` Unreleased history.

## Problem Statement

Observed in Wave 26:
- Invoking `node <wt>/scripts/check-candidate.mjs` from `$WIKI_ROOT` silently audited `$WIKI_ROOT` instead of `<wt>`.
- Driver W26-A passed all 6 phase gates at `11m47s` then spent +17m running unsharded local Windows `npm test` (hitting concurrent-worktree fixture contention) solely because `AGENTS.md` lacked an explicit targeted-suite Driver rule.
- `windows (3/6)` (`5m42s–6m12s`) is the sole remaining CI shard above 5m across all 10 matrix runners.
- Wave 26 Archive Claude R1 flagged 3 minor wording regressions in `openspec-integration/spec.md` and an omitted `1.24.7`/`0.38.7` mention in `CHANGELOG.md`.

## Scope

1. Add `--repo` / `import.meta.url` root resolution to `scripts/check-candidate.mjs` + unit tests in `tests/check-candidate.test.mjs`.
2. Rebalance `win32` weights in `scripts/shard-weights.json` / `scripts/test-shard.mjs` / `tests/test-shard.test.mjs` + `native-test-scheduling` delta.
3. Clarify Driver local verification gates in `AGENTS.md`, restore the 3 wording clauses in `openspec-integration/spec.md` (`<= 34,000 B`), and update `CHANGELOG.md`.

## Hard Invariants

- `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `openspec-integration/spec.md <= 34,000 B` post-archive.
- 100% disjoint from sibling Wave 27 brief `pr-watch-pending-aggregate-checks-and-delivery-wiki-spec-polish-01m9awc3p345rpb6j1jzj3bscw` (does not touch `skills/software-development/openspec-delivery`, `skills/delivery-operations/release-train-supervisor`, `tests/pr-watch*.test.mjs`, `openspec/specs/delivery-wiki`, or `openspec/specs/openspec-protected-finish`).

## Non-Goals

- Modifying `pr-watch` or `delivery-wiki/spec.md`.

## Done Looks Like

- `check-candidate.mjs` works from any external CWD and with `--repo`, `windows (3/6)` separates `protected-finish.test.mjs` from `low-touch-delivery.test.mjs`, `AGENTS.md` documents targeted Driver local verification, `openspec-integration/spec.md` restores all 3 wording clauses `<= 34,000 B`, and all gates pass.

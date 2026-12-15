---
title: Change Brief — Main-Push Docs Fast Path and OpenSpec Lint Hardening
type: brief
project: ai-coding-agent-skills
slug: ci-main-push-docs-fast-path-and-openspec-lint-hardening
change_id: ci-main-push-docs-fast-path-and-openspec-lint-hardening-01m9bah1tk77tskbp03qw2f18a
github_issue: 370
prs: "373, 374"
lane: shipped
status: shipped
stage: pr-checks
worktree_head: 830454004c02775bc8093bb3c859db5b828f2e35
next_action: "Rebased onto 9a69d48d; waiting for PR #373 CI and Aikido checks"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: .github/workflows/ci.yml, .github/AGENTS.md, scripts/validate-openspec-metadata.mjs, tests/agent-setup.test.mjs, tests/ci-supply-chain.test.mjs, tests/openspec-metadata.test.mjs, tests/test-shard.test.mjs
scope_specs: ci-supply-chain, native-test-scheduling, openspec-integration
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 62a11ce87efd80704b09c24bbb58cafae4c491bf
receipt_sha256: none
summary: "Added fail-closed docs/OpenSpec-only main push fast path with per-SHA concurrency isolation and 12 fast suites, hardened OpenSpec scenario bullet lint and shard calibration coverage, and fixed Windows agent-setup.test.mjs EBUSY PATH poisoning (#370, PR #373, archive PR #374)"
---

# Change Brief: Main-Push Docs Fast Path and OpenSpec Lint Hardening

## Goal

Eliminate wasteful 11-job native CI matrix runs on `push` to `main` for docs/OpenSpec-only commits (such as combined OpenSpec archive merges, which currently force 2 `macos-latest` arm64 + 8 `windows-latest` runners unnecessarily and add macOS pool contention), and close W29-A Claude Opus 5.5 R1 low advisories across `scripts/validate-openspec-metadata.mjs`, `tests/test-shard.test.mjs`, and `native-test-scheduling` spec:

1. **Extend `.github/workflows/ci.yml` `classify` fast path to docs/OpenSpec-only `push` commits on `main` (`.github/workflows/ci.yml`, `.github/AGENTS.md`, `tests/ci-supply-chain.test.mjs`, `native-test-scheduling` delta):**
   - Currently `classify` in `.github/workflows/ci.yml` hard-returns `fast_path: false` whenever `EVENT_NAME !== 'pull_request'`, so every Wave archive merge to `main` (touching only `openspec/**`) spawns all 11 native jobs including 2 `macos-latest` arm64 runners even though it only modifies OpenSpec artifacts.
   - Extend `classify` fail-closed to ALSO evaluate `EVENT_NAME === 'push'` on `main` when `github.event.before` and `github.sha` are valid 40-char SHAs (non-zero, non-force-push ancestor verified via `git merge-base --is-ancestor`), diffing `before..sha` NUL-delimited with the exact same `allowedPath` allowlist (`openspec/**`, `docs/**`, `README.md`, `AGENTS.md`, `.github/AGENTS.md`). Any non-ancestor push, empty diff, checkout failure, or path outside the allowlist still falls back fail-closed to the full 11-job native matrix.
   - Update `.github/AGENTS.md`, `tests/ci-supply-chain.test.mjs`, and `native-test-scheduling` delta spec (also closing W29-A R1 Low #1 by explicitly clarifying the 2-shard macOS trade-off vs the 270s/300s hosted wall-time targets).
2. **Harden OpenSpec scenario bullet lint & shard weight completeness guard (`scripts/validate-openspec-metadata.mjs`, `tests/openspec-metadata.test.mjs`, `tests/test-shard.test.mjs`, `openspec-integration` delta):**
   - Close W29-A R1 Low #4 in `scripts/validate-openspec-metadata.mjs`: reject alternative list markers (`* WHEN`, `+ THEN`, `1. AND`), colon-suffixed keywords (`**WHEN**:`, `WHEN:`), and case-insensitive bare `when`/`then`/`and` scenario lines while still skipping fenced code blocks and immutable `openspec/changes/archive/`. Add regression tests in `tests/openspec-metadata.test.mjs` and document concisely in `openspec-integration` delta (`<= 33,800 B` projected).
   - Close W29-A R1 Low #2/#3 in `tests/test-shard.test.mjs`: add a clean inventory-coverage assertion confirming all current `tests/*.test.mjs` files remain calibrated in `scripts/shard-weights.json` (while preserving the unmeasured-file fallback test for synthetic new files) and give macOS model wall guard sensible headroom over the ~338s two-lane bound.
3. **Fix `tests/agent-setup.test.mjs` Windows `EBUSY` -> `process.env.PATH` poisoning root cause (`tests/agent-setup.test.mjs`):**
   - On Wave 29 post-merge `main` push run `48115258744` (`windows-latest (8/8)`, job `147650941485`), Test 36 (`setup previews exact bytes...`) hit `EBUSY` inside `t.after(() => removeFixture(root))`, which was registered BEFORE `t.after(() => { process.env.PATH = previousPath; })`. When `removeFixture` threw `EBUSY`, Node aborted subsequent `t.after` hooks, leaving `process.env.PATH` permanently poisoned to the deleted/locked temp dir — causing Test 38 (`Windows shim probe settles the descendant on timeout`) to fail all 4 attempts in `11–12 ms` (`shim entry was not witnessed`) because `observeWindowsShim` could no longer resolve `python` on `PATH`.
   - Fix `fixture(t)` in `tests/agent-setup.test.mjs` so `process.env.PATH` is ALWAYS restored unconditionally BEFORE (and independently of, e.g. via `try { ... } finally { ... }` or restoring `PATH` first) `removeFixture(root)` so teardown errors can never leak poisoned `PATH` into later tests.
   - Strengthen `removeFixture(root)` on Windows with an explicit bounded retry loop for transient `EBUSY`/`EPERM`/`ENOTEMPTY` (covering `~5s` stepped backoff) while still failing closed on persistent errors, and add a focused unit assertion verifying `PATH` restoration even on teardown error.

## Problem Statement

Observed in Wave 29:
- Every combined archive merge (PR `#369`) triggered a full 11-job `push: main` `Verify skills` run on `openspec/**`-only changes, consuming macOS arm64 and Windows runner capacity unnecessarily.
- W29-A Claude Opus 5.5 R1 noted minor edge-case gaps in the bullet-format regex (`* WHEN`, `+ THEN`, `**WHEN**:`), `shard-weights.json` drift detection, and macOS target wording in `native-test-scheduling`.

## Scope

1. Extend `.github/workflows/ci.yml` `classify` fail-closed fast path to docs/OpenSpec-only `push` commits on `main` + `.github/AGENTS.md` + `tests/ci-supply-chain.test.mjs` + `native-test-scheduling` delta.
2. Harden `scripts/validate-openspec-metadata.mjs` bullet lint + `tests/openspec-metadata.test.mjs` + `tests/test-shard.test.mjs` + `openspec-integration` delta (`<= 33,800 B`).
3. Fix `tests/agent-setup.test.mjs` `fixture(t)` `PATH` restore ordering and Windows `EBUSY` teardown retry budget.

## Hard Invariants

- Strictly fail-closed: any `push` to `main` touching code/scripts/skills/workflows/tests or with unverified `before..sha` ancestry MUST run the full 11-job native matrix.
- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 30 brief `contained-review-spec-headroom-and-pr-watch-cleanup-01m9bah1wn1vhs53ffgd9hk38a`).
- `openspec/changes/archive/` stays immutable verbatim; `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, `matrix_parity: passed`, `script_sast_sinks: passed`, and projected `openspec-integration/spec.md <= 33,800 B`.

## Non-Goals

- Modifying `skills/**`, `openspec/specs/contained-independent-review`, `openspec/specs/pr-watch-snapshot`, or `openspec/specs/release-train-supervision`.

## Done Looks Like

- Docs/OpenSpec-only `push: main` commits take the focused Ubuntu verification route while code pushes stay on the full 11-job native matrix, bullet lint catches `*`/`+`/`1.` and colon variants, shard weight calibration drift is guarded, and all gates pass with zero headroom alerts.

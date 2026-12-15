---
title: Change Brief — CLI Speed, Pages-Parity Concurrency, and Review Ergonomics
type: brief
project: ai-coding-agent-skills
slug: cli-speed-pages-parity-concurrency-and-review-ergonomics
change_id: cli-speed-pages-parity-concurrency-and-review-ergonomics-01m9bpe5d13d2187nq8594fxpq
github_issue: 375
prs: "377, 378, 379"
lane: shipped
status: shipped
stage: pr-checks
next_action: "Waiting for PR #378 native CI + Aikido checks to settle before squash-merge"
worktree_head: fea6b55ae77a78a686cdc9cbd99521df48dd2a90
track: loop-improvement
priority: 95
depends_on: none
scope_paths: scripts/verify-pages-parity.mjs, scripts/check-candidate.mjs, scripts/run-readonly-review.mjs, tests/pages-parity.test.mjs, tests/check-candidate.test.mjs, tests/run-readonly-review.test.mjs
scope_specs: ci-supply-chain, openspec-integration, worktree-readonly-review
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: f3670e8
receipt_sha256: none
summary: "Wave 31 shipped bounded-concurrency Pages parity (3.23s vs 2m35s, 48x faster), check-candidate --out, review BOM/OAuth ergonomics, openspec-integration/release-train-supervision/delivery-wiki headroom (all specs <=32.7KB) (#377, #378), combined archive (#379, f3670e8), and wiki session-rotation normalizeStderr & ordering tests (2e8815f5)"
---

# Change Brief: CLI Speed, Pages-Parity Concurrency, and Review Ergonomics

## Goal

Eliminate Wave 30's top local CLI/verification bottlenecks and restore `>= 2,300 B` headroom in `openspec/specs/openspec-integration/spec.md` (currently `33,773 B`, only `727 B` below `34,500 B`):

1. **Bounded-concurrency GitHub Pages byte parity (`scripts/verify-pages-parity.mjs`, `tests/pages-parity.test.mjs`):**
   - `verify-pages-parity.mjs` currently fetches all 181 distribution files strictly sequentially (`2m35s` in Wave 30).
   - Add bounded worker-pool concurrency (`concurrency = 8` default, validated `1..32`, optional 5th positional CLI arg or `--concurrency <n>` while preserving backward-compatible positional invocation `DIR BASE_URL [RETRIES] [DELAY_MS]`), preserving deterministic sorted `failures` output and exact retry/timeout semantics.
   - Add deterministic unit tests in `tests/pages-parity.test.mjs` verifying bounded concurrency (never exceeding the configured limit), deterministic failure ordering, and invalid concurrency rejection.
2. **BOM-free `--out <path>` on `check-candidate.mjs` & OAuth/BOM ergonomics on `run-readonly-review.mjs` (`scripts/check-candidate.mjs`, `scripts/run-readonly-review.mjs`, `tests/check-candidate.test.mjs`, `tests/run-readonly-review.test.mjs`):**
   - Add `--out <path>` to `scripts/check-candidate.mjs` to atomically write BOM-free UTF-8 JSON to disk (avoiding PowerShell `Out-File` UTF-8 BOM and `npm run` banner contamination when piping into `run-readonly-review.mjs --check-candidate`), with unit test coverage in `tests/check-candidate.test.mjs`.
   - In `scripts/run-readonly-review.mjs`, strip an optional leading UTF-8 BOM (`0xEF 0xBB 0xBF`) safely when reading `--check-candidate` JSON, and update the expired host OAuth error guidance from `claude -p "ok" --max-turns 1` (which exits `1` with `Error: Reached max turns (1)`) to `claude -p "ok" --max-turns 2` (or `claude auth login`), with unit tests in `tests/run-readonly-review.test.mjs`.
3. **Compact `openspec-integration/spec.md` (`<= 32,200 B`) & close W30-A R3 Low #3 (`openspec-integration` & `ci-supply-chain` deltas):**
   - Compact verbose scenario prose in `openspec/specs/openspec-integration/spec.md` via delta spec down to `<= 32,200 B` projected post-archive while strictly preserving every requirement title, every requirement-level `SHALL` clause and qualifier verbatim, every scenario title, and every `- **WHEN**`/`- **THEN**`/`- **AND**` bullet.
   - In `ci-supply-chain` delta spec, close W30-A R3 Low #3 by renaming `Route eligible pull requests to focused verification` → `Route eligible pull requests and main pushes to focused verification` via matching `## RENAMED Requirements` + `## MODIFIED Requirements`.

## Problem Statement

Observed in Wave 30:
- `verify-pages-parity.mjs` took `2m35s` fetching 181 files sequentially.
- Piping `npm run check:candidate -- --json` via PowerShell `Out-File` tripped `run-readonly-review.mjs` strict JSON parsing (`Invalid or duplicate JSON fields`), and the expired OAuth hint `claude -p "ok" --max-turns 1` exited `1` (`Reached max turns (1)`).
- `openspec/specs/openspec-integration/spec.md` sits at `33,773 B` (tightest spec in the repo).

## Scope

1. Bounded concurrency in `scripts/verify-pages-parity.mjs` + `tests/pages-parity.test.mjs`.
2. `--out <path>` in `scripts/check-candidate.mjs` + BOM-safe `--check-candidate` read & OAuth hint fix in `scripts/run-readonly-review.mjs` + unit tests.
3. `openspec-integration` compaction (`<= 32,200 B`) + `ci-supply-chain` requirement rename delta.

## Hard Invariants

- Strictly preserve backward-compatible `verify-pages-parity.mjs` CLI behavior, fail-closed checks, and deterministic sorted output.
- Zero dropped requirement titles, zero dropped requirement-level `SHALL` clauses/qualifiers, and intact `- **WHEN**`/`- **THEN**`/`- **AND**` bullets.
- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 31 brief `supervisor-spec-headroom-and-contained-review-polish-01m9bpe5f0wbb4a8vcvg4g5jx0`).
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR; `npm run check:candidate -- --base origin/main --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and projected `openspec-integration/spec.md <= 32,200 B`.

## Non-Goals

- Modifying `skills/**`, `openspec/specs/release-train-supervision`, `openspec/specs/contained-independent-review`, or `openspec/specs/delivery-wiki`.

## Done Looks Like

- `verify-pages-parity.mjs` supports bounded concurrency (`default 8`), `check-candidate.mjs --out` writes clean BOM-free JSON, `run-readonly-review.mjs` handles optional BOM and gives accurate OAuth refresh guidance, `openspec-integration` projects `<= 32,200 B` with zero normative loss, and all gates pass with zero headroom alerts.

---
title: Change Brief — CLI Help Hardening, Pages Parity Isolation, and Matrix Parity Symmetry
type: brief
project: ai-coding-agent-skills
slug: cli-help-hardening-parity-isolation-and-matrix-symmetry
change_id: cli-help-hardening-parity-isolation-and-matrix-symmetry-01m9c2j6rhmda8y1r0zhzvr7yv
github_issue: 396
prs: "397, 398, 399"
lane: shipped
status: shipped
stage: merged
worktree_head: 6000a46d7193b5f95aeafa908b89ad1a0b913c19
next_action: "Merged PR #397 (6000a46d); awaiting W35-A PR #398 merge for combined OpenSpec archive PR"
track: loop-improvement
priority: 88
depends_on: none
scope_paths: scripts/verify-pages-parity.mjs, tests/pages-parity.test.mjs, scripts/worktree-lifecycle.mjs, tests/worktree-lifecycle.test.mjs, scripts/check-candidate.mjs, tests/check-candidate.test.mjs
scope_specs: worktree-readonly-review
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 952be826c71f9b8d8b0e5586bb281aa00814ff06
receipt_sha256: none
summary: "Wave 35 shipped Windows csc.exe pre-warm + Wave 34 shard recalibration + delivery-ops/review-incremental fixture sharding (PR #398, all 13 CI jobs <= 4m14s, 0 flakes), CLI --help hardening + Pages parity isolation + symmetric Windows matrix parity (PR #397), combined archive PR #399 (952be82, 41s CI, 0-finding Claude closure), 4-profile sync, Publish skills, 181/181 live Pages parity (3.20s), and wiki session-rotation empty-diagnostic unification + real wave-plan subprocess test (fca6832, 68/68 dual-CWD tests)"
---

# Change Brief: CLI Help Hardening, Pages Parity Isolation, and Matrix Parity Symmetry

## Goal

Close all remaining actionable Wave 34 CLI/test ergonomics and Claude Opus 5.5 low advisories cleanly without touching any files in sibling Wave 35 brief `ci-windows-csc-prewarm-and-shard-recalibration-01m9c2j6pk1yqpsc30hcspa1x1`:

1. **Add `--help`/`-h` support to `scripts/verify-pages-parity.mjs` and isolate the default-limit reader-spy fixture (`tests/pages-parity.test.mjs`):**
   - During Wave 34 closeout, `node scripts/verify-pages-parity.mjs --help` failed with `Unknown option '--help'` instead of printing usage and exiting 0 cleanly.
   - Add clean `--help` / `-h` pre-parse support (stopping at `--`) to `scripts/verify-pages-parity.mjs` printing usage to stdout and exiting `0`, with unit tests in `tests/pages-parity.test.mjs`.
   - Close Wave 34-B Claude R1 Low #2: point the default-100-MiB reader-spy test in `tests/pages-parity.test.mjs` at a dedicated temporary directory containing a single regular file instead of walking all of `tests/fixtures/` so future fixture entries (e.g., symlinks) cannot cause unrelated test failures.

2. **Harden `scripts/worktree-lifecycle.mjs` pre-parse `--help`/`-h` token scanner (`tests/worktree-lifecycle.test.mjs`, `worktree-readonly-review` delta if needed):**
   - Close Wave 34-B Claude R1 Low #1: make the pre-parse help scanner option-value-aware for string-valued options (`--repo`, `--worktree`, `--branch`, `--base`) so a literal `-h`/`--help` passed as a string option value (e.g., `--branch -h`) is NOT misclassified as a help request, and handle grouped short flags cleanly (e.g., `-hj` or documenting exact token handling cleanly).
   - Add focused regression tests in `tests/worktree-lifecycle.test.mjs` covering `--branch -h` (must not falsely print help and exit 0) alongside existing `retire --help --base x` and `-- --help` cases.

3. **Make `matrix_parity` validate exact Windows shard count symmetrically with macOS (`scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`):**
   - Close Wave 34-A Claude R2 Low #3: update `matrix_parity` in `scripts/check-candidate.mjs` so it checks the expected Windows shard count (`8`) symmetrically alongside the expected macOS shard count (`4`) rather than checking exact count only for macOS and coverage-only for Windows.
   - Add focused unit tests in `tests/check-candidate.test.mjs` verifying `matrix_parity` fails when the Windows shard count mismatches the workflow matrix.

## Problem Statement

Observed in Wave 34 closeout and Claude Opus 5.5 reviews (`39c67ba`, `b07cf46`):
- `scripts/verify-pages-parity.mjs --help` exits non-zero with `Unknown option '--help'`.
- `tests/pages-parity.test.mjs` walks all of `tests/fixtures/` in its 100 MiB forwarding test, coupling it to unrelated fixture additions.
- `scripts/worktree-lifecycle.mjs` treats `--branch -h` as a help request because its pre-parse token scan ignores string-option arity.
- `scripts/check-candidate.mjs` `matrix_parity` enforces exact shard count for `macos-latest` (`4`) but only coverage for `windows-latest`.

## Scope

1. `--help`/`-h` support in `scripts/verify-pages-parity.mjs` + dedicated temp-dir isolation for the 100 MiB spy test in `tests/pages-parity.test.mjs`.
2. Option-value-aware pre-parse help guard in `scripts/worktree-lifecycle.mjs` + regression tests in `tests/worktree-lifecycle.test.mjs`.
3. Symmetric exact Windows shard count check in `scripts/check-candidate.mjs` + tests in `tests/check-candidate.test.mjs`.
4. OpenSpec change artifacts under `openspec/changes/cli-help-hardening-parity-isolation-and-matrix-symmetry-01m9c2j6rhmda8y1r0zhzvr7yv/`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 35 brief `ci-windows-csc-prewarm-and-shard-recalibration-01m9c2j6pk1yqpsc30hcspa1x1`).
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `npm run check:candidate -- --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`, `tests/review-direct-fixture.mjs`, `tests/delivery-operations*.test.mjs`, `tests/review-incremental.test.mjs`, or `openspec/specs/native-test-scheduling`.

## Done Looks Like

- `verify-pages-parity.mjs --help` exits 0 with usage, `pages-parity.test.mjs` uses an isolated temp dir for the 100 MiB spy test, `worktree-lifecycle.mjs` ignores `-h`/`--help` passed as option values, `check-candidate.mjs` enforces symmetric Windows+macOS shard counts, and all targeted + candidate gates pass.

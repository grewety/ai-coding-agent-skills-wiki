---
title: Change Brief — Worktree BigInt Identity Guard and Check-Candidate Spec Compression Semantic Lint
type: brief
project: ai-coding-agent-skills
slug: worktree-bigint-identity-and-spec-semantic-lint
change_id: worktree-bigint-identity-and-spec-semantic-lint-01m9f7g3ztpr6s091npz1pkb83
github_issue: 495
lane: shipped
status: shipped
stage: merged-pending-archive
prs: "496, 498"
worktree_head: 219c0d3ea3e24820bb76b8dbfa72aed656edeeb4
next_action: "PR #496 merged at 219c0d3e; waiting for #494 merge before batched Archive PR"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/worktree-lifecycle.mjs, tests/worktree-lifecycle.test.mjs, scripts/check-candidate.mjs, tests/check-candidate.test.mjs
scope_specs: delivery-wiki
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 852d367b38d2989aea5ebc0d25ed7a3d354f80b9
receipt_sha256: none
summary: "Forwarded bigint option through checkedPath() in scripts/worktree-lifecycle.mjs for Windows NTFS 64-bit file IDs, added deterministic MODIFIED OpenSpec delta semantic-regression lint (scenario drops, cadence inversions, merged backtick literals, uncertain/absent conflation, CRLF handling; 72 archived deltas clean in 17.9ms) to scripts/check-candidate.mjs, and restored literal target: branch and enforcement: active tokens in openspec/specs/delivery-wiki/spec.md at 31,525 B (Issue #495, PR #496 at 219c0d3e, Archive PR #498 at 852d367b)."
---

# Change Brief: Worktree BigInt Identity Guard and Check-Candidate Spec Compression Semantic Lint

## Goal

Eliminate the low-severity Windows NTFS identity precision gap and prevent the spec-compression review roundtrips observed in Wave 57 (`+45m` across `#490` R1->R2 and Archive R1->R2):

1. **Pass `bigint: true` through `checkedPath()` in `scripts/worktree-lifecycle.mjs` (`tests/worktree-lifecycle.test.mjs`):**
   - Claude Opus 5.5 R2 on PR #492 (`7f3a067c`) noted that `dependencyDirectoryIdentity()` calls `checkedPath(target, { bigint: true })`, but `checkedPath()` currently only destructures `{ allowMissing = false }` and calls `lstatSync(absolute)` without `{ bigint: true }`, silently returning JS Numbers instead of BigInts for Windows NTFS 64-bit file IDs (`> 2^53`).
   - Support `{ bigint = false }` cleanly in `checkedPath()` (passing `{ bigint }` to the final `lstatSync(absolute, { bigint })` when requested) so `dependencyDirectoryIdentity()` receives true `BigInt` `dev`/`ino` values on Windows/POSIX, with a deterministic offline regression test in `tests/worktree-lifecycle.test.mjs`.
2. **Add deterministic `MODIFIED` OpenSpec delta semantic-regression lint to `scripts/check-candidate.mjs` (`tests/check-candidate.test.mjs`):**
   - In Wave 57, compressing two 30 KB specs caused two preventable review roundtrips: (a) inverting a renewal cadence (`at least every 30min` -> `≥30min`), (b) inverting a fail-closed uncertain-owner rule (`without native owners` + `uncertain leaves intact` -> `absent/uncertain`), and (c) merging adjacent backtick literals (`foo` or `bar` -> `` `foo or bar` ``).
   - Add a fast (`< 100ms`), zero-false-positive static check in `scripts/check-candidate.mjs` (evaluated during `archive_projection` or a dedicated check) that compares each `MODIFIED` requirement/scenario in an active change's delta spec against its base in `openspec/specs/` and flags:
     - Unintentional scenario drops when a `MODIFIED` requirement compresses prose (unless explicitly expected/annotated or clearly flagged as a warning/failure)
     - Cadence inversions (`at least every <N>` in base changed to `>=<N>` / `≥<N>` in delta)
     - Merged multi-literal backtick code spans containing prose conjunctions (` or ` / ` via ` joining flags or slash-commands inside a single backtick span when base kept them in separate backtick spans)
     - Uncertain/absent conflation when base explicitly separates `uncertain` into a fail-closed/no-op outcome
   - Verify ZERO false positives across all existing specs/archive fixtures, and cover every rule with deterministic offline tests in `tests/check-candidate.test.mjs` while keeping `scripts/check-candidate.mjs` clean under `script_sast_sinks` and byte caps.
3. **Restore exact `Verify protection` literal tokens in `delivery-wiki/spec.md` (`<= 31,500 B`):**
   - Address Claude Opus 5.5 R2's second `low` note by restoring literal `` `target: branch` `` and `` `enforcement: active` `` in the `Verify protection` scenario via a tiny `MODIFIED` delta under `openspec/changes/<change_id>/specs/delivery-wiki/spec.md`, keeping projected `openspec/specs/delivery-wiki/spec.md <= 31,500 B` (`>= 4,500 B` headroom).

## Scope

1. Update `checkedPath()` in `scripts/worktree-lifecycle.mjs` to forward `{ bigint }` to `lstatSync` and add offline unit coverage in `tests/worktree-lifecycle.test.mjs`.
2. Add deterministic `MODIFIED`-spec semantic/lint checks in `scripts/check-candidate.mjs` with offline positive and negative unit tests in `tests/check-candidate.test.mjs`.
3. Author a minimal `MODIFIED` delta spec under `openspec/changes/<change_id>/specs/delivery-wiki/spec.md` restoring `` `target: branch` `` and `` `enforcement: active` `` in `Verify protection` while keeping projected size `<= 31,500 B`.

## Hard Invariants

- Never weaken `scripts/worktree-lifecycle.mjs` symlink/junction/containment guards or break any of the 42 existing `tests/worktree-lifecycle.test.mjs` cases.
- Keep `scripts/worktree-lifecycle.mjs` and `scripts/check-candidate.mjs` 100% clean under `check-candidate.mjs` `script_sast_sinks` and byte caps.
- Ensure the new `check-candidate.mjs` spec semantic lint produces ZERO false positives on `main` and all current specs/tests.
- Do NOT touch `openspec/specs/**`, `openspec/changes/archive/**`, `skills/**`, `.github/**`, `scripts/shard-weights.json`, `tests/protected-finish.test.mjs`, `tests/test-shard*.mjs`, or `tests/fixture-*.json` (kept 100% disjoint for parallel Wave 58 execution).

## Non-Goals

- Changing `skills/**` packages or bumping skill/bundle versions.
- Rewriting `openspec/specs/release-train-supervision/spec.md` or `scripts/shard-weights.json`.

## Done Looks Like

- `checkedPath(target, { bigint: true })` returns true `BigInt` `dev`/`ino` stats verified by offline tests in `tests/worktree-lifecycle.test.mjs`.
- `scripts/check-candidate.mjs` deterministically catches `MODIFIED` delta cadence inversions, merged-conjunction code spans, and `uncertain`-conflation regressions with offline tests in `tests/check-candidate.test.mjs` and zero false positives on `main`.
- `delivery-wiki/spec.md` `Verify protection` retains literal `` `target: branch` `` and `` `enforcement: active` `` at projected `<= 31,500 B`.
- `node --test tests/worktree-lifecycle.test.mjs tests/check-candidate.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `check-candidate.mjs` all pass with zero warnings and zero headroom alerts.

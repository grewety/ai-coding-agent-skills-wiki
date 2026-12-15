---
title: Change Brief — Extract Spec Semantic Lint for Check-Candidate Script Headroom and Complete Reversed Conflation Parity
type: brief
project: ai-coding-agent-skills
slug: check-candidate-headroom-extraction-and-conflation-parity
change_id: check-candidate-headroom-extraction-and-conflation-parity-01m9fc42gz33sejacptrk3say4
github_issue: 500
lane: shipped
status: shipped
stage: merged-awaiting-archive
prs: "501, 503"
worktree_head: f1791b5bf3689744291e8f9ce5eb67de43524da0
next_action: "Batched OpenSpec archive after PR #502 merges"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/check-candidate.mjs, scripts/spec-semantic-lint.mjs, tests/check-candidate.test.mjs
scope_specs: none
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 4043336a
receipt_sha256: none
summary: "Extracted checkModifiedSpecSemantics into scripts/spec-semantic-lint.mjs (re-exported from scripts/check-candidate.mjs, restoring headroom 48,789 B -> 45,724 B), completed reversed uncertain/absent/missing conflation parity, and added bounded pure-lint archived-delta replay tests (73 deltas in 14.1 ms; Issue #500, PR #501 at f1791b5b, Archive PR #503 at 4043336a)."
---

# Change Brief: Extract Spec Semantic Lint for Check-Candidate Script Headroom and Complete Reversed Conflation Parity

## Goal

Restore generous byte-cap headroom on `scripts/check-candidate.mjs` (currently `48,789 B` against the `49,500 B` headroom alert — only `711 B` remaining!) and close the two low-severity gaps noted by Claude Opus 5.5 R2 on PR #496:

1. **Extract `checkModifiedSpecSemantics` into `scripts/spec-semantic-lint.mjs` (re-exported from `scripts/check-candidate.mjs`):**
   - Move `specBlocks`, `specRequirements`, `prose`, `scenarios`, `spans`, `cadence`, `conflation`, `preservesUncertain`, and `checkModifiedSpecSemantics` into a clean standalone module `scripts/spec-semantic-lint.mjs` (zero dynamic `fs` sinks, pure string/AST logic, well under `10,000 B`).
   - Import and re-export `checkModifiedSpecSemantics` from `scripts/check-candidate.mjs` so every existing caller and test import stays 100% backward-compatible while bringing `scripts/check-candidate.mjs` back down to **`<= 45,800 B`** (`>= 3,700 B` headroom below `49,500 B`!).
2. **Complete reversed `uncertain`/absent conflation parity:**
   - Extend the `conflation` regex in `scripts/spec-semantic-lint.mjs` to catch the reversed forms Claude Opus 5.5 R2 noted (`uncertain or absent`, `uncertain/missing`, `uncertain or missing`, in addition to `absent/uncertain`, `missing/uncertain`, `absent or uncertain`, `missing or uncertain`, `uncertain/absent`), with deterministic positive and negative unit tests in `tests/check-candidate.test.mjs`.
3. **Assert `< 100ms` runtime bound on archived-delta replay in `tests/check-candidate.test.mjs`:**
   - Keep the archived-delta replay test fast and deterministic, asserting a generous CI-safe upper bound (e.g., `< 500ms` or pure lint time `< 100ms` excluding filesystem discovery so slow CI runners never flake while guarding against catastrophic regex backtracking) and covering zero false positives across all comparable archived deltas.

## Scope

1. Create `scripts/spec-semantic-lint.mjs` with `checkModifiedSpecSemantics` and reversed `uncertain` conflation patterns, keeping `scripts/check-candidate.mjs <= 45,800 B` and re-exporting `checkModifiedSpecSemantics`.
2. Add deterministic offline tests in `tests/check-candidate.test.mjs` for all reversed conflation variants (`uncertain or absent`, `uncertain/missing`, `uncertain or missing`), re-export parity, and bounded replay latency.
3. Author OpenSpec change artifacts under `openspec/changes/<change_id>/` (`.openspec.yaml`, `proposal.md`, `design.md`, `tasks.md`; no spec deltas needed since this is internal script modularization and test hardening).

## Hard Invariants

- Preserve 100% of existing exports, CLI flags, exit codes, and checks in `scripts/check-candidate.mjs` (including `export { checkModifiedSpecSemantics }`).
- Keep both `scripts/check-candidate.mjs` (`<= 45,800 B`) and `scripts/spec-semantic-lint.mjs` 100% clean under `check-candidate.mjs` `script_sast_sinks` and `byte_caps` with ZERO headroom alerts.
- Ensure ZERO false positives on `main` and across all existing `tests/check-candidate.test.mjs` cases and archived deltas.
- Do NOT touch `openspec/specs/**`, `openspec/changes/archive/**`, `skills/**`, `.github/**`, `scripts/test-shard.mjs`, `scripts/shard-weights.json`, or `tests/test-shard.test.mjs` (100% disjoint for parallel Wave 59 execution).

## Non-Goals

- Changing `skills/**` packages or modifying any OpenSpec capability specs.
- Changing `scripts/worktree-lifecycle.mjs` or `scripts/test-shard.mjs`.

## Done Looks Like

- `scripts/check-candidate.mjs` drops from `48,789 B` to `<= 45,800 B` (`>= 3,700 B` headroom under `49,500 B`) while re-exporting `checkModifiedSpecSemantics` from `scripts/spec-semantic-lint.mjs`.
- All reversed `uncertain`/`absent`/`missing` conflation variants are caught deterministically with offline tests and zero false positives.
- `node --test tests/check-candidate.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `check-candidate.mjs` pass with zero warnings and zero headroom alerts.

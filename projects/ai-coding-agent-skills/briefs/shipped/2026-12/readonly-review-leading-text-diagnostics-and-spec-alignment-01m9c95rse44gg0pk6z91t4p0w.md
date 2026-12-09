---
title: Change Brief — Readonly-Review Leading-Text Diagnostics and Spec Alignment
type: brief
project: ai-coding-agent-skills
slug: readonly-review-leading-text-diagnostics-and-spec-alignment
change_id: readonly-review-leading-text-diagnostics-and-spec-alignment-01m9c95rse44gg0pk6z91t4p0w
github_issue: 411
prs: "412, 413, 414"
lane: shipped
status: shipped
stage: merged
worktree_head: 456462ada3b8f5b7ca154f36e4cf431a1a16fbb1
next_action: Awaiting W38-A merge for combined OpenSpec archive PR
track: loop-improvement
priority: 86
depends_on: none
scope_paths: scripts/run-readonly-review.mjs, tests/run-readonly-review.test.mjs
scope_specs: worktree-readonly-review, ci-supply-chain
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 6839313c332aa1204b4b5d20f12e29b2c81d7d12
receipt_sha256: none
summary: "Wave 38 shipped W38-A shard recalibration & 4-worker fixture expansion (PR #413, macOS peak -61s to 3m18s, Win32 4m11s), W38-B generalized leading-text candidate JSON diagnostics & spec alignment (PR #412), combined archive PR #414 (6839313c), W38-C wiki rotation diagnostics (1c8da34), immediate macOS wiki-check CI fix (8196d64), 4-profile sync, Publish skills, and 181/181 live Pages parity"
---

# Change Brief: Readonly-Review Leading-Text Diagnostics and Spec Alignment

## Goal

Close all three Wave 37-B Claude Opus 5.5 R1 low advisories (`65ae83cd`), 100% file/spec disjoint from sibling Wave 38 brief `ci-w37-shard-recalibration-fixture-estimates-and-macos-headroom-01m9c95rqh81j3j52jz7qaq8bv`:

1. **Generalize leading non-JSON text detection for `--check-candidate` (`scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`):**
   - Close Wave 37-B Claude R1 Low #2: currently the leading-output diagnostic checks only the first character, so leading prose starting with a digit, `-`, `"`, `[`, or `true`/`false`/`null` followed by a JSON object (e.g., `"1 check passed\n{...}"` or `"- note\n{...}"`) skips the leading-output diagnostic and falls through to the generic strict-JSON error.
   - Refine `--check-candidate` parsing in `scripts/run-readonly-review.mjs` so any non-JSON leading text preceding a JSON object receives the actionable leading-output diagnostic (while still strictly failing closed on malformed JSON, malformed scalar-like input such as `tru`, non-JSON text without `{`, top-level non-object JSON values, empty files, and duplicate keys).
   - Add focused regression tests in `tests/run-readonly-review.test.mjs` covering leading prose starting with digits / `-` / quotes / keywords before `{...}` alongside existing failure modes.

2. **Align `worktree-readonly-review` and `ci-supply-chain` OpenSpec deltas (`openspec/changes/readonly-review-leading-text-diagnostics-and-spec-alignment-01m9c95rse44gg0pk6z91t4p0w/specs/`):**
   - Close Wave 37-B Claude R1 Low #1: move the normative `verify-pages-parity.mjs --concurrency -- --help` scenario into `specs/ci-supply-chain/spec.md` under `Bounded Pages parity checking` (where `--concurrency` validation already lives) and remove the duplicate cross-capability `Pages parity concurrency option boundary` requirement from `specs/worktree-readonly-review/spec.md` so one CLI's normative contract lives in a single capability.
   - Close Wave 37-B Claude R1 Low #3: update `Reject malformed or duplicate JSON fields` in `specs/worktree-readonly-review/spec.md` so it explicitly covers malformed scalar-like input (e.g., `tru`) and non-JSON text without a JSON object in addition to malformed objects/arrays and duplicate keys.

## Problem Statement

Observed in Wave 37-B (`65ae83cd`) Claude Opus 5.5 R1 review:
- Leading non-JSON prose starting with a digit, `-`, `"`, `[`, or JSON literal prefix before `{...}` misses the leading-output diagnostic.
- `verify-pages-parity.mjs --concurrency -- --help` is split across `worktree-readonly-review` instead of living alongside `Bounded Pages parity checking` in `ci-supply-chain`.
- `Reject malformed or duplicate JSON fields` only specifies payloads starting with `{` or `[`, omitting malformed scalar-like inputs and plain non-JSON text without `{`.

## Scope

1. Generalized leading-output detection in `scripts/run-readonly-review.mjs` + regression tests in `tests/run-readonly-review.test.mjs`.
2. OpenSpec change artifacts with coherent delta specs under `specs/worktree-readonly-review/spec.md` and `specs/ci-supply-chain/spec.md`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 38 brief `ci-w37-shard-recalibration-fixture-estimates-and-macos-headroom-01m9c95rqh81j3j52jz7qaq8bv`).
- `run-readonly-review.mjs` remains strictly fail-closed across all malformed, empty, non-object, leading-text, and duplicate-key inputs.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `tests/test-shards.mjs`, `tests/fixture-*.json`, or `openspec/specs/native-test-scheduling`.

## Done Looks Like

- `run-readonly-review.mjs` accurately diagnoses leading non-JSON prose regardless of its opening character, `verify-pages-parity.mjs --concurrency -- --help` is consolidated under `ci-supply-chain`, malformed-scalar/plain-text rejection is specified in `worktree-readonly-review`, and all targeted + candidate gates pass.

---
title: Change Brief — Readonly-Review Leading JSON Banner and Bracket Prose Diagnostics
type: brief
project: ai-coding-agent-skills
slug: readonly-review-leading-json-banner-and-bracket-prose-diagnostics
change_id: readonly-review-leading-json-banner-and-bracket-prose-diagnostics-01m9cn8cjkfgfqht0tpk5j0zfp
github_issue: "#416"
prs: "417, 418, 419"
lane: shipped
status: shipped
stage: merged-pending-archive
track: loop-improvement
priority: 84
depends_on: none
scope_paths: scripts/run-readonly-review.mjs, tests/run-readonly-review.test.mjs
scope_specs: worktree-readonly-review
worktree_head: 6653bebb4f53a93a6044c9cb150091f85fcd663d
next_action: "PR #417 merged at 6653beb; waiting on PR #418 merge for combined Wave 39 OpenSpec archive PR"
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: a2eeea9b9d4e7f3f75b351aac47a1f01c54b0dab
receipt_sha256: none
summary: "Wave 39 shipped W39-C wiki proactive main CI health & unpushed-main guard (95bf43ac, 78/78 tests, cross-OS wiki-check green), W39-B readonly-review leading JSON banner & bracket prose diagnostics (PR #417 at 6653beb), W39-A Wave 38 shard recalibration, Linux 2-worker Supervisor cap (-48s Publish skills build to 3m47s) & fixture inventory cleanup (PR #418 at 57d04d7, 13/13 green 0 flakes), combined archive PR #419 (a2eeea9b, 32s CI, 0-finding Claude closure), 4-profile sync, Publish skills (48243333583), and 181/181 live Pages parity"
---

# Change Brief: Readonly-Review Leading JSON Banner and Bracket Prose Diagnostics

## Goal

Close both Wave 38-B Claude Opus 5.5 R1 low advisories (`188e3288`) in `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, and `worktree-readonly-review` delta spec, 100% file/spec disjoint from sibling Wave 39 brief `ci-w38-shard-recalibration-ubuntu-cap-and-inventory-cleanup-01m9cn8cgk2xr14j5615gjgc38`:

1. **Diagnose JSON-like leading banners preceding a candidate JSON object (`scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`):**
   - Close Wave 38-B Claude R1 Low #1: currently the unfinished-container heuristic treats any payload starting with `{"`, `{}`, or `{word:` as an unfinished single object, so a complete JSON log banner followed by a candidate report (e.g., `{"level":"info"}\n{"ok":true}` or `{status: done}\n{"ok":true}`) falls through to the generic strict-JSON error instead of the actionable leading-output hint.
   - Refine leading-output detection so a trailing valid candidate JSON object preceded by a separate leading JSON-like log banner (`{"level":"info"}\n{...}` or `{status: done}\n{...}`) receives the leading-output diagnostic, while genuine unfinished or malformed single JSON objects (e.g., `{"ok": true`, `{"a": 1, "b": {"c": 2}`) still fail closed with the malformed-JSON diagnostic.

2. **Diagnose bracket-led prose ending with `,`, `[`, or `{` before a candidate JSON object (`scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`):**
   - Close Wave 38-B Claude R1 Low #2: currently the `arrayFragment` guard catches bracket-led prose such as `[1] checks done,\n{"ok":true}`, routing it to the generic strict-JSON error instead of the leading-output hint.
   - Refine the `arrayFragment` check so prose lines beginning with a bracket tag (`[1] checks done,\n{...}`) emit the leading-output diagnostic, while genuine malformed arrays (`[1, {"ok": true}`) still fail closed with the malformed-JSON diagnostic.

3. **Align `worktree-readonly-review` OpenSpec delta & regression tests:**
   - Add focused regression tests in `tests/run-readonly-review.test.mjs` covering leading JSON log banners, `{status: done}\n{...}`, bracket-led prose ending with `,`, genuine unfinished objects, and genuine malformed arrays.
   - Keep `openspec/changes/readonly-review-leading-json-banner-and-bracket-prose-diagnostics-01m9cn8cjkfgfqht0tpk5j0zfp/specs/worktree-readonly-review/spec.md` coherent with the exact fail-closed behavior.

## Problem Statement

Observed in Wave 38-B (`188e3288`) Claude Opus 5.5 R1 review:
- Leading JSON-like log banners (`{"level":"info"}\n{...}`, `{status: done}\n{...}`) fall through to generic strict-JSON errors due to the unfinished-container prefix check.
- Bracket-led prose ending with `,`, `[`, or `{` before `{...}` (`[1] checks done,\n{...}`) falls through to generic strict-JSON errors due to `arrayFragment`.

## Scope

1. Refined leading-output vs malformed-container distinction in `scripts/run-readonly-review.mjs` + regression tests in `tests/run-readonly-review.test.mjs`.
2. OpenSpec change artifacts with coherent delta spec under `specs/worktree-readonly-review/spec.md`.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% disjoint from sibling Wave 39 brief `ci-w38-shard-recalibration-ubuntu-cap-and-inventory-cleanup-01m9cn8cgk2xr14j5615gjgc38`).
- `run-readonly-review.mjs` remains strictly fail-closed across all malformed, empty, non-object, leading-text, and duplicate-key inputs.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `tests/test-shards.mjs`, `tests/fixture-*.json`, or `openspec/specs/native-test-scheduling`.

## Done Looks Like

- Leading JSON-like banners and bracket-led prose before a candidate JSON report emit the actionable leading-output hint, genuine unfinished objects and malformed arrays retain the strict-JSON error, `worktree-readonly-review` spec matches 100%, and all targeted + candidate gates pass.

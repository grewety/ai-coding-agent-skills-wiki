---
title: Change Brief — Worktree Copy rmSync Guard Assertion and Spec Wording
type: brief
project: ai-coding-agent-skills
slug: worktree-copy-rm-guard-assertion-and-spec-wording
change_id: worktree-copy-rm-guard-assertion-and-spec-wording-01m9d2qhq6w4z00r253t8yk34v
github_issue: "#441"
lane: shipped
status: shipped
stage: implementing
prs: "#442, #444"
next_action: Shipped in Wave 44
worktree_head: 0351a747b3319ff3ff038891c65b2d49c6db7dcb
track: loop-improvement
priority: 90
depends_on: none
scope_paths: scripts/worktree-lifecycle.mjs, tests/worktree-lifecycle.test.mjs
scope_specs: worktree-readonly-review
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 1d69a1c022df81d4a6b05085db343bacfcbb6cb8
receipt_sha256: none
summary: "Wave 44 shipped W44-B worktree rmSync zero-call guard & spec wording (PR #442 at 1d69a1c, 13/13 green 4m54s), W44-C wiki orphan isolation & try/finally hygiene (ed5513a, ship 2ff5795, wiki-check 48276694865 3/3 OS green), W44-A Wave 43 shard recalibration & run-readonly-review fixture sharding (PR #443 at a292620, 13/13 green 4m25s, peak Windows 4m45s->4m08s -37s, peak macOS 5m20s->3m52s -1m28s), combined archive PR #444 (0351a74, 29s CI, 0-finding Claude closure), 4-profile sync, Publish skills (48278318736), and 181/181 live Pages parity."
---

# Change Brief: Worktree Copy rmSync Guard Assertion and Spec Wording

## Goal

Close both Wave 43-B Claude Opus 5.5 R1 low advisories (`4804df0e`) on `tests/worktree-lifecycle.test.mjs` and `worktree-readonly-review`, 100% file/spec disjoint from sibling Wave 44 brief `ci-w43-shard-recalibration-and-readonly-review-sharding-01m9d2qhmvg6pm76p7tmmx6j29`:

1. **Add explicit `rmSync` zero-call-count assertion in the non-directory staging guard test (`tests/worktree-lifecycle.test.mjs`, Wave 43-B Claude R1 Low #2):**
   - Mock `rmSync` (with `syncBuiltinESMExports()`) in the non-directory staging cleanup test (`tests/worktree-lifecycle.test.mjs:280`) and explicitly assert `rmSync` is never called (`0` invocations) in addition to confirming the replacement regular file remains untouched on disk, matching the explicit call-count style of the sibling test.

2. **Restore `'Existing'` wording in `specs/worktree-readonly-review/spec.md` (Wave 43-B Claude R1 Low #1):**
   - Restore `'Existing link and skip modes SHALL retain their behavior'` in `### Requirement: Isolated worktree dependencies` while keeping all restored phrases (`as a mode mutually exclusive with either explicit dependency link option`, `lifecycle CLI`, `YAML package witness`), both normative `SHALL` statements on copied-link containment and dangling/escaping links, and all eight scenarios verbatim.

## Problem Statement

Observed in Wave 43-B Claude Opus 5.5 R1 review (`4804df0e`):
- The non-directory staging cleanup guard test verifies that the replacement regular file survives on disk, but does not directly assert `rmSync` was never invoked.
- The Wave 43-B wording polish dropped the leading word `'Existing'` from `'Existing link and skip modes SHALL retain their behavior'`.

## Scope

1. Add explicit `rmSync` call-count assertion (`0` calls) in `tests/worktree-lifecycle.test.mjs` (plus minimal touch in `scripts/worktree-lifecycle.mjs` only if needed).
2. Coherent `worktree-readonly-review` OpenSpec delta spec restoring `'Existing'` while keeping all normative `SHALL` guarantees and scenarios intact.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% file/spec disjoint from sibling Wave 44 brief `ci-w43-shard-recalibration-and-readonly-review-sharding-01m9d2qhmvg6pm76p7tmmx6j29`).
- Existing `--link-node-modules`, `--copy-node-modules`, primary witness integrity, and symlink/junction containment invariants remain fail-closed with zero regressions.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard*`, `tests/fixture-*.json`, `tests/run-readonly-review.test.mjs`, or `openspec/specs/native-test-scheduling`.

## Done Looks Like

- Both Wave 43-B Claude R1 low advisories are closed with explicit `rmSync` zero-call-count verification and exact `'Existing link and skip modes SHALL retain their behavior'` wording, and all targeted + candidate gates pass.

---
title: Change Brief — Worktree Copy Cleanup File Substitution and Teardown Coverage
type: brief
project: ai-coding-agent-skills
slug: worktree-copy-cleanup-file-substitution-and-teardown-coverage
change_id: worktree-copy-cleanup-file-substitution-and-teardown-coverage-01m9d74nhj85np6fjm7v2tbs9p
github_issue: 451
lane: shipped
status: shipped
stage: merged-pending-archive
prs: "452, 454"
worktree_head: null
next_action: "Merged PR #452 at bc3e89e; awaiting combined Wave 46 archive"
track: loop-improvement
priority: 90
depends_on: none
scope_paths: scripts/worktree-lifecycle.mjs, tests/worktree-lifecycle.test.mjs
scope_specs: worktree-readonly-review
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: bc3e89e754bdcf82adac566fe1dfdbad42839cf6
receipt_sha256: none
summary: "Added regular-file substitution fail-closed regression coverage and explicit displaced-copy teardown in tests/worktree-lifecycle.test.mjs with matching worktree-readonly-review scenario (PR #452 at bc3e89e, archive PR #454 at 4f7286c, 40s Claude R1 approve)."
---

# Change Brief: Worktree Copy Cleanup File Substitution and Teardown Coverage

## Goal

Close the Wave 45-B Claude Opus 5.5 R2 coverage and editorial notes (`5d072132`) on `worktree-lifecycle` / `worktree-readonly-review`, 100% file/spec disjoint from sibling Wave 46 brief `ci-w45-shard-recalibration-and-lineage-fixture-speedup-01m9d74nf7jtbkdkw3t90hjeqx`:

1. **Add regular-file substitution rejection and teardown verification in `tests/worktree-lifecycle.test.mjs` (Wave 45-B Claude R2 coverage note):**
   - Verify that retiring a copied worktree with `--remove-copied-node-modules` fails closed (refusing deletion and preserving the file's contents and primary witness) if the worktree's `node_modules` directory was replaced by a regular file (updating `scripts/worktree-lifecycle.mjs` only if needed).
   - Keep fixture teardown crystal clear and cross-platform safe in the substituted-root regression test (removing the displaced `'original copy'` cleanly via the fixture root or explicit assertion so no stray copy persists across platforms).

2. **Optional spec polish in `specs/worktree-readonly-review/spec.md` (Wave 45-B Claude R2 low editorial note):**
   - If a clean <= 500-character wording exists that replaces `'Retiring in link/copy-removal mode'` with natural prose (`'Retiring in link or copy-removal mode'`) **without weakening ANY normative `SHALL` verb** (`SHALL support`, `SHALL require`, `SHALL resolve`, `SHALL prevent`, `SHALL retain`, `SHALL verify`), apply it while keeping all restored phrases and all 8 scenarios verbatim; otherwise keep the verified 499-character requirement text unchanged and capture the regular-file substitution coverage cleanly in a minimal coherent OpenSpec change (only modifying the spec if genuinely improved without weakening any verb).

## Problem Statement

Observed in Wave 45-B Claude Opus 5.5 R2 review (`5d072132`):
- While symlink/junction substitution at `node_modules` is now tested for `--remove-copied-node-modules`, regular-file substitution at `node_modules` has no dedicated regression test proving fail-closed rejection and file preservation.
- The R2 reviewer also noted that the fate of the displaced `'original copy'` directory in the substituted-root test relied implicitly on fixture root cleanup rather than explicit cleanup clarity, and noted the `'link/copy-removal'` slash wording.

## Scope

1. Focused regular-file substitution fail-closed regression test and clear `'original copy'` teardown in `tests/worktree-lifecycle.test.mjs` (touching `scripts/worktree-lifecycle.mjs` only if needed).
2. Coherent OpenSpec change artifacts (`openspec/changes/worktree-copy-cleanup-file-substitution-and-teardown-coverage-01m9d74nhj85np6fjm7v2tbs9p/`) keeping all normative `SHALL` verbs and all 8 scenarios intact.

## Hard Invariants

- Zero skill package edits and zero skill version bumps (100% file/spec disjoint from sibling Wave 46 brief `ci-w45-shard-recalibration-and-lineage-fixture-speedup-01m9d74nf7jtbkdkw3t90hjeqx`).
- Never weaken any normative `SHALL` verb (`SHALL require`, `SHALL prevent`, `SHALL verify`) in `worktree-readonly-review`.
- `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR.
- `node scripts/check-candidate.mjs --base <pinned-sha> --json` reports `ok: true`, `headroomAlerts: []`, `script_sast_sinks: passed`, and `matrix_parity: passed`.

## Non-Goals

- Modifying `skills/**`, `.github/**`, `scripts/shard-weights.json`, `scripts/test-shard.mjs`, `tests/test-shard*`, `tests/fixture-*.json`, `tests/item55-*`, or `openspec/specs/native-test-scheduling`.

## Done Looks Like

- `--remove-copied-node-modules` rejects a substituted regular file at `node_modules` fail-closed with deterministic test coverage, displaced `'original copy'` teardown is explicit and cross-platform clean, no normative `SHALL` verb is weakened, and all targeted + candidate gates pass.

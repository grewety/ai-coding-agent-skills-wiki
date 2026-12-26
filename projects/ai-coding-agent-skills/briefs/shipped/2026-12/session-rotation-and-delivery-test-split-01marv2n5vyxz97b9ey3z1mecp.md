---
title: Change Brief — Split session-rotation.mjs and delivery-operations.test.mjs for headroom and export caps
type: brief
project: ai-coding-agent-skills
slug: session-rotation-and-delivery-test-split
change_id: session-rotation-and-delivery-test-split-01marv2n5vyxz97b9ey3z1mecp
github_issue: "1048"
lane: shipped
status: shipped
stage: implementing
track: loop-improvement
priority: 16
depends_on: lane-safe-brief-links-and-ship-rewriting-01marnyjmhjfbz46ada9k1kqan
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-runtime.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-wave-train.mjs
prs: "1050, 1051"
worktree_head: 4746c238e78d4772456da5613432523609f677f2
next_action: Phase 2 implementation and full Linux npm test in progress (t22)
updated: 2026-12-26
shipped_date: 2026-12-26
shipped_commit: 374efe149a4458472c9de9380395f7616f05ba2e
review_gates_required: none
receipt_sha256: none
summary: "Split rotation adapters into session-rotation-adapters.mjs and split delivery-operations.test.mjs into three <109 KB domain suites with 1.39.1/1.48.1 sync (#1048, PRs #1050/#1051)"
---

# Change Brief: Split session-rotation.mjs and delivery-operations.test.mjs for headroom and export caps

## Goal

Restore healthy headroom on `session-rotation.mjs` (`49,422 / 50,000` bytes, `1,061 / 900` lines) by extracting Herdr Core / adapter helpers along domain boundaries, and split `tests/delivery-operations.test.mjs` (`~183 KB`) into focused test modules under `131,072` bytes so `review-candidate.mjs --prepare` no longer hits `blocked-whole-file-cap`.

## Verified Findings

Observed during Wave 13 (`#1039` / `#1040` / `#1041`):

1. **`session-rotation.mjs` is 578 bytes from the `50,000`-byte hard cap (`check:candidate` `headroomAlerts`):**
   - `skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation.mjs` sits at `49,422 / 50,000` bytes and `1,061` lines (`> 900` advisory cap). Any subsequent change risks failing `check:candidate`.
   - `wiki-delivery-sync` sits at `46 / 60` files (`expandedPackages`), leaving ample package-file budget to extract adapter/Core rotation helpers into a sibling runtime script registered in `wiki-runtime.mjs` and packaging/installer tests.
2. **`tests/delivery-operations.test.mjs` blocks `review-candidate.mjs --prepare` (`blocked-whole-file-cap`):**
   - `tests/delivery-operations.test.mjs` grew past `181 KB` (`> 131,072`-byte whole-file export cap in `review-candidate.mjs`), forcing manual Supervisor review fallback whenever delivery-operations tests change.

## Scope

1. Extract Herdr Core / pane adapter helpers from `skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation.mjs` into a clean sibling module (keeping `session-rotation.mjs` well below `46,000` bytes / `900` lines), updating `wiki-runtime.mjs`, `wiki-delivery-sync` manifests, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/claude-packaging.test.mjs`, `tests/wiki-bootstrap-installers.test.mjs`, and `tests/delivery-operations-wave-train.mjs` as needed.
2. Split `tests/delivery-operations.test.mjs` into cohesive domain test files (each comfortably below `131,072` bytes) and ensure `tests/test-shards.mjs` / `npm test` discovers and runs all suites without regression.
3. Synchronize required `wiki-delivery-sync` mechanical companions.

## Hard Invariants

- Preserve all `session-rotation.mjs` exports, CLI flags, exit codes, and fail-closed Core/Herdr/Orca invariants.
- Preserve all `delivery-operations` test coverage and shard execution without skipping assertions.
- Keep zero machine-local paths or host-specific configuration in tracked files.

## Non-Goals

- Changing `check:candidate` or `review-candidate.mjs` byte caps themselves.

## Done Looks Like

- `session-rotation.mjs` and its sibling module each sit comfortably under `46,000` bytes and `900` lines with zero `session-rotation.mjs` `headroomAlerts`.
- Every `tests/delivery-operations*.test.mjs` file sits well below `131,072` bytes so `review-candidate.mjs --prepare` exports cleanly.
- All tests, `npm run build`, `openspec validate --all --strict`, and `npm run check:candidate -- --base origin/main --json` pass.

---
title: Change Brief — Lock win32/6 Replay Ceiling, CLI Parity, and Tune Shard 5/6 Tail
type: brief
project: ai-coding-agent-skills
slug: win32-six-shard-replay-ceiling-cli-parity-and-shard5-tuning
change_id: win32-six-shard-replay-ceiling-cli-parity-and-shard5-tuning-01m9hnzfhzg8xczed8xfc2s5sy
github_issue: 561
lane: shipped
status: shipped
stage: merged
prs: "563, 566"
next_action: "Merged at bedbfd7f; queued for batched Wave 71 archive PR"
worktree_head: bedbfd7f23f6ab68be1bff6021df9e33c3d55f6d
track: loop-improvement
priority: 85
depends_on: none
scope_paths: scripts/test-shard.mjs, scripts/shard-weights.json, tests/test-shard.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: bedbfd7f23f6ab68be1bff6021df9e33c3d55f6d
receipt_sha256: none
summary: "Locked win32/6 replay-ceiling bounds and uniform Node CLI + package.json i/6 parity coverage in tests/test-shard.test.mjs, separated Low-Touch Delivery and Candidate Review in scripts/test-shard.mjs (lowering modeled win32/6 peak/span while keeping win32/8 identical; Issue #561, PR #563 at bedbfd7f, Archive PR #566 at 0f6b77ff)."
---

# Change Brief: Lock win32/6 Replay Ceiling, CLI Parity, and Tune Shard 5/6 Tail

## Goal

Close both PR #556 Claude Opus 5.5 R1 low-severity review notes and investigate/tighten the remaining `win32/6` shard `5/6` tail observed on 2 of 3 Wave 70 live Blacksmith runs (PR #556 `2m40s` and PR #557 `2m54s` vs `1m57s–2m29s` on shards 1–4 and 6; PR #558 converged `1m55s–2m23s`):

1. **Lock in `win32/6` replay-ceiling and CLI parity regression coverage in `tests/test-shard.test.mjs`:**
   - Add a `win32/6` entry to the Wave 57–59 replay-ceiling regression loop (`tests/test-shard.test.mjs:330`) asserting both replay lane peak and summed replay span (`<= 396 s` / observed bound) so a future edit cannot regress `win32/6` tail balance.
   - Add `6` to the `[1, 2, 3, 4, 8]` inventory and CLI parity loop (`tests/test-shard.test.mjs:24`) so `npm run test:shard -- --shard i/6 --list --json` is verified end-to-end against `partitionTestFiles`.
2. **Evaluate and tune `win32/6` shard `5/6` (`low-touch-delivery` + `review-candidate` + `item55-pr-fix-lineage-task-guided` + `item55-finish-credits` + `evidence-retention`):**
   - Inspect whether separating `low-touch-delivery.test.mjs` and `review-candidate.test.mjs` (or mildly recalibrating `scripts/shard-weights.json` / `win32/6` replay-span search in `scripts/test-shard.mjs`) reduces modeled `win32/6` peak and shard `5/6` concurrency contention without breaking `placeJobs` feasibility (`No eligible shard`) or changing `win32/8` fallback guarantees.
   - Only keep weight/partition changes if modeled peak and replay span strictly improve with generous eligibility headroom.
3. **Author OpenSpec artifacts (`skip_specs: true`):**
   - Author OpenSpec change artifacts under `openspec/changes/win32-six-shard-replay-ceiling-cli-parity-and-shard5-tuning-01m9hnzfhzg8xczed8xfc2s5sy/` (`skip_specs: true`).

## Scope

1. `scripts/test-shard.mjs` (if partition tuning improves `win32/6` without increasing fragility)
2. `scripts/shard-weights.json` (only if recalibration improves `win32/6` without degrading `win32/8`)
3. `tests/test-shard.test.mjs`
4. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Both `win32/6` and `win32/8` MUST remain 100% deterministic, disjoint, and cover all 75 test files with 0 drops/duplicates.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Keep `scripts/test-shard.mjs` well below `49,500 B` with zero external npm dependencies.
- Do NOT touch `.github/workflows/**`, `scripts/fixture-duration-parity.mjs`, `scripts/check-candidate.mjs`, `tests/ci-supply-chain.test.mjs`, `tests/publishing.test.mjs`, or `tests/check-candidate.test.mjs` (100% file-disjoint for 3-Driver parallel Wave 71).

## Done Looks Like

- `tests/test-shard.test.mjs` locks in `win32/6` replay-ceiling bounds and `i/6` CLI parity; `node --test tests/test-shard.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero warnings.

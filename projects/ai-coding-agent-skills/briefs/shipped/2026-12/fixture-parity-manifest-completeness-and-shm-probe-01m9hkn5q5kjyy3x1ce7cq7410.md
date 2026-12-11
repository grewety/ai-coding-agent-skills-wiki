---
title: Change Brief — Enforce Fixture Manifest Completeness, Clean Matrix Parity, and Guard Linux /dev/shm Probe
type: brief
project: ai-coding-agent-skills
slug: fixture-parity-manifest-completeness-and-shm-probe
change_id: fixture-parity-manifest-completeness-and-shm-probe-01m9hkn5q5kjyy3x1ce7cq7410
github_issue: 555
lane: shipped
status: shipped
stage: shipped
prs: "#558, #559"
next_action: none
worktree_head: b1e611147bddb62a2fec033b28e533fc4fe22191
track: loop-improvement
priority: 75
depends_on: none
scope_paths: scripts/fixture-duration-parity.mjs, scripts/check-candidate.mjs, tests/check-candidate.test.mjs, tests/agy-implementer.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: b1e611147bddb62a2fec033b28e533fc4fe22191
receipt_sha256: none
summary: "Enforced missing-key manifest completeness in scripts/fixture-duration-parity.mjs, cleaned checkMatrixParity in scripts/check-candidate.mjs (45,366 B), and guarded Linux /dev/shm probe in tests/agy-implementer.test.mjs (Issue #555, PR #558 at b1e61114, Archive PR #559 at 8c07dcfb)."
---

# Change Brief: Enforce Fixture Manifest Completeness, Clean Matrix Parity, and Guard Linux /dev/shm Probe

## Goal

Close all actionable Wave 69 Claude Opus 5.5 low-severity review notes across PR #550, PR #551, and PR #552 in one clean, disjoint sweep:

1. **Enforce manifest completeness in `scripts/fixture-duration-parity.mjs` + test coverage in `tests/check-candidate.test.mjs`:**
   - Currently `expectedWorkerCounts` only validates suites present as keys in `tests/fixture-shards.json`. If an enforced suite entry is accidentally deleted from `tests/fixture-shards.json`, local `check:candidate` passes while hosted `tests/test-shard.test.mjs` fails.
   - Loop over `expectedWorkerCounts` when validating real repository manifests (preserving synthetic fixture repos in tests unless they omit an enforced suite when testing that behavior, or checking missing enforced keys cleanly) so removing any of the 9 enforced suites from `tests/fixture-shards.json` fails locally in `< 1s` with an actionable error.
   - Add unit coverage in `tests/check-candidate.test.mjs` for: (a) a missing enforced suite key failing, (b) an enforced suite with the exact expected worker count passing (proving no over-rejection), and (c) cleaning up temporary `tests/review-incremental.test.mjs` state inside the fixture test.
2. **Clean up redundant `ubuntu-latest` entry in `scripts/check-candidate.mjs`:**
   - Remove the unused `ubuntu-latest` entry in `checkMatrixParity` (`expectedShardCounts` where `os === "ubuntu-latest"` is skipped anyway) and keep `scripts/check-candidate.mjs` strictly `< 45,500 B`.
3. **Guard the Linux `/dev/shm` regression test with a writability probe in `tests/agy-implementer.test.mjs`:**
   - Probe `/dev/shm` writability (e.g., `accessSync("/dev/shm", constants.W_OK)` inside a `try/catch`) before running the Linux `/dev/shm` scratch test so restricted Linux containers without a writable `/dev/shm` skip cleanly instead of failing.
4. **Author OpenSpec artifacts (`skip_specs: true`):**
   - Author OpenSpec change artifacts under `openspec/changes/fixture-parity-manifest-completeness-and-shm-probe-01m9hkn5q5kjyy3x1ce7cq7410/` (`skip_specs: true`).

## Scope

1. `scripts/fixture-duration-parity.mjs`
2. `scripts/check-candidate.mjs` (keep `< 45,500 B`)
3. `tests/check-candidate.test.mjs`
4. `tests/agy-implementer.test.mjs`
5. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- `scripts/check-candidate.mjs` MUST stay strictly `< 45,500 B` (`> 4,000 B` headroom below `49,500 B`).
- `fixture_duration_parity` MUST remain `< 2s` on Windows with zero external npm dependencies and without mutating the worktree.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `.github/workflows/**`, `scripts/test-shard.mjs`, `scripts/shard-weights.json`, `tests/test-shard.test.mjs`, `tests/ci-supply-chain.test.mjs`, or `skills/**` (100% file-disjoint from `#354` and `blacksmith-six-shard-windows-rebalance-01m9hkn5n223dxm51td59t6w2r` for 3-Driver parallel Wave 70).

## Done Looks Like

- `node --test tests/check-candidate.test.mjs tests/agy-implementer.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero warnings.

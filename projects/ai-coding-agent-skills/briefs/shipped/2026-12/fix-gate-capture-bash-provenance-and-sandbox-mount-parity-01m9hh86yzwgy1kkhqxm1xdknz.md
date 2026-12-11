---
title: Change Brief — Fix Windows Git Bash Gate-Capture Provenance and Linux Sandbox Mount-Overlap Parity
type: brief
project: ai-coding-agent-skills
slug: fix-gate-capture-bash-provenance-and-sandbox-mount-parity
change_id: fix-gate-capture-bash-provenance-and-sandbox-mount-parity-01m9hh86yzwgy1kkhqxm1xdknz
github_issue: 548
lane: shipped
status: shipped
stage: merged
prs: "551, 553"
next_action: "Merged PR #551 (a12d31f5) on 9-job Blacksmith CI in 3m24s; awaiting Wave 69 batched closure archive"
worktree_head: a12d31f53b310e4aeaf8e27fc66ae1fbace4d02f
track: loop-improvement
priority: 85
depends_on: none
scope_paths: skills/software-development/openspec-delivery/scripts/evidence-cli.mjs, tests/gate-capture.test.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/implementer-sandbox.mjs, tests/agy-implementer.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: a12d31f5
receipt_sha256: none
summary: Resolved Windows Git Bash case-insensitive PATH/SYSTEMROOT lookup in evidence-cli.mjs and Linux /dev/shm scratch parity in implementer-sandbox.mjs with regression tests.
---

# Change Brief: Fix Windows Git Bash Gate-Capture Provenance and Linux Sandbox Mount-Overlap Parity

## Goal

Eliminate the two real cross-environment portability bugs exposed live during the Wave 68 A/B runner benchmarks across GitHub-hosted, Avrea, and Blacksmith runners:

1. **Fix Windows Git Bash `gate-capture` provenance mismatch (`skills/software-development/openspec-delivery/scripts/evidence-retention.mjs` + `tests/gate-capture.test.mjs`):**
   - During Wave 68 benchmarks, running `npm run test:shard` under Git Bash on Windows (`shell: bash`) reproduced the exact same two failures in `tests/gate-capture.test.mjs` across **all three providers** (`github`, `avrea`, and `blacksmith`):
     - `security baseline disposition verifies captured reports and controls` (`AssertionError: false !== true`)
     - `checkbox inheritance requires a direct eligible child and matching passing parent` (`Error: Gate result provenance mismatch` at `evidence-retention.mjs:506`)
   - Diagnose the exact root cause (e.g., Windows Git Bash `PWD` / `TEMP` / `MSYS` path casing, symlink/POSIX-vs-Win32 path formatting, or environment inheritance during gate capture / provenance verification) and fix it cleanly without weakening provenance verification or security invariants.
   - Add a deterministic regression test in `tests/gate-capture.test.mjs` covering the Git Bash / mixed-case or MSYS-style environment case so it stays green under both `pwsh` and Git Bash on Windows.
2. **Fix Linux runner mount-overlap false positive in `implementer-sandbox.mjs` (`skills/autonomous-ai-agents/autonomous-implementation-review/scripts/implementer-sandbox.mjs` + `tests/agy-implementer.test.mjs`):**
   - During Wave 68 benchmarks, `avrea-ubuntu-latest-4-vcpu` failed two tests in `tests/agy-implementer.test.mjs` (`agy composes a fresh isolated launch with exact native rules and protected mount paths` and `agy refuses ambiguous root, path aliases, ambient settings and protected state`) with `Error: agy workspace, profile or protected state overlaps a sandbox mount` at `implementer-sandbox.mjs:318`.
   - Diagnose why Linux container/microVM runner temp/home layouts trigger a false-positive mount overlap in `agySandbox` while keeping genuine workspace/profile/protected-state overlap rejection fail-closed, and add deterministic unit coverage in `tests/agy-implementer.test.mjs`.
3. **Author OpenSpec artifacts (`skip_specs: true`):**
   - Author OpenSpec change artifacts under `openspec/changes/fix-gate-capture-bash-provenance-and-sandbox-mount-parity-01m9hh86yzwgy1kkhqxm1xdknz/` (`skip_specs: true`).

## Scope

1. `skills/software-development/openspec-delivery/scripts/evidence-retention.mjs` and `tests/gate-capture.test.mjs`
2. `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/implementer-sandbox.mjs` and `tests/agy-implementer.test.mjs`
3. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Do NOT weaken gate provenance cryptographic/digest checks or `agySandbox` fail-closed overlap containment for genuine overlaps.
- Do NOT bump skill package versions or touch `PROJECT.md` `parallel_companions` unless strictly required by existing tests (check `tests/skills.test.mjs` and `tests/well-known-skills.test.mjs` — if no files are added/removed under `skills/**`, inventory tests stay untouched and zero companion collisions occur!).
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `.github/workflows/**`, `scripts/check-candidate.mjs`, `tests/ci-supply-chain.test.mjs`, `tests/workflow-hardening.test.mjs`, `tests/test-shard.test.mjs`, or `tests/publishing.test.mjs` (100% file-disjoint from `adopt-blacksmith-managed-ci-runners-01m9hh86wpzf2sypgbchc1zk41` for parallel Wave 69).

## Done Looks Like

- `tests/gate-capture.test.mjs` passes cleanly under BOTH Windows `pwsh` AND Git Bash (`bash -c "node --test tests/gate-capture.test.mjs"`).
- `tests/agy-implementer.test.mjs` passes cleanly with deterministic unit coverage for Linux container/microVM mount layouts while still rejecting true overlaps.
- `node --test tests/gate-capture.test.mjs tests/agy-implementer.test.mjs tests/skills.test.mjs tests/well-known-skills.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly with zero warnings.

---
title: Change Brief — Fix live drain publication history test 300s Windows NTFS timeout
type: brief
project: ai-coding-agent-skills
slug: fix-live-drain-history-windows-timeout
change_id: fix-live-drain-history-windows-timeout-01mb0nhbdz6r5j2vys57z6e0dy
github_issue: "1206"
scope_specs: none
scope_paths: tests/delivery-operations-wave-train.mjs
gate: full-delivery
track: loop-improvement
priority: 10
depends_on: none
lane: shipped
status: shipped
stage: ci
prs: "1207"
next_action: "Watch PR #1207 CI, merge & archive (#1206), then rebase & ship #1199"
worktree_head: f4cd9be06fcdbf8cfe17172a92e31303e92fdc5b
updated: 2026-12-29
shipped_date: 2026-12-29
shipped_commit: e48486310ab6e7c81f2abde5a49b8fc85d314ee3
review_gates_required: none
receipt_sha256: none
summary: "Eliminated Windows shard 5/12 testDrainHistory 2s/300s flake via 5x5 events and deterministic performance.now clock (PR #1207, archived in PR #1208)"
---

# Change Brief: Fix live drain publication history test 300s Windows NTFS timeout

## Goal

Eliminate the systemic Windows CI `300s` overall `drain()` cap timeout in `testDrainHistory` (`runner: live drain handles long publication history` -> `live drain waits for publication and advances past four batches` at `tests/delivery-operations-wave-train.mjs:2495-2515`), which failed three times in Wave-50 (PR `#1203` attempt 1 at `344s`, PR `#1205` attempt 1 at `342.4s`, PR `#1205` attempt 2 at `347.3s`) due to `261` synchronous `fsync` atomic temp-write/rename cycles under 8-worker NTFS contention.

## Scope

- `tests/delivery-operations-wave-train.mjs` only (`testDrainHistory`).
- Zero edits to `skills/**`, `openspec/specs/`, or `tests/fixture-durations.json` (`skip_specs: true`).

## Hard Invariants

- Preserve real atomic `put()` / `fsync` persistence and real `drain(ctx, child, check, true)` execution (do not stub out `fsync` or `drain`).
- Prove `drain()` advances past the non-live 4-turn limit (`5` multi-event batches, `>= 2` empty publication polls while waiting for publication, and terminal sequence continuation / receipt verification) without triggering the `300_000 ms` `overall` cap on slow Windows CI runners.
- Preserve strict zero-overlap with active PR `#1205` (`#1199`).

## Non-Goals

- Do not alter production `wave-train-runner.mjs`, `wave-train-runner-stages.mjs`, mechanical companion versions, or `openspec/specs/`.

## Done Looks Like

- `testDrainHistory` passes deterministically on Linux and Windows shards (`tests/delivery-operations-supervisor-runner-recovery.test.mjs`) cleanly within the `300s` `drain()` budget, `npm run check:candidate -- --base origin/main --json` passes `ok: true`, Stage-2 Opus + Neon review approves, and PR merges to `main` to unblock `#1199`.

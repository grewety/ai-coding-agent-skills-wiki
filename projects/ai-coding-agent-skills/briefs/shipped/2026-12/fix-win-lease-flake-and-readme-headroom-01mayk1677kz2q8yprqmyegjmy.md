---
title: Change Brief — Fix Windows preclaim runner-lease PID-reuse flake and restore README.md byte headroom
type: brief
project: ai-coding-agent-skills
slug: fix-win-lease-flake-and-readme-headroom
change_id: fix-win-lease-flake-and-readme-headroom-01mayk1677kz2q8yprqmyegjmy
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/1158
scope_paths: tests/delivery-operations-wave-train.mjs, README.md
scope_specs: none
lane: shipped
status: shipped
stage: shipped
track: loop-improvement
priority: 98
depends_on: none
prs: "1161, 1162"
next_action: none
worktree_head: ab9c844a8d4d5c6531df743e09e7b9ac78ab4d79
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: e6e2ed38
review_gates_required: none
receipt_sha256: none
summary: Eliminated Windows preclaim runner-lease PID-reuse flake with deterministic ESRCH unused-PID probe and restored 450 B of README.md headroom (15,186 B -> 14,750 B) (PR 1161, 1162)
---

# Change Brief: Fix Windows preclaim runner-lease PID-reuse flake and restore `README.md` byte headroom

## Goal

Eliminate two concrete Wave-40 CI reliability and headroom blockers immediately before further feature waves:
1. **Fix the twice-observed Windows CI flake in `tests/delivery-operations-wave-train.mjs:1589` (`runner: preclaim recovery, lease, writer and challenge identity`):** Eliminate the Windows PID-reuse / process-exit-lag race that caused `acquireLease` to throw `Error: Outstanding runner lease` instead of treating the synthetic dead owner PID as stale (observed twice in Wave 40 on Windows shard 6/12: PR `#1152` run `52317683132` and `main` `a6d86b67` run `52319583027`).
2. **Restore `>= 400 B` of headroom in `README.md`:** At Wave-40 close (`58159e46`), `README.md` sits at `15,186 / 15,200 B` — only **14 bytes** below the `readmeWarnBytes: 15200` cap in `check-candidate.mjs`, putting every upcoming Wave-41+ skill release at immediate risk of a cross-OS CI failure. Tighten redundant phrasing in `README.md` to `<= 14,750 B` without dropping any required catalog entry, link, version pin, or documentation-test invariant.

## Problem Context (Sanitized)

- In `tests/delivery-operations-wave-train.mjs:1589-1593`, `testPreclaimRecovery()` spawns `spawnSync(process.execPath, ["--version"]).pid` and immediately writes that PID into `runner.lock/owner.json` expecting `acquireLease()` to detect a dead process via `process.kill(pid, 0)`. Under parallel 12-shard Windows CI execution, Windows can rapidly recycle the exited PID or delay kernel table cleanup, causing `process.kill(dead, 0)` to succeed and `acquireLease()` to throw `Error: Outstanding runner lease` instead of reclaiming the stale lock.
- Repeated Wave-40 catalog/version updates pushed `README.md` to `15,186 B` (`14 B` under `15,200 B`). Without restoring headroom up front, the next skill update touching `README.md` will fail `check-candidate.mjs` across Linux, macOS, and Windows.

## Scope

1. **Deterministic dead-PID selection in `tests/delivery-operations-wave-train.mjs`:**
   - Replace the race-prone `spawnSync(process.execPath, ["--version"]).pid` dead-owner lookup in `testPreclaimRecovery()` with a deterministic unallocated PID probe (for example, probing high non-existent PIDs until `process.kill(candidate, 0)` throws `ESRCH`, or injecting a deterministic `isPidAlive` / verified-dead PID helper) so the test never collides with a live or recycled Windows PID.
   - Verify `tests/delivery-operations-supervisor-runner-preclaim.test.mjs` passes deterministically under repeated runs without relaxing any lease, preclaim, writer, or challenge assertions.
2. **Restore `README.md` headroom (`<= 14,750 B`):**
   - Tighten verbose prose in `README.md` (routing deep procedural detail to existing `docs/` pages where already documented) while preserving every skill/bundle table entry, version pin, quick-start command, and `tests/documentation.test.mjs` / `tests/release-notes.test.mjs` assertion.
   - Keep `check-candidate.mjs` green with `0` new `headroomAlerts` and `README.md <= 14,750 B`.

## Hard Invariants

- Never weaken or skip lease-ownership checks in `wave-train-runner.mjs` or `tests/delivery-operations-wave-train.mjs`.
- Never drop normative facts, skill catalog rows, or link targets from `README.md` (Root `AGENTS.md` Rules 8–9).
- Preserve the exact 84-file `tests/*.test.mjs` shard inventory (`scripts/shard-weights.json`).

## Non-Goals

- Modifying `skills/` packages or bumping skill versions (kept strictly to `tests/delivery-operations-wave-train.mjs` and `README.md` for fast, disjoint Wave-41 execution).

## Done Looks Like

- `tests/delivery-operations-wave-train.mjs` selects a verified-dead PID without Windows PID-reuse races and passes `node --test tests/delivery-operations-supervisor-runner-preclaim.test.mjs`.
- `README.md` is `<= 14,750 B` (`>= 450 B` below `15,200 B` warn cap) with `npm test`, `npm run build`, and `node scripts/check-candidate.mjs` passing cleanly.

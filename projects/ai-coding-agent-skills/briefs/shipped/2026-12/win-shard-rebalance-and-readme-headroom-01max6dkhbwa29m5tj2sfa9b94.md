---
title: "Change Brief — Rebalance Windows CI shard 3/6 for Wave-C fixtures and add README headroom guard"
type: brief
project: ai-coding-agent-skills
slug: win-shard-rebalance-and-readme-headroom
change_id: win-shard-rebalance-and-readme-headroom-01max6dkhbwa29m5tj2sfa9b94
github_issue: "1125"
scope_paths: README.md, scripts/limits.json, scripts/check-candidate.mjs, scripts/shard-weights.json, tests/check-candidate.test.mjs, tests/delivery-operations-wave-train.mjs, tests/delivery-operations-supervisor.test.mjs, tests/test-shards.mjs, tests/fixture-durations.json, tests/fixture-shards.json
scope_specs: none
lane: shipped
status: shipped
stage: pr-open
track: loop-improvement
priority: 10
depends_on: none
prs: "1126, 1127"
next_action: "Watch PR 1126 CI checks and merge"
worktree_head: abb68270
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: f61649181ad4935206662a5d3de722cab6be6197
review_gates_required: none
receipt_sha256: none
summary: Rebalanced Windows CI shard 3/6 Wave-C Supervisor runners (-4m55s to 16m55s) and added readmeWarnBytes (15200) guard with README trimmed to 14926 B
---

# Change Brief: Rebalance Windows CI shard 3/6 for Wave-C fixtures and add README headroom guard

## Goal

Eliminate two concrete, measured Wave-33 friction and latency bottlenecks observed on PR `#1123` (`run 52203180894` & `run 52203744383`):
1. **Cut Windows CI shard `3/6` back down from `21m50s` (`1310s`) to `<10m`:** Wave C (`#1122`) nested ~20 new triage, effort-profile, and between-wave-update `t.test(...)` subtests inside existing registered `runner:` fixtures on shard `3/6`, doubling shard `3/6` wall time from `10m55s` (Wave 32) to `21m50s` (PR `#1123`, job `161431555463`) while peer Windows shards finished in `2m42s–4m49s` and Ubuntu in `2m14s`. Extract those heavy nested Wave-C scenarios into balanced top-level registered `runner:` tests and recalibrate `tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`, and `scripts/shard-weights.json`.
2. **Eliminate the 7-byte `README.md` CI trap:** `README.md` sits at `15,968 / 16,000 B` while `tests/check-candidate.test.mjs:2538` appends `+25 B` (`\nLocal candidate fixture.\n`), leaving only `7 B` of effective headroom and causing a cross-OS CI failure on a `+16 B` line edit in PR `#1123` (`run 52203180894`). Add `readmeWarnBytes` (e.g., `15,200`) to `scripts/limits.json` and `scripts/check-candidate.mjs` `headroomAlerts` so tight `README.md` headroom warns locally before push, and concisely trim ~400–600 bytes of redundant prose from `README.md` (preserving every link, anchor, version pin, and `documentation.test.mjs` assertion).

## Scope

1. **Windows CI Shard `3/6` Split & Rebalance (`tests/delivery-operations-wave-train.mjs`, `tests/delivery-operations-supervisor.test.mjs`, `tests/test-shards.mjs`, `tests/fixture-durations.json`, `tests/fixture-shards.json`, `scripts/shard-weights.json`):**
   - Split the Wave-C nested subtests (triage recovery, restart preservation, exhaustion, stall separation, effort profiles, between-wave update & rollback) into balanced top-level `runner:` tests without dropping or weakening any assertion.
   - Update `tests/delivery-operations-supervisor.test.mjs` exact `runner:` title inventory, `tests/fixture-durations.json`, `tests/fixture-shards.json`, and `scripts/shard-weights.json` so `fixture_duration_parity`, `shard_inventory`, `matrix_parity`, and `tests/test-shard.test.mjs` all pass and Windows shards `1/6..6/6` balance cleanly.
2. **`README.md` Headroom Guard & Concise Trim (`scripts/limits.json`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, `README.md`):**
   - Add `readmeWarnBytes` (`15200`) to `scripts/limits.json` and emit a `byte_caps` / `doc_test_paths` `headroomAlerts` warning in `scripts/check-candidate.mjs` when `README.md` reaches `>= readmeWarnBytes`.
   - Trim ~400–600 bytes of redundant phrasing from `README.md` (keeping all links, anchors, version pins, and security disclosures intact so `README.md` sits comfortably below `15,200 B` with zero new `headroomAlerts` and `tests/documentation.test.mjs` passes `66/66`).
   - Add regression tests in `tests/check-candidate.test.mjs` covering `readmeWarnBytes` warning emission and clean pass below threshold.

## Hard Invariants

- Never skip tests, relax assertions, or suppress genuine CI/security findings to shorten CI runtime.
- Never remove required links, version pins, security disclosures, or quickstart routing from `README.md` (`tests/documentation.test.mjs` must remain 100% green).
- Zero edits to `skills/**` or `openspec/specs/**` (no skill version bumps needed since only `README.md`, `scripts/`, and `tests/` change).
- Zero new `headroomAlerts` in `node scripts/check-candidate.mjs --base origin/main --json`.

## Non-Goals

- Changing skill runtime behavior or bumping skill/marketplace versions.
- Modifying `openspec/specs/**`.

## Done Looks Like

- Wave-C runner tests are distributed across balanced top-level registered fixtures, cutting Windows shard `3/6` critical-path runtime back under `~10m` with all parity checks passing.
- `scripts/limits.json` and `scripts/check-candidate.mjs` enforce `readmeWarnBytes`, `README.md` sits comfortably below `15,200 B`, and all affected suites + `check:candidate` pass cleanly with zero new `headroomAlerts`.

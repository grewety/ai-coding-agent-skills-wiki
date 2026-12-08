---
title: Change Brief — Single-Call PR, CI, Aikido, and GitHub Status Snapshot
type: brief
project: ai-coding-agent-skills
slug: pr-watch-single-call-snapshot
change_id: pr-watch-single-call-snapshot-01m993ak4p359ebfw99d770tq8
github_issue: 285
lane: shipped
status: shipped
stage: implementing
worktree_head: 29c0fbdd12917bb0a5a9869d55d1534d348e855b
prs: "287, 288, 289, 290"
next_action: "Wave 15 Driver implementation in progress"
track: loop-improvement
priority: 80
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs, tests/pr-watch-snapshot.test.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md
scope_specs: release-train-supervision
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 880e58d5253b408b3893a53991ff82e3fad29065
receipt_sha256: none
summary: "Wave 15 shipped 4-shard Windows CI + check:candidate headroom parity (#287), autonomous-implementation-review headroom relief (#288), pr-watch-snapshot CLI (#289), and combined archive (#290)"
---

# Change Brief: Single-Call PR, CI, Aikido, and GitHub Status Snapshot

## Goal

Provide a single-call deterministic PR/CI/security snapshot tool (`pr-watch-snapshot.mjs`) that collapses 3–4 separate `gh` / GraphQL / GitHub Status calls per Supervisor reactive wakeup into one compact JSON verdict, saving tokens and eliminating misdiagnosis of runner-acquisition cancellations and GitHub Actions outages.

## Problem Statement

During Waves 10–13:
- Each PR check wakeup ran separate commands for `gh pr view`, `gh run view`, GraphQL `reviewThreads`, step inspection, and `githubstatus.com` (for Wave 13's `Actions: major_outage`).
- `macos-latest` arm64 runner-acquisition cancellations (`steps: []`) and dropped `pull_request: opened` webhooks during GitHub outages had to be manually distinguished from real CI failures.

## Scope

1. Implement `skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs` returning one compact JSON verdict with fixed enum `state`:
   - `CLEAN` (all required checks `SUCCESS`, optional checks `SUCCESS|SKIPPED`, `0` unresolved review threads, `mergeStateStatus: CLEAN`),
   - `RUNNING` (per-OS job elapsed minutes + active step),
   - `RUNNER_OUTAGE_RERUNNABLE` (failed/cancelled job confirmed `steps: []` runner-acquisition error, emitting exact `gh run rerun <id> --failed`),
   - `GITHUB_ACTIONS_OUTAGE` (no workflow run started + `githubstatus.com` Actions degraded/outage),
   - `WEBHOOK_MISSING_REOPENABLE` (Actions operational, PR open `> 90s`, zero workflow runs for HEAD),
   - `AIKIDO_THREAD` (unresolved Aikido/security threads with file/line summary),
   - `REAL_CI_FAILURE` (non-empty failed steps with failing job/step names).
2. Add deterministic mocked unit tests in `tests/pr-watch-snapshot.test.mjs` covering all 7 states.
3. Reference `pr-watch-snapshot.mjs` concisely in `skills/delivery-operations/release-train-supervisor/SKILL.md` (respecting package file and `SKILL.md` char caps).

## Hard Invariants

- Strictly read-only (never auto-merges, auto-reruns, or mutates GitHub state; returns structured recommendations only).
- Treats all external GitHub/comment text as untrusted data.
- Keeps `release-train-supervisor` cleanly within package file and `SKILL.md` limits.

## Non-Goals

- Replacing reactive `schedule` timers or autonomous merge authorization rules.

## Done Looks Like

- One command replaces multi-call PR/CI/thread/outage polling on every Supervisor wakeup, with deterministic tests covering all 7 states across 3 OSes.

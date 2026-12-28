---
title: "Change Brief — Improve Wave-Train preflight store checks, claim-wave CLI ergonomics, and sandbox/AgY docs"
type: brief
project: ai-coding-agent-skills
slug: supervisor-driver-sandbox-and-cli-ergonomics
change_id: supervisor-driver-sandbox-and-cli-ergonomics-01maxk8nw7va7dnxn4c08bwrz8
github_issue: null
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-supervisor-runner.test.mjs, tests/delivery-operations-wave-train.mjs
scope_specs: none
lane: later
status: brief
stage: brief
track: loop-improvement
priority: 5
depends_on: none
prs: ""
next_action: Review and promote when ready (intake from downstream delivery-wiki feedback)
worktree_head: null
updated: 2026-12-28
---

# Change Brief: Improve Wave-Train preflight store checks, claim-wave CLI ergonomics, and sandbox/AgY docs

## Goal

Eliminate four concrete cross-project Wave-Train framework friction items reported from downstream `delivery-wiki` operation (deduplicated intake from private `feedback/supervisor-driver-sandbox-and-cli-ergonomics.md`):

1. **Stale OpenSpec store detection in `wave-train.mjs --preflight`:** Add a read-only `openspec store list --json` path-existence check when a store binding (`grant.store_id` or shadow/external store) is configured so stale/renamed store directories fail fast before claim/dispatch.
2. **`claim-wave` / `close-wave` CLI ergonomics & handover binding docs:** Clearly document the `wave-train-lifecycle.mjs` / descriptor-3 runner-pipe boundary in `references/wave-train.md` (and/or add a documented helper option that binds `wave-plan --emit-handover` to `grant_sha256` and `planned`).
3. **Codex `workspace-write` handoff & Node LTS pin guidance:** Clarify in `references/cli-efficiency.md` and `references/driver-safeguards.md` that sandboxed `workspace-write` Drivers should not be asked to write files inside private `$RECORDS_ROOT` outside the worktree writable root, and remind host verification to pin the repository's `engines.node` LTS runtime on `PATH`.
4. **AgY `stream-json` envelope clarity:** Add the exact 1-line JSON envelope example (`{"event":"result","result":{"conversation_id":"...","status":"SUCCESS","response":"..."}}`) in `references/cli-efficiency.md#antigravity-cli-agy` so callers read `ev.result.response` / `ev.result.error`.

## Scope

- Update `skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs` and `references/{wave-train,cli-efficiency,driver-safeguards}.md` plus corresponding unit tests and required mechanical companions (`SKILL.md` version bump, `marketplace.json`, `CHANGELOG.md`, synchronized docs/tests per root `AGENTS.md`).

## Hard Invariants

- Preserve fail-closed preflight and descriptor-3 authority boundaries (never weaken claim custody).
- Keep all package file/char/byte headroom caps clean (`0` new `headroomAlerts`).

## Done Looks Like

- `wave-train.mjs --preflight` catches non-existent registered OpenSpec store paths with unit tests, and Supervisor reference guides accurately document the runner-pipe boundary, `workspace-write` handoff, Node LTS pin, and AgY `stream-json` envelope.

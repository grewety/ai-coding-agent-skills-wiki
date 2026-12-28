---
title: "Change Brief — Improve Wave-Train preflight store checks, claim-wave CLI ergonomics, and sandbox/AgY docs"
type: brief
project: ai-coding-agent-skills
slug: supervisor-driver-sandbox-and-cli-ergonomics
change_id: supervisor-driver-sandbox-and-cli-ergonomics-01maxk8nw7va7dnxn4c08bwrz8
github_issue: 1144
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-lifecycle.mjs, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/delivery-operations/release-train-supervisor/references/herdr.md, skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-supervisor-runner.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/claude-installation.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-workflow.md, openspec/specs/release-train-supervision/spec.md
scope_specs: release-train-supervision
lane: shipped
status: shipped
stage: shipped
track: loop-improvement
priority: 7
depends_on: none
prs: "1147, 1148"
next_action: none
worktree_head: 20cc91851249a1bc242d4c2a35fafc8938327737
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: 0dc7719d9c9f9c4fca9d29b0b25fa5cab3228692
review_gates_required: none
receipt_sha256: none
summary: Added conditional read-only bound-store verification (external, pointer, root-only, shadow, and optional grant.store_id) to wave-train.mjs --preflight, clarified descriptor-3 claim/close boundaries, sandbox handoff, Node LTS pin, AgY stream-json envelope, CI watch timers, shadow store_head mapping, and Herdr tee streaming (PR 1147, 1148; release-train-supervisor 1.31.17 in delivery-operations 1.49.26)
---

# Change Brief: Improve Wave-Train preflight store checks, claim-wave CLI ergonomics, and sandbox/AgY docs

## Goal

Eliminate concrete cross-project Wave-Train framework friction items reported from downstream `delivery-wiki` operation (deduplicated intake from private `feedback/supervisor-driver-sandbox-and-cli-ergonomics.md`) plus Wave-38 Supervisor operational follow-ups:

1. **Stale OpenSpec store detection in `wave-train.mjs --preflight`:** Add a read-only `openspec store list --json` path-existence check when a store binding (`grant.store_id` or shadow/external store) is configured so stale/renamed store directories fail fast before claim/dispatch.
2. **`claim-wave` / `close-wave` CLI ergonomics & handover binding docs:** Clearly document the `wave-train-lifecycle.mjs` / descriptor-3 runner-pipe boundary in `references/wave-train.md` (and/or add a documented helper option that binds `wave-plan --emit-handover` to `grant_sha256` and `planned`).
3. **Codex `workspace-write` handoff, Node LTS pin, & AgY `stream-json` envelope (`references/cli-efficiency.md`, `references/driver-safeguards.md`):** Clarify that sandboxed `workspace-write` Drivers should not be asked to write files inside private `$RECORDS_ROOT` outside the worktree writable root, remind host verification to pin the repository's `engines.node` LTS runtime on `PATH`, add the exact 1-line AgY `stream-json` result envelope example (`{"event":"result","result":{"conversation_id":"...","status":"SUCCESS","response":"..."}}`), and document non-cancellable CI watch timers (`TimerCondition: "never"`) + explicit verification timeout floors.
4. **Wave-38 Supervisor reference follow-ups (`references/self-improvement-loop.md`, `references/herdr.md`):** Add the shadow-store `store_head` = vault `HEAD` mapping rule to `references/self-improvement-loop.md:119-123` (deferred out-of-scope note from `#1138` Opus R1), and document live `tee` streaming (`bash -o pipefail -c '... 2>&1 | tee <log>'`) for visible Herdr Core `codex exec` Driver panes in `references/herdr.md`.

## Scope

- Update `skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs` and `references/{wave-train,cli-efficiency,driver-safeguards}.md` plus corresponding unit tests and required mechanical companions (`SKILL.md` version bump, `marketplace.json`, `CHANGELOG.md`, synchronized docs/tests per root `AGENTS.md`).

## Hard Invariants

- Preserve fail-closed preflight and descriptor-3 authority boundaries (never weaken claim custody).
- Keep all package file/char/byte headroom caps clean (`0` new `headroomAlerts`).

## Done Looks Like

- `wave-train.mjs --preflight` catches non-existent registered OpenSpec store paths with unit tests, and Supervisor reference guides accurately document the runner-pipe boundary, `workspace-write` handoff, Node LTS pin, and AgY `stream-json` envelope.

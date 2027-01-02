---
title: Change Brief — Sync wiki-delivery-sync companion version pins to 1.52.0
type: brief
project: ai-coding-agent-skills
slug: sync-wiki-delivery-sync-version-pins-1-52
change_id: sync-wiki-delivery-sync-version-pins-1-52-01mbadrv5s288ch35eb800c3ys
github_issue: null
priority: 25
depends_on: none
scope_paths: docs/openspec-installation.md, skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md, skills/delivery-operations/wiki-delivery-sync/references/runtime-provenance.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-train-control.mjs, tests/documentation.test.mjs
scope_specs: none
lane: later
status: brief
stage: brief
prs: []
next_action: Ready for low-cost doc sync wave or fold into next wiki-delivery-sync change
worktree_head: null
updated: 2027-01-02
---

# Change Brief: Sync wiki-delivery-sync companion version pins to 1.52.0

> **Wave 66 Review Evidence:** `#1318` Stage 2 R1–R4 reviewers (`claude-opus-5-6`, `mcode` `minimax/MiniMax-M4`) noted three out-of-scope `1.51.0` doc references (`docs/openspec-installation.md:189`, `skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md:5`, `references/runtime-provenance.md:7`) plus an optional inline note on `wiki-train-control.mjs:170` regarding safe empty `0700` fallback-directory preservation on rolled-back marker writes.

## Goal

Update remaining `1.51.0` predecessor references to `1.52.0` (including the newest `1.51.0 -> 1.52.0` predecessor inventory in `bootstrap-and-migration.md`), add the clarifying trade-off comment at `wiki-train-control.mjs:170`, and align `documentation.test.mjs` / `openspec-mechanical-companions` so future `wiki-delivery-sync` version bumps keep those references synchronized in-scope.

## Scope

- `docs/openspec-installation.md`, `skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md`, `references/runtime-provenance.md`, `scripts/wiki-train-control.mjs` (plus companion bumps if touching `skills/`).

## Hard Invariants

- Do not remove existing historical upgrade paths inside `bootstrap-and-migration.md`; preserve `wiki-train-control.mjs` concurrent-writer directory safety.

## Non-Goals

- Changing runtime `train-pause` / `train-resume` behavior.

## Done Looks Like

- All `wiki-delivery-sync` onboarding/migration guides and docs match `1.52.0` cleanly with zero stale `1.51.0` references.

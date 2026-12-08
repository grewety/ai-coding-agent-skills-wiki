---
title: Change Brief — Cross-Project Wave Planning, Rotation, and Scope-Path Readiness Lint
type: brief
project: wiki
slug: wiki-readiness-scope-paths-existence-check
change_id: wiki-readiness-scope-paths-existence-check-01m99re0vg4wg2f9e90jtdjcs9
github_issue: null
lane: shipped
status: shipped
stage: implementing
next_action: "W19-C Driver implementing cross-project wave planning/rotation and scope_paths readiness lint"
track: loop-improvement
priority: 88
depends_on: none
scope_paths: scripts/wiki-wave.mjs, scripts/wiki-check.mjs, scripts/session-rotation.mjs, scripts/wiki.test.mjs, scripts/session-rotation.test.mjs
scope_specs: none
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: d8b53f9262033103112437075d9e3f01a222a24e
receipt_sha256: none
summary: "Added cross-project wave planning & rotation (--project all default), distinct repo-root verification, scope_specs: none suppression, and read-only scope_paths readiness lint (35/35 tests, Claude Opus 5.5 R2 approve 0 findings)"
---

# Change Brief: Cross-Project Wave Planning, Rotation, and Scope-Path Readiness Lint

## Goal

Upgrade the delivery-wiki control plane so Wave-Train planning and rotation consider **all projects within the delivery-wiki** by default and catch stale `scope_paths` before Driver dispatch:
1. Extend `wave-plan --readiness-lint` in `scripts/wiki-wave.mjs` to check concrete `scope_paths` existence against each brief's target checkout (`_meta/local.md` `repository_root` for product repos, `$WIKI_ROOT` for `project: wiki`) and stop emitting false `missing scope openspec/specs/none` warnings when `scope_specs: none`.
2. Support **cross-project Wave-Train rotation** (`--project all` or omitted `--project` in `wave-plan --emit-rotation` and `scripts/session-rotation.mjs rotate`) so successor Wave-Train Supervisors automatically evaluate, rank, and schedule eligible `briefs/next/` across **every** registered project in `projects/*` (e.g., both `ai-coding-agent-skills` and `wiki`) instead of locking rotation to a single project.

## Problem Statement

Observed across Waves 17–18:
- Wave 17 brief `aikido-clean-path-helper-and-zero-confirm-policy-01m993akd76eeyvw9qy8rctvvy` had stale `scope_paths` undetected by `--readiness-lint`.
- Wave 18 `wave-plan --readiness-lint` emitted a false readiness warning `has missing scope openspec/specs/none` for `wiki` briefs declaring `scope_specs: none`, and checked `projects/wiki` `scope_paths` against the wrong path or missing test filename.
- Operator explicitly directed that **all projects within the delivery-wiki** must be considered when planning the next wave, whereas `scripts/session-rotation.mjs rotate` currently requires a single `--project <name>`.

## Scope

1. **Readiness lint fixes & `scope_paths` existence check (`scripts/wiki-wave.mjs`, `scripts/wiki-check.mjs`):**
   - Treat `scope_specs: none` (case-insensitive) as an empty spec list in `wave-plan --readiness-lint` (zero false `openspec/specs/none` warnings).
   - Check each concrete entry in `scope_paths` against the brief's repository root (`_meta/local.md` `repository_root` for product projects; wiki checkout root for `project: wiki`), flagging missing parent directories or mislocated modified paths while allowing legitimate new files whose parent directory exists.
2. **Cross-project Wave-Train planning & rotation (`scripts/wiki-wave.mjs`, `scripts/session-rotation.mjs`):**
   - In `scripts/wiki-wave.mjs` (`wave-plan` without `--project` or with `--project all`), stop excluding higher/sibling-priority briefs from other projects with `different_projects`: check `overlap-check` **per-project** (since distinct projects live in distinct Git repositories and never collide with each other) while selecting up to `--max-drivers` total disjoint briefs ranked by priority across **all** delivery-wiki projects!
   - Allow `wave-plan --emit-rotation` and `scripts/session-rotation.mjs rotate` to accept `--project all` (or omitted `--project`) so the emitted `handover.md` and `rotation-prompt.md` evaluate all projects under `projects/*` (e.g. `ai-coding-agent-skills` AND `wiki`).
   - Preserve full backward compatibility when `--project <single-name>` is passed explicitly.
3. **Unit tests (`scripts/wiki.test.mjs`, `scripts/session-rotation.test.mjs`):**
   - Cover `scope_specs: none` suppression, stale `scope_paths` detection, valid new-file tolerance, and cross-project (`--project all` / omitted `--project`) `wave-plan --emit-rotation` + `session-rotation.mjs rotate --dry-run`.

## Hard Invariants

- Strictly read-only against target product repositories during `wave-plan --readiness-lint`.
- Zero breaking changes for existing single-project `--project <name>` callers.
- `node scripts/wiki-check.mjs --strict` and full wiki test suite (`node --test scripts/*.test.mjs`) pass cleanly.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`).

## Done Looks Like

- `node scripts/wiki.mjs wave-plan --readiness-lint --json` (across all projects) returns 0 false `openspec/specs/none` warnings and accurately flags missing `scope_paths` roots.
- `node scripts/session-rotation.mjs rotate --project all ...` generates a cross-project handover and rotation prompt considering all delivery-wiki projects cleanly.

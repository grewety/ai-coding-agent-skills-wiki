---
title: Change Brief — Split Top 4 Autonomous Implementation Review >33.5 KB Scripts (+0 Files) Below 33.0 KB
type: brief
project: ai-coding-agent-skills
slug: air-top4-33kb-pure-helper-split
change_id: air-top4-33kb-pure-helper-split-01m9nh0jg3sz32fv6s9rp7p3a1
github_issue: 858
lane: shipped
status: shipped
stage: merged
prs: "859, 861"
next_action: "Merged PR #859; awaiting Wave 118-A merge for batched archive"
worktree_head: f68ca3c2ffacc5846ee190136552bc6cad3f109c
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review, skills/autonomous-ai-agents/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, tests/openspec-orchestration-core.test.mjs, tests/low-touch-review.test.mjs, tests/review-direct-runtime.test.mjs, tests/review-candidate.test.mjs, tests/worker-handoff.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 2cc7ca8a8ca14b1f074213ff62678d29cb160cda
receipt_sha256: none
summary: "Split pure helpers from top 4 autonomous-implementation-review >33.5 KB scripts into run-implementer.mjs (29.4-32.4 KB, +0 files at 44/45, zero added FS sinks) and synced 0.38.21 / autonomous-orchestration 1.28.21 (#858, PR #859, Archive #861)"
---

# Change Brief: Split Top 4 `autonomous-implementation-review` `>33.5 KB` Scripts (`+0` Files) Below 33.0 KB

## Goal

Build proactive headroom on the **4 largest `autonomous-implementation-review` scripts (`>33.5 KB`, including the #1 largest script in the entire repository)** — dropping all 4 comfortably below `33,000 B` with **`+0` new packaged files** (`autonomous-implementation-review` strictly `44/45`) and **ZERO added `fs`/process sinks in the PR diff**, while remaining 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 118-A (`test-shard-run-di-and-sinks-closure-for-scope-polish-01m9nh0je5yync46chta5ga83s`):

1. **Extract cohesive PURE (non-FS) helpers from the 4 `>33.5 KB` `autonomous-implementation-review`-exclusive scripts into existing `autonomous-implementation-review`-exclusive smaller modules (`+0` files):**
   - Source scripts (all 4 must drop comfortably below `33,000 B`):
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/worker-handoff.mjs` (`33,870 B` — current #1 largest script repo-wide!)
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-worktree.mjs` (`33,637 B`)
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-schemas.mjs` (`33,594 B`)
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-candidate.mjs` (`33,515 B`)
   - Safe `autonomous-implementation-review`-exclusive smaller destination modules (all must stay `< 33,000 B`):
     - `implementer-state.mjs` (`11,613 B`), `run-implementer.mjs` (`11,810 B`), `herdr_lifecycle_watch.mjs` (`15,941 B`), `implementer-supervisor.mjs` (`17,185 B`), `implementer-bindings.mjs` (`19,340 B`), `implementer-sandbox.mjs` (`20,647 B`), `worker-runtime-policy.mjs` (`20,693 B`), `implementer-recovery.mjs` (`22,515 B`).
   - **NEVER touch any of the 13 shared byte-identical mirrored modules** (`adapter-qualification.mjs`, `agent-configuration.mjs`, `agent-discovery.mjs`, `agent-role-adapters.mjs`, `agent-role-config.mjs`, `agent-setup.mjs`, `detect-agents.mjs`, `harness-result.mjs`, `low-touch-policy.mjs`, `planning-inventory.mjs`, `role-config.mjs`, `runtime-version.mjs`, `setup.mjs`).
   - **ZERO added `open`/`openSync`/`readFile`/`writeFile`/`.writeFile`/`mkdir`/`unlink`/`rm`/`spawn`/`exec` FS or process sinks anywhere in `git diff origin/main -- skills/autonomous-ai-agents/`** (do NOT reorder or touch unrelated existing `node:fs`/`node:child_process` import lines into added diff lines!), cycle-free top-of-file ESM imports, uniform 2-space indentation, and 100% export/re-export compatibility.
2. **Add direct unit tests (positive + negative/rejection paths + export identity):**
   - Add concise direct unit tests in existing AIR test suites covering the newly extracted pure helpers (positive + negative/rejection inputs) and verifying exact export/re-export identity (`assert.strictEqual`) from both destination and original modules.
3. **Synchronize versions, package inventories, and companion guides (`autonomous-implementation-review 0.38.20 -> 0.38.21`, `autonomous-orchestration 1.28.20 -> 1.28.21`):**
   - Pre-grepped exact version pins to update (all verified on `origin/main` `5b97c525`):
     - `skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md` (line 4 ONLY: `version: 0.38.21` — keep body untouched!)
     - `skills/autonomous-ai-agents/AGENTS.md` (line 82: `0.38.21`, `1.28.21`)
     - `.claude-plugin/marketplace.json` (line 23: `autonomous-orchestration` `"version": "1.28.21"`)
     - `AGENTS.md` (line 93: `0.38.21`, `1.28.21`)
     - `README.md` (line 925: `1.28.21`, `0.38.21`)
     - `CHANGELOG.md` (add concise bullet under `## Unreleased` referencing `autonomous-implementation-review` `0.38.21` and `autonomous-orchestration` `1.28.21`; keep existing bullets intact!)
     - `docs/claude-installation.md` (line 213: `1.28.21`, `0.38.21`)
     - `docs/claude-reviewer.md` (line 36: `0.38.21`, `1.28.21`)
     - `docs/openspec-installation.md` (line 70: `1.28.21`, `0.38.21`)
     - `docs/openspec-workflow.md` (lines 959–960: `0.38.21`, `1.28.21`)
     - `docs/worker-runtime.md` (line 55: `0.38.21`, `1.28.21`)
     - `tests/claude-packaging.test.mjs` (line 230: `"0.38.21"`, `"1.28.21"`)
     - `tests/release-notes.test.mjs` (lines 58–59: `0\.38\.21`, `1\.28\.21`)
     - `tests/well-known-skills.test.mjs` (line 67: `"0.38.21"`; file list unchanged at 44 files since `+0` new files!)

## Scope

1. `skills/autonomous-ai-agents/autonomous-implementation-review/**` (`44/45` files unchanged, `+0` files)
2. Companion version pins (`skills/autonomous-ai-agents/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `docs/claude-installation.md`, `docs/claude-reviewer.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`)
3. Packaging, docs, and AIR unit tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`, and relevant existing AIR test files in `scope_paths`)
4. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/air-top4-33kb-pure-helper-split-01m9nh0jg3sz32fv6s9rp7p3a1/`

## Hard Invariants

- Keep `autonomous-implementation-review` strictly at **`44/45` packaged files** (`+0` new files), keep `SKILL.md` body untouched apart from line 4 `version: 0.38.21`, and **DO NOT TOUCH** any of the 13 shared mirrored modules.
- Do NOT change `openspec-delivery` (`1.24.23`), `openspec-development` (`1.24.23`), `wiki-delivery-sync` (`1.16.7`), `release-train-supervisor` (`1.14.4`), `delivery-operations` (`1.23.8`), or `openspec-next` (`0.11.3`).
- **ZERO added `open(` / `openSync(` / `readFile(` / `writeFile(` / `.writeFile(` / `spawn(` / `exec` FS or process sinks** anywhere in `git diff origin/main -- skills/autonomous-ai-agents/` (do NOT reorder unrelated existing FS/process imports into added diff lines); cycle-free top-of-file ESM imports; uniform 2-space indentation; all 4 source scripts and all destination modules `< 33,000 B`.
- **STRICTLY DISJOINT FROM WAVE 118-A:** Do NOT touch `scripts/check-candidate-sinks.mjs`, `tests/check-candidate.test.mjs`, `tests/test-shards.mjs`, `tests/test-shard.test.mjs`, `skills/software-development/**`, `skills/delivery-operations/**`, or `openspec/specs/**`.

## Done Looks Like

- Targeted packaging, docs, skills, and AIR unit test suites, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

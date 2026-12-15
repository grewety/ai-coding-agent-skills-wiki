---
title: Change Brief — Split Top 5 OpenSpec Delivery >33.0 KB Scripts (+0 Files) Below 33.0 KB
type: brief
project: ai-coding-agent-skills
slug: openspec-delivery-top5-33kb-pure-helper-split
change_id: openspec-delivery-top5-33kb-pure-helper-split-01m9njnzb1z2bq4e53bmw0gqfa
github_issue: 863
prs: "864, 866"
lane: shipped
status: shipped
stage: merged
next_action: "PR #864 merged at b35b02a4; awaiting PR #865 merge for batched archive PR"
worktree_head: b35b02a46e8ea953b3e8bba7f3063ce451aac06f
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/software-development/openspec-delivery, skills/software-development/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, tests/delivery-runtime.test.mjs, tests/protected-finish.test.mjs, tests/operator-workflow.test.mjs, tests/low-touch-delivery.test.mjs, tests/item55-pr-fix-lineage-goal-first.test.mjs, tests/item55-pr-fix-lineage-task-guided.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: b35b02a46e8ea953b3e8bba7f3063ce451aac06f
receipt_sha256: none
summary: "Split all 5 openspec-delivery >33.0 KB scripts below 33.0 KB (+0 files staying 45/45, zero added FS sinks, eliminating all >33.5 KB packaged scripts repo-wide) and bumped openspec-delivery/openspec-development to 1.24.24"
---

# Change Brief: Split Top 5 `openspec-delivery` `>33.0 KB` Scripts (`+0` Files) Below 33.0 KB

## Goal

Eliminate **ALL remaining `>33.5 KB` packaged skill scripts repo-wide** and drop all 5 `openspec-delivery` scripts above `33,000 B` comfortably below `33,000 B` with **`+0` new packaged files** (`openspec-delivery` strictly `45/45`) and **ZERO added `fs`/process sinks in the PR diff**, while remaining 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 119-A (`sinks-arrow-label-regex-and-air-test-depth-polish-01m9njnz8w5jy0f8grch74d7nm`):

1. **Extract cohesive PURE (non-FS) helpers from the 5 `>33.0 KB` `openspec-delivery`-exclusive scripts into existing `openspec-delivery`-exclusive smaller modules (`+0` files):**
   - Source scripts (all 5 must drop comfortably below `33,000 B`):
     - `skills/software-development/openspec-delivery/scripts/protected-finish.mjs` (`33,827 B` — current #1 largest script repo-wide!)
     - `skills/software-development/openspec-delivery/scripts/delegated-delivery.mjs` (`33,803 B`)
     - `skills/software-development/openspec-delivery/scripts/delivery-preflight.mjs` (`33,523 B`)
     - `skills/software-development/openspec-delivery/scripts/pr-fix-lineage.mjs` (`33,172 B`)
     - `skills/software-development/openspec-delivery/scripts/change-guard.mjs` (`33,115 B`)
   - Safe `openspec-delivery`-exclusive smaller destination modules (all must stay `< 33,000 B` and cycle-free):
     - `change-name.mjs` (`4,629 B`), `waived-receipt.mjs` (`7,161 B`), `local-harness.mjs` (`9,366 B`), `finish-trigger-credits.mjs` (`12,357 B`), `change-workspace.mjs` (`22,125 B`), `operator-status.mjs` (`23,446 B`), `delivery-control.mjs` (`24,106 B`).
   - **NEVER touch any of the 13 shared byte-identical mirrored modules** (`adapter-qualification.mjs`, `agent-configuration.mjs`, `agent-discovery.mjs`, `agent-role-adapters.mjs`, `agent-role-config.mjs`, `agent-setup.mjs`, `detect-agents.mjs`, `harness-result.mjs`, `low-touch-policy.mjs`, `planning-inventory.mjs`, `role-config.mjs`, `runtime-version.mjs`, `setup.mjs`).
   - **ZERO added `open`/`openSync`/`readFile`/`writeFile`/`.writeFile`/`mkdir`/`unlink`/`rm`/`spawn`/`exec` FS or process sinks anywhere in `git diff origin/main -- skills/software-development/`** (do NOT reorder or touch unrelated existing `node:fs`/`node:child_process` import lines into added diff lines!), cycle-free top-of-file ESM imports, uniform 2-space indentation, and 100% export/re-export compatibility.
2. **Add direct unit tests (positive + negative/rejection paths + export identity):**
   - Add concise direct unit tests in existing `openspec-delivery` test suites (`tests/protected-finish.test.mjs`, `tests/delivery-runtime.test.mjs`, `tests/operator-workflow.test.mjs`, `tests/low-touch-delivery.test.mjs`, or `tests/item55-pr-fix-lineage-*.test.mjs`) covering the newly extracted pure helpers with rich non-undefined positive + negative/rejection fixtures and verifying exact export/re-export identity (`assert.strictEqual`) from both destination and original modules.
3. **Synchronize versions, package inventories, and companion guides (`openspec-delivery 1.24.23 -> 1.24.24`, `openspec-development 1.24.23 -> 1.24.24`):**
   - Pre-grepped exact 13 version-pin locations (verified on `origin/main` `2823eab6`):
     - `skills/software-development/openspec-delivery/SKILL.md` (line 4 ONLY: `version: 1.24.24` — keep body untouched!)
     - `skills/software-development/AGENTS.md` (line 74: `1.24.24`, `1.24.24`)
     - `.claude-plugin/marketplace.json` (line 10: `openspec-development` `"version": "1.24.24"`)
     - `AGENTS.md` (line 93: `1.24.24`, `1.24.24`)
     - `README.md` (lines 923–924: `1.24.24`, `1.24.24`)
     - `CHANGELOG.md` (add concise bullet under `## Unreleased` referencing `openspec-delivery` `1.24.24` and `openspec-development` `1.24.24`; keep existing bullets intact!)
     - `docs/claude-installation.md` (lines 202–203: `1.24.24`, `1.24.24`)
     - `docs/openspec-installation.md` (line 62: `1.24.24`, `1.24.24`)
     - `docs/openspec-workflow.md` (lines 958–959: `1.24.24`, `1.24.24`)
     - `docs/worker-runtime.md` (lines 53–54: `1.24.24`, `1.24.24`)
     - `tests/claude-packaging.test.mjs` (line 230: `"1.24.24"`, `"1.24.24"`)
     - `tests/release-notes.test.mjs` (lines 56–57: `1\.24\.24`, `1\.24\.24`)
     - `tests/well-known-skills.test.mjs` (line 65: `"1.24.24"`; file list unchanged at 45 files since `+0` new files!)

## Scope

1. `skills/software-development/openspec-delivery/**` (`45/45` files unchanged, `+0` files)
2. Companion version pins (`skills/software-development/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `docs/claude-installation.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`)
3. Packaging, docs, and `openspec-delivery` unit tests in `scope_paths`
4. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/openspec-delivery-top5-33kb-pure-helper-split-01m9njnzb1z2bq4e53bmw0gqfa/`

## Hard Invariants

- Keep `openspec-delivery` strictly at **`45/45` packaged files** (`+0` new files), keep `SKILL.md` body untouched apart from line 4 `version: 1.24.24`, and **DO NOT TOUCH** any of the 13 shared mirrored modules.
- Do NOT change `autonomous-implementation-review` (`0.38.21`), `autonomous-orchestration` (`1.28.21`), `wiki-delivery-sync` (`1.16.7`), `release-train-supervisor` (`1.14.4`), `delivery-operations` (`1.23.8`), or `openspec-next` (`0.11.3`).
- **ZERO added `open(` / `openSync(` / `readFile(` / `writeFile(` / `.writeFile(` / `spawn(` / `exec` FS or process sinks** anywhere in `git diff origin/main -- skills/software-development/` (do NOT reorder unrelated existing FS/process imports into added diff lines); cycle-free top-of-file ESM imports; uniform 2-space indentation; all 5 source scripts and all destination modules `< 33,000 B`.
- **STRICTLY DISJOINT FROM WAVE 119-A:** Do NOT touch `scripts/check-candidate-sinks.mjs`, `scripts/recursive-cleanup-check.mjs`, `tests/check-candidate.test.mjs`, `tests/review-candidate.test.mjs`, `skills/autonomous-ai-agents/**`, `skills/delivery-operations/**`, or `openspec/specs/**`.

## Done Looks Like

- Targeted packaging, docs, and `openspec-delivery` unit test suites, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

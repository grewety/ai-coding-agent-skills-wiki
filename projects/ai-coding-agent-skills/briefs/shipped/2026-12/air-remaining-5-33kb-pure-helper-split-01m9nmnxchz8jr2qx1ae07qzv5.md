---
title: Change Brief — Split All 5 Remaining AIR >33.0 KB Scripts (+0 Files) Below 32.2 KB
type: brief
project: ai-coding-agent-skills
slug: air-remaining-5-33kb-pure-helper-split
change_id: air-remaining-5-33kb-pure-helper-split-01m9nmnxchz8jr2qx1ae07qzv5
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/868
lane: shipped
status: shipped
stage: pr-checks
prs: https://github.com/grewety/ai-coding-agent-skills/pull/870
worktree_head: 1471246b73338bfe84bdab3248ab7e9865bf6834
next_action: "Waiting for rebased PR #870 CI and Aikido checks on 1471246b"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review, skills/autonomous-ai-agents/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, tests/review-candidate.test.mjs, tests/review-direct-receipts.test.mjs, tests/review-direct-runtime.test.mjs, tests/openspec-orchestration-core.test.mjs, tests/low-touch-review.test.mjs, tests/implementer-runtime.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: d314a7feadc347a948b6bb79e6692f6df1751510
receipt_sha256: none
summary: "Split All 5 Remaining AIR >33.0 KB Scripts (+0 Files) Below 32.2 KB"
---

# Change Brief: Split All 5 Remaining AIR `>33.0 KB` Scripts (`+0` Files) Below 32.2 KB

## Goal

Drop **ALL 5 remaining `autonomous-implementation-review` scripts above `33.0 KB`** comfortably below `32,200 B` (`> 800 B` headroom below `33,000 B`) with **`+0` new packaged files** (`autonomous-implementation-review` strictly `44/45`) and **ZERO added `fs`/process sinks in the PR diff**, while remaining 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 120-A (`root-scripts-top2-33kb-pure-helper-split-01m9nmnxag2jgnekqsg6rwtjh3`):

1. **Extract cohesive PURE (non-FS) helpers verbatim from all 5 `>33.0 KB` AIR-exclusive scripts into existing AIR-exclusive smaller modules (`+0` files):**
   - Source scripts (ALL 5 must drop comfortably `< 32,200 B`):
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-spend.mjs` (`33,484 B` — current #1 largest packaged skill script repo-wide!)
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-stream-audit.mjs` (`33,443 B`)
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs` (`33,392 B`)
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/orchestration-core.mjs` (`33,351 B`)
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-receipt.mjs` (`33,235 B`)
   - Safe AIR-exclusive smaller destination modules (ALL destinations MUST stay `< 31,500 B` and cycle-free):
     - `implementer-state.mjs` (`11,613 B`), `implementer-supervisor.mjs` (`17,185 B`), `implementer-bindings.mjs` (`19,340 B`), `implementer-sandbox.mjs` (`20,647 B`), `worker-runtime-policy.mjs` (`20,693 B`), `implementer-recovery.mjs` (`22,515 B`), `run-implementer.mjs` (`23,242 B`).
   - **NEVER touch any of the 13 shared byte-identical mirrored modules** (`adapter-qualification.mjs`, `agent-configuration.mjs`, `agent-discovery.mjs`, `agent-role-adapters.mjs`, `agent-role-config.mjs`, `agent-setup.mjs`, `detect-agents.mjs`, `harness-result.mjs`, `low-touch-policy.mjs`, `planning-inventory.mjs`, `role-config.mjs`, `runtime-version.mjs`, `setup.mjs`).
   - **Move helpers verbatim:** Do NOT make unrequested logic/regex rewrites inside moved code. Keep **ZERO added `open`/`openSync`/`readFile`/`writeFile`/`.writeFile`/`mkdir`/`unlink`/`rm`/`spawn`/`exec` FS or process sinks anywhere in `git diff origin/main -- skills/autonomous-ai-agents/`** (do NOT reorder unrelated existing `node:fs`/`node:child_process` import lines into added diff lines!), cycle-free top-of-file ESM imports, uniform 2-space indentation, and 100% export/re-export compatibility.
2. **Add direct unit tests (positive + negative/rejection paths + export identity):**
   - Add concise direct unit tests in matching existing AIR test suites (`tests/review-candidate.test.mjs`, `tests/review-direct-receipts.test.mjs`, `tests/review-direct-runtime.test.mjs`, `tests/openspec-orchestration-core.test.mjs`, `tests/low-touch-review.test.mjs`, `tests/implementer-runtime.test.mjs`) covering every newly extracted pure helper with rich non-undefined positive AND targeted negative/rejection fixtures, plus exact `assert.strictEqual` identity checks wherever a helper is re-exported from its original module.
3. **Synchronize versions, package inventories, and companion guides (`autonomous-implementation-review 0.38.21 -> 0.38.22`, `autonomous-orchestration 1.28.21 -> 1.28.22`):**
   - Pre-grepped exact 14 version-pin locations (verified on `origin/main` `0112b3ad`):
     1. `skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md` (line 4 ONLY: `version: 0.38.22` — keep body 100% untouched!)
     2. `skills/autonomous-ai-agents/AGENTS.md` (line 83: `0.38.22`, `1.28.22`)
     3. `.claude-plugin/marketplace.json` (line 23: `autonomous-orchestration` `"version": "1.28.22"`)
     4. `AGENTS.md` (line 93: `0.38.22`, `1.28.22`)
     5. `README.md` (line 925: `1.28.22`, `0.38.22`)
     6. `CHANGELOG.md` (add concise bullet under `## Unreleased` referencing `autonomous-implementation-review` `0.38.22` and `autonomous-orchestration` `1.28.22`; keep existing bullets intact!)
     7. `docs/claude-installation.md` (line 213: `1.28.22`, `0.38.22`)
     8. `docs/claude-reviewer.md` (line 36: `0.38.22`, `1.28.22`)
     9. `docs/openspec-installation.md` (line 70: `1.28.22`, `0.38.22`)
     10. `docs/openspec-workflow.md` (lines 959–960: `0.38.22`, `1.28.22`)
     11. `docs/worker-runtime.md` (line 55: `0.38.22`, `1.28.22`)
     12. `tests/claude-packaging.test.mjs` (line 230: `"0.38.22"`, `"1.28.22"`)
     13. `tests/release-notes.test.mjs` (lines 58–59: `0\.38\.22`, `1\.28\.22`)
     14. `tests/well-known-skills.test.mjs` (line 67: `"0.38.22"`; file list unchanged at 44 files since `+0` new files!)

## Scope

1. `skills/autonomous-ai-agents/autonomous-implementation-review/**` (`44/45` files unchanged, `+0` files)
2. Companion version pins (`skills/autonomous-ai-agents/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `docs/claude-installation.md`, `docs/claude-reviewer.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`)
3. Packaging, docs, and AIR unit tests in `scope_paths`
4. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/air-remaining-5-33kb-pure-helper-split-01m9nmnxchz8jr2qx1ae07qzv5/`

## Hard Invariants

- Keep `autonomous-implementation-review` strictly at **`44/45` packaged files** (`+0` new files), keep `SKILL.md` body untouched apart from line 4 `version: 0.38.22`, and **DO NOT TOUCH** any of the 13 shared mirrored modules.
- Do NOT change `openspec-delivery` (`1.24.24`), `openspec-development` (`1.24.24`), `wiki-delivery-sync` (`1.16.7`), `release-train-supervisor` (`1.14.4`), `delivery-operations` (`1.23.8`), or `openspec-next` (`0.11.3`).
- **ZERO added `open(` / `openSync(` / `readFile(` / `writeFile(` / `.writeFile(` / `spawn(` / `exec` FS or process sinks** anywhere in `git diff origin/main -- skills/autonomous-ai-agents/` (do NOT reorder unrelated existing FS/process imports into added diff lines); cycle-free top-of-file ESM imports; uniform 2-space indentation; all 5 source scripts `< 32,200 B` and all destination modules `< 31,500 B`.
- **STRICTLY DISJOINT FROM WAVE 120-A:** Do NOT touch `scripts/**`, `tests/local-profile-installation.test.mjs`, `tests/worktree-lifecycle.test.mjs`, `skills/software-development/**`, `skills/delivery-operations/**`, or `openspec/specs/**`.

## Done Looks Like

- Targeted packaging, docs, and AIR unit test suites, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

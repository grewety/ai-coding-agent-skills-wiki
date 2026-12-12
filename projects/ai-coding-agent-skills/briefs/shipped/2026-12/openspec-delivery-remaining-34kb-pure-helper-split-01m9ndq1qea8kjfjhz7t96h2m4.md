---
title: Change Brief — Split Remaining 6 OpenSpec-Delivery >34 KB Scripts (+0 Files) Below 33.5 KB
type: brief
project: ai-coding-agent-skills
slug: openspec-delivery-remaining-34kb-pure-helper-split
change_id: openspec-delivery-remaining-34kb-pure-helper-split-01m9ndq1qea8kjfjhz7t96h2m4
github_issue: 848
lane: shipped
status: shipped
stage: merged-pending-archive
prs: "850, 851"
worktree_head: a95061f02bfa91a5648acd258165c17e2f7af740
next_action: Merged at a95061f0; creating batched archive PR
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/software-development/openspec-delivery, skills/software-development/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/openspec-delivery.test.mjs, tests/evidence-retention.test.mjs, tests/change-guard.test.mjs, tests/delivery-runtime.test.mjs, tests/delivery-status.test.mjs, tests/protected-finish.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: a95061f02bfa91a5648acd258165c17e2f7af740
receipt_sha256: none
summary: "Extracted pure helpers from all 6 remaining >34 KB openspec-delivery scripts below 33.2 KB (+0 files at 45/45, zero added FS sinks) and synced 1.24.23 (#848, PR #850, Archive #851)"
---

# Change Brief: Split Remaining 6 OpenSpec-Delivery `>34 KB` Scripts (`+0` Files) Below 33.5 KB

## Goal

Relieve the #1 and #5–#9 largest remaining scripts in the entire repository — all 6 remaining `openspec-delivery` scripts above `34 KB` (`evidence-retention.mjs` `35,936 B`, `pr-fix-lineage.mjs` `34,657 B`, `finish-readiness.mjs` `34,569 B`, `change-guard.mjs` `34,245 B`, `delivery-cli.mjs` `34,196 B`, `delivery-evaluation.mjs` `34,145 B`) — with **`+0` new packaged files** (staying strictly at `45/45` files!) and **ZERO added `fs`/process sinks in the PR diff** (ensuring clean first-pass Aikido & `check-candidate` SAST), while remaining 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 116-A (`test-shard-linux-env-and-sinks-runtime-fs-polish-01m9ndq1n895f8jyn1gbbjrahx`):

1. **Extract cohesive PURE (non-FS) helpers from the 6 `>34 KB` `openspec-delivery` scripts into existing `openspec-delivery`-exclusive smaller non-launcher helper modules (`+0` files):**
   - Move cohesive pure helpers (parsing, normalization, schema validation, summary/JSON formatting, lineage/policy evaluation — **ZERO `open`/`openSync`/`readFile`/`writeFile`/`.writeFile`/`mkdir`/`unlink`/`rm`/`spawn`/`exec` FS or process sinks moved or added!**) out of:
     - `skills/software-development/openspec-delivery/scripts/evidence-retention.mjs` (`35,936 B`)
     - `skills/software-development/openspec-delivery/scripts/pr-fix-lineage.mjs` (`34,657 B`)
     - `skills/software-development/openspec-delivery/scripts/finish-readiness.mjs` (`34,569 B`)
     - `skills/software-development/openspec-delivery/scripts/change-guard.mjs` (`34,245 B`)
     - `skills/software-development/openspec-delivery/scripts/delivery-cli.mjs` (`34,196 B`)
     - `skills/software-development/openspec-delivery/scripts/delivery-evaluation.mjs` (`34,145 B`)
     into existing `openspec-delivery`-exclusive smaller helper modules in `skills/software-development/openspec-delivery/scripts/` (e.g., `waived-receipt.mjs` `4,257 B`, `change-name.mjs` `4,629 B`, `local-harness.mjs` `9,366 B`, `finish-trigger-credits.mjs` `12,357 B`, `delivery-control.mjs` `19,976 B`, `change-workspace.mjs` `20,233 B`, `operator-status.mjs` `22,498 B`, `adr-guard.mjs` `22,880 B` — **NEVER touching any of the 13 shared byte-identical modules mirrored with `autonomous-implementation-review`, and NEVER coupling into `gate-capture.mjs` or any verifier-pinned launcher!**) so **all six source scripts drop comfortably below `33,500 B`** while **every destination module stays comfortably below `33,500 B`**.
   - Maintain **cycle-free top-of-file ESM imports**, **ZERO added FS/process sinks anywhere in `git diff origin/main -- skills/software-development/openspec-delivery/scripts/`**, and **100% export/re-export compatibility** for all callers and tests.
2. **Add direct unit tests (positive + negative/rejection paths + export identity):**
   - Add concise unit tests in `tests/evidence-retention.test.mjs`, `tests/change-guard.test.mjs`, `tests/openspec-delivery.test.mjs`, `tests/delivery-runtime.test.mjs`, `tests/delivery-status.test.mjs`, and/or `tests/protected-finish.test.mjs` covering the newly extracted pure helpers (positive + negative/rejection inputs) and verifying exact export/re-export identity (`assert.strictEqual`) from both destination and original modules.
3. **Synchronize versions, package inventories, and companion guides (`1.24.22 -> 1.24.23`):**
   - Bump ONLY `openspec-delivery` (`1.24.22 -> 1.24.23`) and `openspec-development` (`1.24.22 -> 1.24.23`) across:
     - `skills/software-development/openspec-delivery/SKILL.md` (line 4 ONLY — keep body untouched!)
     - `skills/software-development/AGENTS.md` (line 74)
     - `.claude-plugin/marketplace.json` (line 10)
     - `AGENTS.md` (line 93)
     - `README.md` (lines 923–924)
     - `CHANGELOG.md` (add concise bullet under `## Unreleased` referencing `openspec-delivery` `1.24.23` and `openspec-development` `1.24.23`; keep existing bullets intact!)
     - `docs/claude-installation.md` (lines 202–203)
     - `docs/openspec-installation.md` (line 62)
     - `docs/openspec-workflow.md` (lines 958–959)
     - `docs/worker-runtime.md` (lines 53–54)
     - `tests/claude-packaging.test.mjs` (line 230)
     - `tests/well-known-skills.test.mjs` (line 65; file list unchanged at 45 files since `+0` new files!)
     - `tests/release-notes.test.mjs` (lines 56–57: `1\.24\.23`)

## Scope

1. `skills/software-development/openspec-delivery/**` (`45/45` files unchanged, `+0` files)
2. Companion version pins (`skills/software-development/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `docs/claude-installation.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`)
3. Unit & packaging tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/openspec-delivery.test.mjs`, `tests/evidence-retention.test.mjs`, `tests/change-guard.test.mjs`, `tests/delivery-runtime.test.mjs`, `tests/delivery-status.test.mjs`, `tests/protected-finish.test.mjs`)
4. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/openspec-delivery-remaining-34kb-pure-helper-split-01m9ndq1qea8kjfjhz7t96h2m4/`

## Hard Invariants

- Keep `openspec-delivery` strictly at **`45/45` packaged files** (`+0` new files), keep `SKILL.md` body completely untouched apart from line 4 `version: 1.24.23`, and **DO NOT TOUCH** any of the 13 shared byte-identical modules mirrored with `autonomous-implementation-review` (`adapter-qualification.mjs`, `agent-configuration.mjs`, `agent-discovery.mjs`, `agent-role-adapters.mjs`, `agent-role-config.mjs`, `agent-setup.mjs`, `detect-agents.mjs`, `harness-result.mjs`, `low-touch-policy.mjs`, `planning-inventory.mjs`, `role-config.mjs`, `runtime-version.mjs`, `setup.mjs`).
- Do NOT change `autonomous-implementation-review` (`0.38.20`), `autonomous-orchestration` (`1.28.20`), `wiki-delivery-sync` (`1.16.6`), `delivery-operations` (`1.23.7`), `release-train-supervisor` (`1.14.3`), or `openspec-next` (`0.11.3`).
- **ZERO added `open(` / `openSync(` / `readFile(` / `writeFile(` / `.writeFile(` FS sinks** anywhere in `git diff origin/main -- skills/software-development/openspec-delivery/scripts/`; cycle-free top-of-file ESM imports; uniform 2-space indentation; all source and destination scripts `< 33,500 B`.
- **STRICTLY DISJOINT FROM WAVE 116-A:** Do NOT touch `scripts/test-shard.mjs`, `scripts/check-candidate-sinks.mjs`, `tests/test-shards.mjs`, `tests/test-shard.test.mjs`, `tests/check-candidate.test.mjs`, `skills/autonomous-ai-agents/**`, `skills/delivery-operations/**`, or `openspec/specs/**`.

## Done Looks Like

- Targeted delivery, packaging, docs, and skills test shard (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`, `tests/skills.test.mjs`, `tests/openspec-delivery.test.mjs`, `tests/evidence-retention.test.mjs`, `tests/change-guard.test.mjs`, `tests/delivery-runtime.test.mjs`, `tests/delivery-status.test.mjs`, `tests/protected-finish.test.mjs`, `tests/delivery-preflight.test.mjs`, `tests/low-touch-delivery.test.mjs`), `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

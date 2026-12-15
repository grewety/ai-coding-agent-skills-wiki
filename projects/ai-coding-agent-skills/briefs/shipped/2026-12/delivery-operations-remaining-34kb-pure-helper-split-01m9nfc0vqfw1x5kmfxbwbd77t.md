---
title: Change Brief — Split Remaining 4 Delivery-Operations >34 KB Scripts (+0 Files) Below 33.5 KB
type: brief
project: ai-coding-agent-skills
slug: delivery-operations-remaining-34kb-pure-helper-split
change_id: delivery-operations-remaining-34kb-pure-helper-split-01m9nfc0vqfw1x5kmfxbwbd77t
github_issue: 853
lane: shipped
status: shipped
stage: pr-checks
prs: "855, 856"
worktree_head: c7d9b4e50f2dbffdef490a03c96e9fd47d74028b
next_action: "Monitoring PR #855 CI and Aikido checks on c7d9b4e5"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync, skills/delivery-operations/release-train-supervisor, skills/delivery-operations/AGENTS.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-wave-train.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/wiki-bootstrap-installers.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 464350250028b8dc3979a58a446329ee3f069976
receipt_sha256: none
summary: "Split final 4 >34 KB delivery-operations scripts below 33.5 KB (+0 files, zero added FS/process sinks, repo-wide max 33,870 B; wiki-delivery-sync 1.16.7, release-train-supervisor 1.14.4, delivery-operations 1.23.8; PR #855, Archive PR #856)"
---

# Change Brief: Split Remaining 4 Delivery-Operations `>34 KB` Scripts (`+0` Files) Below 33.5 KB

## Goal

Eliminate the **last 4 scripts above `34 KB` in the entire repository** — bringing **every single script repo-wide below `34,000 B`** — with **`+0` new packaged files** (`wiki-delivery-sync` strictly `38/45`, `release-train-supervisor` strictly `23/45`) and **ZERO added `fs`/process sinks in the PR diff** (ensuring clean first-pass Aikido & `check-candidate` SAST), while remaining 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 117-A (`test-shard-di-linux-env-and-scoped-sinks-polish-01m9nfc0spxwwrs8hp3c1hgtt0`):

1. **Extract cohesive PURE (non-FS) helpers from the 2 `>34 KB` `wiki-delivery-sync` scripts into existing `wiki-delivery-sync`-exclusive smaller helper modules (`+0` files):**
   - Source scripts (both must drop comfortably below `33,500 B`):
     - `skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs` (`35,896 B`)
     - `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs` (`34,027 B`)
   - Safe `wiki-delivery-sync`-exclusive smaller destination modules (all must stay `< 33,500 B`; **NEVER touch shared byte-identical `record-io.mjs`!**):
     - `wiki-transition.mjs` (`3,618 B`), `wiki-runtime.mjs` (`12,661 B`), `wiki-wave-recap.mjs` (`15,840 B`), `scaffold-paths.mjs` (`18,066 B`), `wiki-issue-intake.mjs` (`19,733 B`), `wiki-heartbeat.mjs` (`19,751 B`), `wiki-portfolio.mjs` (`22,698 B`), `wiki-briefs.mjs` (`23,328 B`).
2. **Extract cohesive PURE (non-FS) helpers from the 2 `>34 KB` `release-train-supervisor` scripts into existing `release-train-supervisor`-exclusive smaller helper modules (`+0` files):**
   - Source scripts (both must drop comfortably below `33,500 B`):
     - `skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs` (`35,321 B`)
     - `skills/delivery-operations/release-train-supervisor/scripts/herdr-windows-run.mjs` (`34,865 B`)
   - Safe `release-train-supervisor`-exclusive smaller destination modules (all must stay `< 33,500 B`; **NEVER touch shared byte-identical `record-io.mjs`!**):
     - `companion-preflight.mjs` (`4,875 B`), `driver-retirement.mjs` (`5,796 B`), `driver-prompt.mjs` (`6,463 B`), `driver-closeout.mjs` (`10,196 B`), `decision-gate-bridge.mjs` (`17,590 B`), `orca-driver-adapter.mjs` (`19,141 B`), `pr-watch-snapshot.mjs` (`20,801 B`), `handover-write.mjs` (`22,628 B`).
   - Across both skills: **ZERO added `open`/`openSync`/`readFile`/`writeFile`/`.writeFile`/`mkdir`/`unlink`/`rm`/`spawn`/`exec` FS or process sinks anywhere in `git diff origin/main -- skills/delivery-operations/`** (do NOT reorder unrelated existing `node:fs`/`node:child_process` import lines into the diff), cycle-free top-of-file ESM imports, uniform 2-space indentation, and 100% export/re-export compatibility.
3. **Add direct unit tests (positive + negative/rejection paths + export identity):**
   - Add concise unit tests in `tests/delivery-operations.test.mjs`, `tests/delivery-operations-supervisor.test.mjs`, and/or `tests/delivery-operations-briefs.test.mjs` covering the newly extracted pure helpers (positive + negative/rejection inputs) and verifying exact export/re-export identity (`assert.strictEqual`) from both destination and original modules.
4. **Synchronize versions, package inventories, and companion guides (`wiki-delivery-sync 1.16.6 -> 1.16.7`, `release-train-supervisor 1.14.3 -> 1.14.4`, `delivery-operations 1.23.7 -> 1.23.8`):**
   - Pre-grepped exact version pins to update:
     - `skills/delivery-operations/wiki-delivery-sync/SKILL.md` (line 4 ONLY: `version: 1.16.7` — keep body untouched!)
     - `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs` (line 21: `const skillVersion = "1.16.7";`)
     - `skills/delivery-operations/release-train-supervisor/SKILL.md` (line 5 ONLY: `version: 1.14.4` — keep body untouched!)
     - `skills/delivery-operations/AGENTS.md` (line 22)
     - `packages/delivery-wiki-cli/package.json` (line 3: `"version": "1.16.7"`)
     - `.claude-plugin/marketplace.json` (line 33: `delivery-operations` `"version": "1.23.8"`)
     - `AGENTS.md` (line 95)
     - `README.md` (line 926)
     - `CHANGELOG.md` (add concise bullet under `## Unreleased` referencing `wiki-delivery-sync` `1.16.7`, `release-train-supervisor` `1.14.4`, and `delivery-operations` `1.23.8`; keep existing bullets intact!)
     - `docs/claude-installation.md` (lines 214–215)
     - `docs/delivery-operations.md` (lines 138–139)
     - `docs/openspec-workflow.md` (lines 960–961)
     - `tests/claude-packaging.test.mjs` (line 54)
     - `tests/delivery-operations-wave-train.mjs` (line 56)
     - `tests/delivery-operations.test.mjs` (line 1057)
     - `tests/documentation.test.mjs` (lines 348–349)
     - `tests/release-notes.test.mjs` (lines 13, 53–55, 61–62 — keep historical Unreleased assertions on lines 29 & 35 intact!)
     - `tests/well-known-skills.test.mjs` (lines 81, 111; file lists unchanged at 23 and 38 files since `+0` new files!)
     - `tests/wiki-bootstrap-installers.test.mjs` (line 101)

## Scope

1. `skills/delivery-operations/wiki-delivery-sync/**` (`38/45` files unchanged, `+0` files)
2. `skills/delivery-operations/release-train-supervisor/**` (`23/45` files unchanged, `+0` files)
3. `packages/delivery-wiki-cli/package.json`
4. Companion version pins (`skills/delivery-operations/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `docs/claude-installation.md`, `docs/delivery-operations.md`, `docs/openspec-workflow.md`)
5. Unit & packaging tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`, `tests/delivery-operations.test.mjs`, `tests/delivery-operations-wave-train.mjs`, `tests/delivery-operations-supervisor.test.mjs`, `tests/delivery-operations-briefs.test.mjs`, `tests/wiki-bootstrap-installers.test.mjs`)
6. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/delivery-operations-remaining-34kb-pure-helper-split-01m9nfc0vqfw1x5kmfxbwbd77t/`

## Hard Invariants

- Keep `wiki-delivery-sync` strictly at **`38/45` packaged files** and `release-train-supervisor` strictly at **`23/45` packaged files** (`+0` new files), keep both `SKILL.md` bodies untouched apart from their version line, and **DO NOT TOUCH** shared byte-identical `record-io.mjs` in either skill.
- Do NOT change `openspec-delivery` (`1.24.23`), `openspec-development` (`1.24.23`), `autonomous-implementation-review` (`0.38.20`), `autonomous-orchestration` (`1.28.20`), or `openspec-next` (`0.11.3`).
- **ZERO added `open(` / `openSync(` / `readFile(` / `writeFile(` / `.writeFile(` / `spawn(` / `exec` FS or process sinks** anywhere in `git diff origin/main -- skills/delivery-operations/`; cycle-free top-of-file ESM imports; uniform 2-space indentation; all 4 source scripts and all destination modules `< 33,500 B`.
- **STRICTLY DISJOINT FROM WAVE 117-A:** Do NOT touch `scripts/test-shard.mjs`, `scripts/check-candidate-sinks.mjs`, `tests/test-shards.mjs`, `tests/test-shard.test.mjs`, `tests/check-candidate.test.mjs`, `skills/software-development/**`, `skills/autonomous-ai-agents/**`, or `openspec/specs/**`.

## Done Looks Like

- Targeted delivery-operations, packaging, docs, skills, and installer test shard (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`, `tests/skills.test.mjs`, `tests/delivery-operations.test.mjs`, `tests/delivery-operations-supervisor.test.mjs`, `tests/delivery-operations-briefs.test.mjs`, `tests/wiki-bootstrap-installers.test.mjs`), `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

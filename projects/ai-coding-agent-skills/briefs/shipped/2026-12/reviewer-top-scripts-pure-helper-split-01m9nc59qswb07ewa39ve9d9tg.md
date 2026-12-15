---
title: Change Brief — Split Top 3 Reviewer Scripts (+0 Files) Below 34 KB
type: brief
project: ai-coding-agent-skills
slug: reviewer-top-scripts-pure-helper-split
change_id: reviewer-top-scripts-pure-helper-split-01m9nc59qswb07ewa39ve9d9tg
github_issue: 843
lane: shipped
status: shipped
stage: pr-checks
prs: "845, 846"
worktree_head: 607a9f04cee10bec0e932664fadc8c638ad1439c
next_action: "Waiting for PR #845 Verify skills and Aikido checks"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review, skills/autonomous-ai-agents/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/review-candidate.test.mjs, tests/review-direct-receipts.test.mjs, tests/review-direct-runtime.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: 14a2ee5d
receipt_sha256: none
summary: "Extracted pure helpers from top 3 autonomous-implementation-review scripts below 33.5 KB (+0 files at 44/45, zero added FS sinks) and synced 0.38.20 / autonomous-orchestration 1.28.20 (#843, PR #845, Archive #846)"
---

# Change Brief: Split Top 3 Reviewer Scripts (`+0` Files) Below 34 KB

## Goal

Relieve the #1 and #2 largest remaining scripts in the entire repository — the top 3 `autonomous-implementation-review` scripts (`review-inputs.mjs` `37,336 B`, `review-stream-audit.mjs` `37,268 B`, `review-direct-receipt.mjs` `34,082 B`) — with **`+0` new packaged files** (staying strictly at `44/45` files!) and **ZERO added `fs`/process sinks in the PR diff** (ensuring clean first-pass Aikido & `check-candidate` SAST), while remaining 100% file-disjoint and zero-`sharedCompanions` from parallel Wave 115-A (`test-shard-win-sh-path-and-sinks-nested-destructuring-01m9nc59nhcehqkt05dmdqptcb`):

1. **Extract cohesive PURE (non-FS) helpers from the top 3 `autonomous-implementation-review` scripts into existing `autonomous-implementation-review`-exclusive smaller helper modules (`+0` files):**
   - Move cohesive pure helpers (parsing, normalization, schema validation, stream/JSON formatting, pure receipt/audit summaries — **ZERO `open`/`openSync`/`readFile`/`writeFile`/`.writeFile`/`mkdir`/`unlink`/`rm`/`spawn`/`exec` FS or process sinks moved or added!**) out of:
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs` (`37,336 B`)
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-stream-audit.mjs` (`37,268 B`)
     - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-receipt.mjs` (`34,082 B`)
     into existing `autonomous-implementation-review`-exclusive smaller modules in `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/` (e.g., `implementer-state.mjs` `11,613 B`, `herdr_lifecycle_watch.mjs` `15,941 B`, `implementer-supervisor.mjs` `17,185 B`, `implementer-bindings.mjs` `19,340 B`, `worker-runtime-policy.mjs` `20,693 B`, `implementer-sandbox.mjs` `20,647 B`, `implementer-recovery.mjs` `22,515 B`) — **NEVER touching any of the 13 shared byte-identical modules mirrored with `openspec-delivery`!** — so **all three source scripts drop comfortably below `34,000 B`** while **every destination module stays comfortably below `34,000 B`**.
   - Maintain **cycle-free top-of-file ESM imports**, **ZERO added FS/process sinks anywhere in `git diff origin/main -- skills/autonomous-ai-agents/autonomous-implementation-review/scripts/`**, and **100% export/re-export compatibility** for all callers and tests.
2. **Add direct unit tests (positive + negative/rejection paths):**
   - Add concise unit tests in `tests/review-candidate.test.mjs`, `tests/review-direct-receipts.test.mjs`, and/or `tests/review-direct-runtime.test.mjs` covering the newly extracted pure helpers (positive + negative/rejection inputs) and verifying export/re-export identity from both destination and original modules.
3. **Synchronize versions, package inventories, and companion guides (`0.38.19 -> 0.38.20`, `autonomous-orchestration 1.28.19 -> 1.28.20`):**
   - Bump ONLY `autonomous-implementation-review` (`0.38.19 -> 0.38.20`) and `autonomous-orchestration` (`1.28.19 -> 1.28.20`) across `skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md` (line 4 ONLY — keep body untouched!), `skills/autonomous-ai-agents/AGENTS.md`, `.claude-plugin/marketplace.json`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, `docs/claude-installation.md`, `docs/claude-reviewer.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, and `tests/release-notes.test.mjs`.

## Scope

1. `skills/autonomous-ai-agents/autonomous-implementation-review/**` (`44/45` files unchanged, `+0` files)
2. Companion version pins (`skills/autonomous-ai-agents/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `docs/claude-installation.md`, `docs/claude-reviewer.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`)
3. Unit & packaging tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/review-candidate.test.mjs`, `tests/review-direct-receipts.test.mjs`, `tests/review-direct-runtime.test.mjs`)
4. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/reviewer-top-scripts-pure-helper-split-01m9nc59qswb07ewa39ve9d9tg/`

## Hard Invariants

- Keep `autonomous-implementation-review` strictly at **`44/45` packaged files** (`+0` new files), keep `SKILL.md` body completely untouched apart from line 4 `version: 0.38.20`, and **DO NOT TOUCH** any of the 13 shared byte-identical modules mirrored with `openspec-delivery` (`adapter-qualification.mjs`, `agent-configuration.mjs`, `agent-discovery.mjs`, `agent-role-adapters.mjs`, `agent-role-config.mjs`, `agent-setup.mjs`, `detect-agents.mjs`, `harness-result.mjs`, `low-touch-policy.mjs`, `planning-inventory.mjs`, `role-config.mjs`, `runtime-version.mjs`, `setup.mjs`).
- Do NOT change `openspec-delivery` (`1.24.22`), `openspec-development` (`1.24.22`), `wiki-delivery-sync` (`1.16.6`), `delivery-operations` (`1.23.7`), or `release-train-supervisor` (`1.14.3`).
- **ZERO added `open(` / `openSync(` / `readFile(` / `writeFile(` / `.writeFile(` FS sinks** anywhere in `git diff origin/main -- skills/autonomous-ai-agents/autonomous-implementation-review/scripts/`; cycle-free top-of-file ESM imports; uniform 2-space indentation; all source and destination scripts `< 34,000 B`.
- **STRICTLY DISJOINT FROM WAVE 115-A:** Do NOT touch `scripts/test-shard.mjs`, `scripts/check-candidate-sinks.mjs`, `tests/test-shard.test.mjs`, `tests/check-candidate.test.mjs`, `skills/software-development/**`, `skills/delivery-operations/**`, or `openspec/specs/**`.

## Done Looks Like

- Targeted reviewer, packaging, docs, and skills test shard, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

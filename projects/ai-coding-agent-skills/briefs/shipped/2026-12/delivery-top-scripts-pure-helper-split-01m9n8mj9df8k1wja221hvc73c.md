---
title: Change Brief — Split Top 3 OpenSpec Delivery Scripts (+0 Files) Below 34 KB
type: brief
project: ai-coding-agent-skills
slug: delivery-top-scripts-pure-helper-split
change_id: delivery-top-scripts-pure-helper-split-01m9n8mj9df8k1wja221hvc73c
github_issue: 833
lane: shipped
status: shipped
stage: merged
prs: "835, 836"
worktree_head: e7f43931af04d51044dc5d0b095c21d1315ae8e4
next_action: "PR #835 merged at e7f43931; creating batched Wave 113 Archive PR"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/software-development/openspec-delivery, skills/software-development/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/openspec-delivery.test.mjs, tests/change-guard.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: e7f43931
receipt_sha256: none
summary: "Extracted pure non-FS helpers from top 3 openspec-delivery scripts (39.1/37.3/37.2 KB -> 32.4/29.4/32.9 KB, +0 files at 45/45, 0 added FS sinks) and bumped openspec-delivery/openspec-development to 1.24.22 (#833, PR #835, Archive #836)"
---

# Change Brief: Split Top 3 OpenSpec Delivery Scripts (`+0` Files) Below 34 KB

## Goal

Relieve the tightest remaining script headroom in the entire repository — the top 3 `openspec-delivery` scripts sitting at `37.2–39.1 KB` — with **`+0` new packaged files** (staying strictly at `45/45` files!) and **zero added `fs`/process sinks in the PR diff** (avoiding Aikido PR SAST threads):

1. **Extract cohesive PURE (non-FS) helpers from the top 3 `openspec-delivery` scripts into existing `openspec-delivery`-exclusive smaller helper modules (`+0` files):**
   - Move cohesive pure helpers (validation, schema normalization, formatting, parsing — **ZERO `open`/`openSync`/`readFile`/`writeFile` FS sinks moved or added!**) out of:
     - `skills/software-development/openspec-delivery/scripts/external-verification.mjs` (`39,085 B`)
     - `skills/software-development/openspec-delivery/scripts/records-maintenance.mjs` (`37,334 B`)
     - `skills/software-development/openspec-delivery/scripts/evidence-cli.mjs` (`37,242 B`)
     into existing `openspec-delivery`-exclusive smaller modules in `skills/software-development/openspec-delivery/scripts/` (e.g., `waived-receipt.mjs` `4,257 B`, `change-name.mjs` `4,629 B`, `local-harness.mjs` `9,366 B`, `finish-trigger-credits.mjs` `12,357 B`, `adr-guard.mjs` `14,663 B`, `operator-status.mjs` `15,468 B`, `delivery-control.mjs` `19,976 B`, `change-workspace.mjs` `20,233 B`, `delivery-status.mjs` `21,410 B`) so **all three source scripts drop comfortably below `34,000 B`** while **every destination module stays comfortably below `34,000 B`**.
   - Maintain **cycle-free top-of-file ESM imports**, **zero added `open`/`openSync`/`readFile`/`writeFile` lines in `git diff origin/main`**, and **100% export/re-export compatibility** for all callers and tests.
2. **Add direct unit tests (positive + negative/rejection paths):**
   - Add concise unit tests in `tests/openspec-delivery.test.mjs` (and/or existing delivery test files) covering the newly extracted pure helpers (positive + negative/rejection inputs) and verifying export/re-export parity from both destination and original modules.
3. **Synchronize versions, package inventories, and companion guides (`1.24.21 -> 1.24.22`):**
   - Bump ONLY `openspec-delivery` (`1.24.21 -> 1.24.22`) and `openspec-development` (`1.24.21 -> 1.24.22`) across `skills/software-development/openspec-delivery/SKILL.md` (version line ONLY — do NOT bloat `SKILL.md`), `skills/software-development/AGENTS.md`, `.claude-plugin/marketplace.json`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, companion `docs/`, and packaging/release-notes tests (`tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`).

## Scope

1. `skills/software-development/openspec-delivery/**` (`45/45` files unchanged, `+0` files)
2. Companion version pins (`skills/software-development/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `docs/*.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`)
3. Unit tests (`tests/openspec-delivery.test.mjs`, `tests/change-guard.test.mjs`)
4. OpenSpec change artifacts (`skip_specs: true`, `x-issue: <n>`) under `openspec/changes/delivery-top-scripts-pure-helper-split-01m9n8mj9df8k1wja221hvc73c/`

## Hard Invariants

- Keep `openspec-delivery` strictly at **`45/45` packaged files** (`+0` new files), keep `SKILL.md` body untouched apart from the `version: 1.24.22` line, and **DO NOT TOUCH** any shared byte-identical module mirrored with `autonomous-implementation-review` (`agent-configuration.mjs`, `agent-discovery.mjs`, `agent-setup.mjs`, `adapter-qualification.mjs`, `planning-inventory.mjs`, `harness-result.mjs`, `agent-role-adapters.mjs`, `runtime-version.mjs`, `role-config.mjs`, `agent-role-config.mjs`, `low-touch-policy.mjs`, `setup.mjs`, `detect-agents.mjs`).
- **ZERO added `open`/`openSync`/`readFile`/`writeFile` FS sinks** anywhere in `git diff origin/main -- skills/software-development/openspec-delivery/scripts/`; cycle-free top-of-file ESM imports; uniform 2-space indentation; all scripts well below `46,000 B` warn / `50,000 B` cap.
- **STRICTLY DISJOINT FROM WAVE 113-A:** Do NOT touch `scripts/check-candidate.mjs`, `scripts/worktree-lifecycle.mjs`, `tests/check-candidate.test.mjs`, `tests/worktree-lifecycle.test.mjs`, `skills/autonomous-ai-agents/**`, or `openspec/specs/**`.

## Done Looks Like

- Targeted delivery/packaging/docs/skills test shard, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

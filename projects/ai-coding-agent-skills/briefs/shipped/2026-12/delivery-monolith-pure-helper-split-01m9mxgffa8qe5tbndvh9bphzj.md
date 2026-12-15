---
title: Change Brief — Extract Pure Evaluation and Planning Helpers from openspec-delivery Monoliths (A1 Phase 2B)
type: brief
project: ai-coding-agent-skills
slug: delivery-monolith-pure-helper-split
change_id: delivery-monolith-pure-helper-split-01m9mxgffa8qe5tbndvh9bphzj
github_issue: 812
lane: shipped
status: shipped
stage: merged
prs: "815, 816"
worktree_head: cf417217781b2c610680a5feb58aa33b8f8bcd96
next_action: "PR #815 merged (cf417217); awaiting W109-B PR #814 merge for batched Wave 109 archive"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/software-development/openspec-delivery, skills/software-development/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/claude-installation.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/protected-finish.test.mjs, tests/delivery-preflight.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: cf417217
receipt_sha256: none
summary: "Extracted pure delivery-evaluation.mjs (+1 file, 45/46) and consolidated operator-planning.mjs helpers in openspec-delivery 1.24.20 (protected-finish 33.8 KB, delivery-cli 34.2 KB, delivery-preflight <34 KB)"
---

# Change Brief: Extract Pure Evaluation & Planning Helpers from `openspec-delivery` Monoliths (`A1` Phase 2B)

## Goal

Split from superseded combined brief `script-monolith-pure-helper-splits-01m9mkp44h7h3msv6fga9nmrmf` (sequenced after `reviewer-monolith-pure-helper-split-01m9mxgfbkybd52c8jpzjjh8cg` to avoid `delegated-delivery.mjs` / version companion collisions) to create deep script headroom inside `openspec-delivery` (where 5 scripts sit at `39.91–39.98 KB`):

1. **Extract pure evaluation/decision helpers (+1 file: `44 -> 45/46`):**
   - Extract pure evaluation/decision logic out of `protected-finish.mjs` (`39,983 B`) and `delivery-cli.mjs` (`39,958 B`) into a pure helper module (`delivery-evaluation.mjs`) with zero `fs`/process sinks and cycle-free ESM imports.
2. **Consolidate pure proposal/card helpers into `operator-planning.mjs` (`21,869 B`, +0 files):**
   - Move pure proposal/card formatting helpers out of `delivery-preflight.mjs` (`39,979 B`) into `operator-planning.mjs` so all top `openspec-delivery` scripts gain comfortable headroom below `46,000 B` warn / `50,000 B` cap.
3. **Synchronize versions, package inventories, and companion guides:**
   - Bump `openspec-delivery` and `openspec-development` cleanly across `SKILL.md`, `.claude-plugin/marketplace.json`, `AGENTS.md`, `README.md`, `CHANGELOG.md`, companion guides (`docs/`), and packaging tests.

## Scope

1. `skills/software-development/openspec-delivery/**` (`44 -> 45/46` files)
2. Version/inventory companions (`.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `docs/*.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`)
3. OpenSpec change artifacts (`skip_specs: true`) under `openspec/changes/delivery-monolith-pure-helper-split-01m9mxgffa8qe5tbndvh9bphzj/`

## Hard Invariants

- Keep `openspec-delivery` `<= 46` files and all skill scripts with uniform 2-space indentation well below `46,000 B` warn / `50,000 B` cap; keep shared `low-touch-policy.mjs` byte-identical across packages.
- Keep all `fs`/process sinks inside existing files so `script_sast_sinks` stays warning-free; maintain cycle-free ESM imports.

## Done Looks Like

- Targeted delivery/packaging test shard, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

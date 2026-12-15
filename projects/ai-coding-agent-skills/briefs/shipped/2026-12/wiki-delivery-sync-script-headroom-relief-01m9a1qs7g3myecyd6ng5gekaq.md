---
title: Change Brief — Wiki Delivery Sync Script Headroom Relief
type: brief
project: ai-coding-agent-skills
slug: wiki-delivery-sync-script-headroom-relief
change_id: wiki-delivery-sync-script-headroom-relief-01m9a1qs7g3myecyd6ng5gekaq
github_issue: 315
lane: shipped
status: shipped
stage: pr-open
prs: "317, 318, 319"
worktree_head: 4c8afd4
next_action: "Monitoring PR #318 3-OS CI and Aikido checks"
track: loop-improvement
priority: 85
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-claims.mjs, packages/delivery-wiki-cli/package.json
scope_specs: delivery-wiki
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: bb9c796
receipt_sha256: none
summary: "Wave 20 shipped macOS/Windows shard balance & Windows Claude review runner (#317), zero remaining script_bytes headroom alerts in wiki-delivery-sync (#318), combined archive (#319), and cross-project wave-close + pitfalls pruning (5c93d28)"
---

# Change Brief: Wiki Delivery Sync Script Headroom Relief

## Goal

Eliminate ALL 3 remaining `script_bytes` headroom alerts across the entire repository by bringing every script in `skills/delivery-operations/wiki-delivery-sync/scripts/` strictly below `46,000` bytes (`< 84%` of the `55,000 B` cap):
1. `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs`: `52,860 / 55,000 B` (`96%`) -> `< 46,000 B`
2. `skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs`: `52,083 / 55,000 B` (`95%`) -> `< 46,000 B`
3. `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-claims.mjs`: `51,189 / 55,000 B` (`93%`) -> `< 46,000 B`

## Problem Statement

After Wave 19 cleared all 3 `openspec-delivery` script-byte headroom alerts, the ONLY remaining `script_bytes` alerts reported by `check:candidate` and `wave-plan --readiness-lint` are the 3 oversized scripts inside `skills/delivery-operations/wiki-delivery-sync/scripts/`. Unlike `openspec-delivery` (`49/50` files), `wiki-delivery-sync` currently has only `29/50` files (`21` files of headroom!), so cohesive internal helper modules can be extracted cleanly without approaching the 50-file package cap.

## Scope

1. **Behavior-preserving modular extraction (`skills/delivery-operations/wiki-delivery-sync/scripts/`):**
   - Extract cohesive internal helper module(s) from `scaffold.mjs`, `wiki.mjs`, and `wiki-claims.mjs` (keeping package file count `<= 35/50` and every script `< 46,000 B`) with zero behavioral, CLI flag, stdout/stderr JSON, exit-code, or security/path-containment regressions.
   - Verify `npm run build` and `packages/delivery-wiki-cli` packaging include any newly extracted script files cleanly (check `packages/delivery-wiki-cli/` and `tests/well-known-skills.test.mjs` / `tests/wiki-delivery-sync*.test.mjs` / `tests/delivery-wiki*.test.mjs`).
2. **Synchronized patch version bump (`wiki-delivery-sync`, `delivery-operations` bundle, `packages/delivery-wiki-cli/package.json`):**
   - Bump `wiki-delivery-sync/SKILL.md` patch version, `delivery-operations` plugin patch version in `.claude-plugin/marketplace.json`, and `packages/delivery-wiki-cli/package.json` version in lockstep, synchronizing all mechanical companions (`CHANGELOG.md`, `README.md`, `docs/*`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`, verified by `npm run check:candidate`).

## Hard Invariants

- All 3 scripts (`scaffold.mjs`, `wiki.mjs`, `wiki-claims.mjs`) AND any newly extracted helper scripts MUST be strictly `< 46,000 B` (`0` `script_bytes` headroom alerts across the entire repository in `check:candidate` and `wave-plan --readiness-lint`).
- Package file count of `skills/delivery-operations/wiki-delivery-sync` MUST remain `<= 35/50`.
- Zero behavioral, security, path-containment, CLI, or packaging regressions.
- Does not touch `scripts/*.mjs`, `tests/test-shard.test.mjs`, `tests/run-readonly-review.test.mjs`, or `tests/item55-finish-credits.test.mjs` (100% disjoint from sibling Wave 20 brief `ci-mac2-win1-balance-and-review-runner-ergonomics-01m9a1qs57t354zjc54tdbdm4z`).

## Non-Goals

- Changing CLI flags or adding new features to `wiki-delivery-sync`.
- Modifying `scripts/test-shard.mjs`, `scripts/run-readonly-review.mjs`, or `tests/item55-finish-credits.test.mjs`.

## Done Looks Like

- `npm run check:candidate -- --base origin/main --json` reports `"ok": true` with **ZERO** `script_bytes` warnings across the entire repository.
- All targeted `wiki-delivery-sync` / `delivery-wiki-cli` / packaging / documentation tests, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and 3-OS CI pass cleanly with `0` Aikido threads.

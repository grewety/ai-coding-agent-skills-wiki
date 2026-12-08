---
title: Change Brief — OpenSpec Delivery 99%-Capped Script Headroom Relief
type: brief
project: ai-coding-agent-skills
slug: openspec-delivery-script-headroom-relief
change_id: openspec-delivery-script-headroom-relief-01m99z1p8r49xkgg4ccpnsxryn
github_issue: 311
lane: shipped
status: shipped
stage: pr-open
prs: "312, 313, 314"
worktree_head: 67b26845c28520dba8ada88a277b136b69ed65b6
next_action: "Monitor PR #313 3-OS CI + Aikido settlement, merge onto main, and run Wave 19 combined archive"
track: loop-improvement
priority: 78
depends_on: none
scope_paths: skills/software-development/openspec-delivery/scripts/delivery-cli.mjs, skills/software-development/openspec-delivery/scripts/protected-finish.mjs, skills/software-development/openspec-delivery/scripts/finish-readiness.mjs, skills/software-development/openspec-delivery/SKILL.md
scope_specs: openspec-integration
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: c4990a4d0f8b8e6e8866517b5c509b805223a3b8
receipt_sha256: none
summary: "Wave 19 shipped Windows 4/4 shard rebalance + item55 flake fix + checkScriptSinks diagnostic (#312), openspec-delivery 99%-capped script headroom relief <46 KB / 1.24.4 (#313), combined archive (#314), plus wiki cross-project planning/rotation & scope_paths readiness lint (d8b53f9)"
---

# Change Brief: OpenSpec Delivery 99%-Capped Script Headroom Relief

## Goal

Eliminate the top 3 `99%` / `91%` script-byte headroom alerts inside `skills/software-development/openspec-delivery` **without** adding a 50th file (`49/50` package file cap):
1. `skills/software-development/openspec-delivery/scripts/delivery-cli.mjs`: `54,233 / 55,000 B` (`99%`) -> `< 48,000 B` (`< 87%`)
2. `skills/software-development/openspec-delivery/scripts/protected-finish.mjs`: `54,347 / 55,000 B` (`99%`) -> `< 48,000 B` (`< 87%`)
3. `skills/software-development/openspec-delivery/scripts/finish-readiness.mjs`: `50,128 / 55,000 B` (`91%`) -> `< 48,000 B` (`< 87%`)

## Problem Statement

After Wave 18 cleared all 4 `100%`-capped `spec_bytes` headroom alerts, the highest remaining headroom alerts in `check:candidate` and `wave-plan --readiness-lint` are the 3 oversized scripts in `skills/software-development/openspec-delivery` (`delivery-cli.mjs` has only `767` bytes left, `protected-finish.mjs` has only `653` bytes left, and the skill package itself is at `49/50` files). Any future bugfix in `openspec-delivery` risks hitting the hard `55,000`-byte cap or `50`-file cap.

## Scope

1. **Behavior-preserving internal deduplication & compaction (0 new files):**
   - Refactor duplicated helper code, verbose boilerplate, and shared validation patterns inside `delivery-cli.mjs`, `protected-finish.mjs`, and `finish-readiness.mjs` (or reuse existing helper modules already inside `skills/software-development/openspec-delivery/scripts/` without adding any new file) so all 3 scripts drop cleanly below `48,000` bytes while keeping code readable, clean, and passing all existing `openspec-delivery` unit tests with zero behavior or contract regressions.
2. **Synchronized patch version bump (`openspec-delivery` & `openspec-development` bundle):**
   - Bump `openspec-delivery` patch version in `SKILL.md` and `openspec-development` patch version in `.claude-plugin/marketplace.json`, synchronizing all mechanical companions (`CHANGELOG.md`, `README.md`, `docs/*`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`, verified by `npm run check:candidate`).

## Hard Invariants

- Package file count of `skills/software-development/openspec-delivery` MUST remain `<= 49` (zero new files added).
- Zero behavioral, security, custody, exit-code, or schema regressions across `delivery-cli.mjs`, `protected-finish.mjs`, and `finish-readiness.mjs`.
- All 3 scripts drop strictly below `48,000` bytes (`0` `script_bytes` headroom warnings for `openspec-delivery` in `check:candidate` and `wave-plan --readiness-lint`).
- Does not touch `scripts/*.mjs`, `tests/test-shard.test.mjs`, `tests/check-candidate.test.mjs`, or `tests/item55-finish-credits.test.mjs` (100% disjoint from sibling Wave 19 brief `ci-win4-balance-and-item55-flake-fix-01m99z1p6kfmzw2b0jbz2rg6zz`).

## Non-Goals

- Changing CLI flags, receipt schemas, or adding new features to `openspec-delivery`.
- Modifying `scripts/test-shard.mjs`, `scripts/check-candidate.mjs`, or `tests/item55-finish-credits.test.mjs`.

## Done Looks Like

- `delivery-cli.mjs`, `protected-finish.mjs`, and `finish-readiness.mjs` are all `< 48,000 B` with `skills/software-development/openspec-delivery` at `<= 49/50` files.
- Targeted `openspec-delivery` tests, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run check:candidate`, `npm run build`, and 3-OS CI all pass with `0` Aikido threads.

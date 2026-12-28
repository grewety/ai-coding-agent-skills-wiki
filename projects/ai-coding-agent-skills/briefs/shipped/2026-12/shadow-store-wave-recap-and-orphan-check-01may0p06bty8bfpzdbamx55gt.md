---
title: "Change Brief — Support shadow-store OpenSpec paths in wiki-wave-recap drift audit and wiki-check orphan detection"
type: brief
project: ai-coding-agent-skills
slug: shadow-store-wave-recap-and-orphan-check
change_id: shadow-store-wave-recap-and-orphan-check-01may0p06bty8bfpzdbamx55gt
github_issue: 1138
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-runtime.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-briefs-intake.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, tests/wiki-bootstrap-installers.test.mjs, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/claude-installation.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-workflow.md, openspec/specs/delivery-wiki/spec.md
scope_specs: delivery-wiki
lane: shipped
status: shipped
stage: shipped
track: loop-improvement
priority: 6
depends_on: none
prs: "1141, 1142"
next_action: none
worktree_head: c21ab4dfe36d95d9f034db030f8c1be2f2b16144
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: 5de50aa669863fa4268627d2e63e22bb9117834c
review_gates_required: none
receipt_sha256: none
summary: Added fail-closed shadow-store vault HEAD drift auditing in wiki-wave-recap, scoped projects/<project>/openspec/{specs,changes}/ orphan-page exemption in wiki-runtime, and reconciled Later-only issue-intake spec drift (PR 1141, 1142; wiki-delivery-sync and @grewety/delivery-wiki 1.39.16 in delivery-operations 1.49.24)
---

# Change Brief: Support shadow-store OpenSpec paths in `wiki-wave-recap` drift audit and `wiki-check` orphan detection

## Goal

Close two verified `wiki-delivery-sync` `1.39.14` gaps affecting vault-hosted `shadow-store` OpenSpec projects (consolidated from deduplicated downstream delivery-wiki feedback `wave-recap-shadow-store-drift-audit` and `wiki-check-shadow-openspec-orphan-page`), plus 1 confirmed Wave-37 `delivery-wiki` spec-drift contradiction:

1. **`wiki-wave-recap.mjs` shadow-store drift audit:** Detect `shadow-store` projects (matching `wiki-overlap.mjs`) so `productSnapshot()`, `driftRequest()`, and `retired()` read canonical specs and archived deltas from the clean vault Git tree under `projects/<project>/openspec/...` instead of failing with `Missing canonical spec openspec/specs/<cap>/spec.md` in zero-footprint product checkouts.
2. **`wiki-runtime.mjs` `isEntrypoint()` orphan-page exemption:** Exempt `projects/<project>/openspec/` Markdown artifacts (`specs/**` and `changes/**`, including archived `proposal.md`, `tasks.md`, `design.md`, and delta specs) from `[orphan-page]` warnings in `wiki-check.mjs --strict` while preserving Markdown hygiene and broken-link checks.
3. **Reconcile Wave-37 `delivery-wiki/approved-issue-intake-lane` spec-drift contradiction:** `openspec/specs/delivery-wiki/spec.md:208` states an authorized write may create a Ready brief in `Next`, whereas `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs:330`, `docs/delivery-operations.md:1066`, and `tests/wiki-issue-intake.mjs:317` always assign `later` for every new issue brief; align the `delivery-wiki` spec scenario with the actual `later`-only intake contract in the same delta spec.

## Scope

1. Update `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs` (and share shadow-store resolution helper with `wiki-overlap.mjs` if clean) to resolve shadow-store canonical specs, archived deltas, and vault `store_head` cleanly.
2. Update `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-runtime.mjs` (`isEntrypoint()`) to exempt `projects/<project>/openspec/` files from orphan-page failures.
3. Add regression tests for shadow-store `wave-recap` drift-request generation / `--findings` / capability retirement and `wiki-check --strict` archived shadow OpenSpec artifacts.
4. Bump `wiki-delivery-sync` skill version, `@grewety/delivery-wiki` CLI package version, marketplace plugin version, and all affected mechanical companions.

## Hard Invariants

- Preserve fail-closed cleanliness checks on the shadow-store vault Git tree and existing `in-repo` and `external-store` behavior.
- Keep broken-link and Markdown hygiene enforcement active on `projects/<project>/openspec/` files.
- Zero new `headroomAlerts` in `node scripts/check-candidate.mjs --base origin/main --json`.

## Done Looks Like

- Shadow-store projects pass both `wave-recap` drift audit (with non-`none` `scope_specs`) and `wiki-check.mjs --strict` after archiving OpenSpec changes, backed by unit/integration regression tests.

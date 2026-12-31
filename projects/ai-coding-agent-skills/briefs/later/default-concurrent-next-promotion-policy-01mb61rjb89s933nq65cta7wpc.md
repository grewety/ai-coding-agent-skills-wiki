---
title: Change Brief — Default concurrent next/ promotion & post-shipment revisit reuse with per-project PROJECT.md opt-out
type: brief
project: ai-coding-agent-skills
slug: default-concurrent-next-promotion-policy
change_id: default-concurrent-next-promotion-policy-01mb61rjb89s933nq65cta7wpc
github_issue: null
track: loop-improvement
priority: 45
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-brief-grooming.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/AGENTS.md, openspec/specs/delivery-wiki/spec.md, openspec/specs/delivery-wiki-planning/spec.md, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-wave-train.mjs, docs/delivery-operations.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki, delivery-wiki-planning
lane: later
status: brief
stage: brief
prs: []
next_action: Dual-model brief review before promotion to next/
worktree_head: null
updated: 2026-12-31
---

# Change Brief: Default Concurrent `next/` Promotion & Post-Shipment Revisit Reuse with Per-Project `PROJECT.md` Opt-Out

> Operator directive (2026-12-31): Make promoting reviewed briefs into `briefs/next/` while `briefs/now/` is unfinished—and triggering the existing revisit/promotion workflow after at least one brief ships—the validated, code-enforced default standard procedure (not prose), reusing existing `brief-audit` (`wiki-brief-grooming.mjs`), `wave-plan --readiness-lint`, `brief-review-record`, and `brief-move` unless overridden per project in `PROJECT.md`.

## Goal

Reuse existing `wiki-delivery-sync` revisit and promotion primitives instead of inventing duplicate mechanisms or prose runbooks:

1. **Per-project `PROJECT.md` configuration option (`next_promotion_policy`):**
   - Validate optional frontmatter `next_promotion_policy` in `projects/<name>/PROJECT.md` (`concurrent` | `after-wave`, defaulting to **`concurrent`** when omitted) inside `lib.mjs` / `wiki-check.mjs` (rejecting unknown values fail-closed).
2. **Reuse existing revisit -> review -> `next/` -> `now/` pipeline (`brief-audit`, `brief-review-record`, `wave-plan`, `brief-move`):**
   - **`concurrent` (default):**
     - `brief-move --lane next` permits promoting reviewed briefs from `later/` into `next/` even while `briefs/now/` still holds unfinished briefs (preserving all existing gates: `brief_review_gate`, dependencies, `intake`, lock custody).
     - After at least one brief ships (`brief-ship`), `brief-ship --json` and `wave-plan --json` directly reuse existing `wiki-brief-grooming.mjs` (`brief-audit` fields: `promotionCandidates`, `wavePlan`, `blockedNext`, `reviewSignals`) rather than introducing a second audit schema, surfacing eligible/unblocked `later/` items for the existing revisit/review/`brief-move --lane next` -> `brief-move --lane now` sequence immediately after the first shipment (even while sibling `now/` briefs remain in flight).
   - **`after-wave` (per-project override):**
     - `brief-move --lane next` rejects promotion whenever `briefs/now/` contains any active brief (structured error referencing `next_promotion_policy: after-wave`), and post-shipment `brief-ship` / `wave-plan` defer the `brief-audit` -> `next/` revisit signal until `briefs/now/` finishes as a whole.
3. **Structured on-demand readability (zero prose duplication):**
   - Expose resolved `nextPromotionPolicy` (`concurrent` | `after-wave`) and its source (`default` vs `PROJECT.md`) on existing structured JSON outputs (`brief-audit --json`, `wave-plan --json`, `brief-ship --json`, `env-probe --json`, `wiki-check`), keeping `AGENTS.md`/`SKILL.md`/runbooks free of new prose checklists.

## Scope

- Reuse & connect `skills/delivery-operations/wiki-delivery-sync/scripts/{lib,wiki-briefs,wiki-brief-grooming,wiki-wave,wiki-check,wiki-env-probe,scaffold}.mjs` with zero duplicate audit/promotion helpers, staying strictly within script line/byte limits and package file counts (`scripts/limits.json`).
- Update `openspec/specs/{delivery-wiki,delivery-wiki-planning}/spec.md`, synchronized mechanical companions (`docs/delivery-operations.md`, `packages/delivery-wiki-cli/package.json`, `.claude-plugin/marketplace.json`, `README.md`, `AGENTS.md`, `CHANGELOG.md`, `skills/delivery-operations/AGENTS.md`), and packaging/installer/doc/release-notes tests.
- Add deterministic offline tests in `tests/delivery-operations-briefs.test.mjs`, `tests/delivery-operations.test.mjs`, and `tests/delivery-operations-wave-train.mjs` covering: omitted default -> `concurrent`, mid-wave `brief-move --lane next`, `brief-ship` after 1-of-2 `now/` shipments surfacing reused `brief-audit` `promotionCandidates`/`reviewSignals` while sibling `now/` stays in flight, `after-wave` blocking until `now/` empties, invalid `next_promotion_policy` fail-closed rejection, and `overlap-check` isolation against in-flight `now/` briefs.

## Hard Invariants

- **Reuse existing revisit & promotion machinery; zero prose bloat:** Reuse `wiki-brief-grooming.mjs` (`brief-audit`), `wiki-wave.mjs` (`wave-plan`), `wiki-review-gates.mjs` (`brief-review-record`), and `wiki-briefs.mjs` (`brief-move`/`brief-ship`) directly—never build a parallel revisit schema or add prose checklists to `AGENTS.md`/runbooks.
- **Safety gates never relaxed:** Concurrent promotion into `next/` (and onward to `now/`) preserves `brief_review_gate`, `overlap-check`, dependencies, and `intake` custody identically.
- **Fail-closed config validation:** Invalid `next_promotion_policy` values in `PROJECT.md` fail `wiki-check --strict`, `brief-audit`, `brief-move`, `brief-ship`, and `wave-plan` immediately.

## Non-Goals

- Changing two-pool runner execution backfill (`rolling-slot-backfill-and-companion-batching-01mb3qj7yhwnamhm68ezw931md`), altering the existing `revisit` rubric/workflow, or adding prose rules.

## Done Looks Like

- `next_promotion_policy` defaults cleanly to `concurrent` when omitted in `PROJECT.md`, permits verified promotion to `next/` while `now/` is unfinished, triggers the existing `brief-audit` -> review -> `brief-move` revisit flow via `brief-ship`/`wave-plan` after `>= 1` shipment (even with active `now/` siblings), respects `after-wave` per-project overrides, and passes all unit/companion tests across 3 OSes.

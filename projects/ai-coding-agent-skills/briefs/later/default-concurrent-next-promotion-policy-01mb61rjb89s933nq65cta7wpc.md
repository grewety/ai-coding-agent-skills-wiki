---
title: Change Brief — Default concurrent next/ promotion with per-project PROJECT.md opt-out
type: brief
project: ai-coding-agent-skills
slug: default-concurrent-next-promotion-policy
change_id: default-concurrent-next-promotion-policy-01mb61rjb89s933nq65cta7wpc
github_issue: null
track: loop-improvement
priority: 45
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/AGENTS.md, openspec/specs/delivery-wiki/spec.md, openspec/specs/delivery-wiki-planning/spec.md, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-wave-train.mjs, docs/delivery-operations.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki, delivery-wiki-planning
lane: later
status: brief
stage: brief
prs: []
next_action: Dual-model brief review before promotion to next/
worktree_head: null
updated: 2026-12-31
---

# Change Brief: Default concurrent next/ promotion with per-project PROJECT.md opt-out

> Operator directive (2026-12-31): Make promoting approved briefs into `briefs/next/` while the active `briefs/now/` wave is unfinished the validated, code-enforced default standard procedure—readable via structured CLI/JSON queries rather than prose—until the operator sets a per-project configuration option in `PROJECT.md` to require wave-complete serialization.

## Goal

Encode concurrent `next/` promotion as a machine-validated, readable standard procedure in `wiki-delivery-sync` (not prose runbook bloat):

1. **Per-project `PROJECT.md` configuration option (`next_promotion_policy`):**
   - Validate an explicit frontmatter field `next_promotion_policy` in `projects/<name>/PROJECT.md` (`concurrent` | `after-wave`, defaulting to **`concurrent`** when omitted) inside `lib.mjs` / `wiki-check.mjs` (rejecting unknown values fail-closed).
2. **Code-enforced transition & planning semantics:**
   - **`concurrent` (default):** `wiki.mjs brief-move --lane next` permits promoting reviewed briefs into `next/` even when `briefs/now/` contains active/in-flight briefs, while still enforcing all brief gates (`brief_review_gate`, dependencies, `intake` admission, lock custody); `wave-plan --json` and `waveHandover` expose the resolved `nextPromotionPolicy: "concurrent"` field cleanly alongside ready `next/` candidates (keeping existing `overlap-check` exclusion against `briefs/now/` conflicts).
   - **`after-wave` (per-project operator override):** `wiki.mjs brief-move --lane next` fails closed whenever `briefs/now/` has any active brief (returning a clear machine-readable refusal naming `next_promotion_policy: after-wave`), and `wave-plan --json` exposes `nextPromotionPolicy: "after-wave"` and holds `next/` selection until `briefs/now/` drains.
3. **Structured on-demand readability (zero prose duplication):**
   - Expose the resolved `nextPromotionPolicy` and its source (`default` vs `PROJECT.md`) through structured JSON/report outputs (`wave-plan --json`, `env-probe --json`, `brief-audit --json` / `wiki-check`), keeping `AGENTS.md`/`SKILL.md`/runbooks free of duplicated prose checklists.

## Scope

- Update `skills/delivery-operations/wiki-delivery-sync/scripts/{lib,wiki-briefs,wiki-wave,wiki-check,wiki-env-probe,scaffold}.mjs`, keeping script line/byte counts and `wiki-delivery-sync` package file counts within `scripts/limits.json`.
- Update `openspec/specs/{delivery-wiki,delivery-wiki-planning}/spec.md`, synchronized mechanical companions (`docs/delivery-operations.md`, `packages/delivery-wiki-cli/package.json`, `.claude-plugin/marketplace.json`, `README.md`, `AGENTS.md`, `CHANGELOG.md`, `skills/delivery-operations/AGENTS.md`), and packaging/installer/doc/release-notes tests.
- Add deterministic offline tests in `tests/delivery-operations-briefs.test.mjs`, `tests/delivery-operations.test.mjs`, and `tests/delivery-operations-wave-train.mjs` covering: default omission -> `concurrent`, explicit `concurrent` + non-empty `now/` promotion & `wave-plan` visibility, `after-wave` refusal while `now/` is non-empty, `after-wave` permission once `now/` empties, invalid `next_promotion_policy` value rejection in `wiki-check --strict`, and clean `overlap-check` isolation against in-flight `now/` briefs.

## Hard Invariants

- **Validated code/schema single ownership:** Never implement this rule as prose instructions in `AGENTS.md` or runbooks; enforce strictly in `PROJECT.md` schema + `wiki-briefs.mjs` / `wiki-wave.mjs` / `wiki-check.mjs` + structured CLI JSON.
- **Safety gates never relaxed:** Default `concurrent` promotion into `next/` still strictly enforces `brief_review_gate`, `overlap-check`, dependencies, and `intake` custody before promotion or dispatch.
- **Fail-closed config validation:** Invalid `next_promotion_policy` values in `PROJECT.md` fail `wiki-check --strict`, `brief-move`, and `wave-plan` immediately.

## Non-Goals

- Changing two-pool local runner backfill (`rolling-slot-backfill-and-companion-batching-01mb3qj7yhwnamhm68ezw931md`) or adding new prose runbook rules.

## Done Looks Like

- `next_promotion_policy` defaults cleanly to `concurrent` when omitted in `PROJECT.md`, permits verified promotion to `next/` while `now/` is unfinished, refuses mid-wave `next/` promotion when set to `after-wave` in `PROJECT.md`, exposes readable state via JSON/CLI, and passes all unit/companion tests across 3 OSes.

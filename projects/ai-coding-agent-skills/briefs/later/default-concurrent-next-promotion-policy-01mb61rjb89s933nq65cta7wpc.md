---
title: Change Brief — Default concurrent next/ promotion & post-shipment revisit with per-project PROJECT.md opt-out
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

# Change Brief: Default Concurrent `next/` Promotion & Post-Shipment Revisit with Per-Project `PROJECT.md` Opt-Out

> Operator directive (2026-12-31): Make promoting approved briefs into `briefs/next/` while the active `briefs/now/` wave is unfinished—**and triggering a backlog revisit/promotion cycle as soon as at least one brief in the active wave is shipped**—the validated, code-enforced default standard procedure (readable via structured CLI/JSON queries rather than prose) until the operator opts out via a per-project configuration option in `PROJECT.md`.

## Goal

Encode concurrent `next/` promotion and post-first-shipment revisit/promotion as a machine-validated, readable standard procedure in `wiki-delivery-sync` (not prose runbook bloat):

1. **Per-project `PROJECT.md` configuration option (`next_promotion_policy`):**
   - Validate an explicit frontmatter field `next_promotion_policy` in `projects/<name>/PROJECT.md` (`concurrent` | `after-wave`, defaulting to **`concurrent`** when omitted) inside `lib.mjs` / `wiki-check.mjs` (rejecting unknown values fail-closed).
2. **Code-enforced transition, post-shipment revisit & planning semantics:**
   - **`concurrent` (default):**
     - `wiki.mjs brief-move --lane next` permits promoting reviewed briefs into `next/` even when `briefs/now/` still contains unfinished briefs (while strictly enforcing `brief_review_gate`, dependencies, `intake` admission, and lock custody).
     - **Post-shipment revisit & promotion trigger (`>= 1` brief shipped):** As soon as **at least one** brief in the project is shipped via `brief-ship` (whether `briefs/now/` is now empty or still has remaining in-flight briefs!), `brief-ship --json` and `wave-plan --json` / `waveHandover` compute and emit structured promotion-revisit metadata (`nextPromotionPolicy: "concurrent"`, `promotionRevisit: { trigger: "post-shipment", shippedCountSinceLastRevisit / shippedBriefId, unblockedLaterCount, candidateIds }`, `promotionRevisitRequired: true` when eligible/unblocked `later/` candidates exist) using `wiki-brief-grooming.mjs` so the Supervisor/CLI immediately knows to revisit `later/` and promote newly unblocked/eligible briefs to `next/` without waiting for the entire `now/` wave to finish.
     - `wave-plan --json` exposes `nextPromotionPolicy: "concurrent"` and surfaces ready `next/` candidates cleanly alongside active `now/` work (preserving existing `overlap-check` exclusion against `briefs/now/` conflicts).
   - **`after-wave` (per-project operator override):**
     - `wiki.mjs brief-move --lane next` fails closed whenever `briefs/now/` has any active brief (returning a structured refusal naming `next_promotion_policy: after-wave`), post-shipment `promotionRevisitRequired` stays `false` while `briefs/now/` remains non-empty, and `wave-plan --json` holds `next/` selection/promotion until `briefs/now/` finishes as a whole.
3. **Structured on-demand readability (zero prose duplication):**
   - Expose resolved `nextPromotionPolicy`, its source (`default` vs `PROJECT.md`), and `promotionRevisit` state uniformly across structured JSON/CLI outputs (`brief-ship --json`, `wave-plan --json`, `brief-audit --json`, `env-probe --json`, `wiki-check`), keeping `AGENTS.md`/`SKILL.md`/runbooks free of duplicated prose checklists.

## Scope

- Update `skills/delivery-operations/wiki-delivery-sync/scripts/{lib,wiki-briefs,wiki-brief-grooming,wiki-wave,wiki-check,wiki-env-probe,scaffold}.mjs`, keeping script line/byte counts and `wiki-delivery-sync` package file counts within `scripts/limits.json`.
- Update `openspec/specs/{delivery-wiki,delivery-wiki-planning}/spec.md`, synchronized mechanical companions (`docs/delivery-operations.md`, `packages/delivery-wiki-cli/package.json`, `.claude-plugin/marketplace.json`, `README.md`, `AGENTS.md`, `CHANGELOG.md`, `skills/delivery-operations/AGENTS.md`), and packaging/installer/doc/release-notes tests.
- Add deterministic offline tests in `tests/delivery-operations-briefs.test.mjs`, `tests/delivery-operations.test.mjs`, and `tests/delivery-operations-wave-train.mjs` covering: default omission -> `concurrent`, explicit `concurrent` + non-empty `now/` promotion & `wave-plan` visibility, **`brief-ship` after 1-of-2 `now/` shipments surfacing `promotionRevisitRequired: true` and newly unblocked `later/` candidates while the sibling `now/` brief remains in flight**, `after-wave` refusal & suppressed mid-wave revisit while `now/` is non-empty (plus activation once `now/` empties), invalid `next_promotion_policy` value rejection in `wiki-check --strict`, and clean `overlap-check` isolation against in-flight `now/` briefs.

## Hard Invariants

- **Validated code/schema single ownership:** Never implement this rule as prose instructions in `AGENTS.md` or runbooks; enforce strictly in `PROJECT.md` schema + `wiki-briefs.mjs` / `wiki-brief-grooming.mjs` / `wiki-wave.mjs` / `wiki-check.mjs` + structured CLI JSON.
- **Safety gates never relaxed:** Default `concurrent` promotion & post-first-shipment revisit strictly preserve `brief_review_gate`, `overlap-check`, dependencies, and `intake` custody before promotion or dispatch.
- **Fail-closed config validation:** Invalid `next_promotion_policy` values in `PROJECT.md` fail `wiki-check --strict`, `brief-move`, `brief-ship`, and `wave-plan` immediately.

## Non-Goals

- Changing two-pool local runner backfill (`rolling-slot-backfill-and-companion-batching-01mb3qj7yhwnamhm68ezw931md`) or adding new prose runbook rules.

## Done Looks Like

- `next_promotion_policy` defaults cleanly to `concurrent` when omitted in `PROJECT.md`, permits verified promotion to `next/` while `now/` is unfinished, emits machine-readable `promotionRevisit` signals via `brief-ship` / `wave-plan` as soon as at least one brief ships (surfacing unblocked/eligible `later/` candidates even while sibling `now/` work stays active), enforces `after-wave` opt-out cleanly per project, and passes all unit/companion tests across 3 OSes.

---
title: Change Brief — Default concurrent next/ promotion & post-shipment revisit reuse with per-project PROJECT.md opt-out
type: brief
project: ai-coding-agent-skills
slug: default-concurrent-next-promotion-policy
change_id: default-concurrent-next-promotion-policy-01mb61rjb89s933nq65cta7wpc
github_issue: "1287"
track: loop-improvement
priority: 45
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-brief-grooming.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-transition.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/AGENTS.md, openspec/specs/delivery-wiki/spec.md, openspec/specs/delivery-wiki-planning/spec.md, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-wave-train.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/wiki-oss-pr-lifecycle.mjs, docs/delivery-operations.md, docs/claude-installation.md, docs/environment-preparation.md, docs/openspec-workflow.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki, delivery-wiki-planning
lane: shipped
status: shipped
stage: pr-open
prs: "1290, 1291"
next_action: "Watch PR #1290 3-OS CI and Aikido checks, then merge"
worktree_head: e6ebcd19d27092363f09c6b6da6871eb11b4922f
updated: 2026-12-31
brief_review_status: approved
brief_review_by: codex-gpt-6.3-astra
brief_review_at: 2026-12-31
brief_review_sha256: 6b5089372f23fe5d70ae0bf52122d14e1d56e44b4f81a25a9062a037574700b0
brief_review_family: gpt
brief_review_2_status: approved
brief_review_2_by: agy-gemini-4-neon-high
brief_review_2_at: 2026-12-31
brief_review_2_sha256: 6b5089372f23fe5d70ae0bf52122d14e1d56e44b4f81a25a9062a037574700b0
brief_review_2_family: gemini
shipped_date: 2026-12-31
shipped_commit: 05cd53362c52d20a96e38ce2c6304e366d46c57c
review_gates_required: none
receipt_sha256: none
summary: "Default concurrent next/ promotion, post-shipment revisit reuse, and after-wave override (#1287, PRs #1290/#1291)"
---

# Change Brief: Default Concurrent `next/` Promotion & Post-Shipment Revisit Reuse with Per-Project `PROJECT.md` Opt-Out

> Operator directive (2026-12-31): Make promoting reviewed briefs into `briefs/next/` while `briefs/now/` is unfinished—and triggering the existing revisit/promotion workflow after at least one brief ships—the validated, code-enforced default standard procedure (not prose), reusing existing `brief-audit` (`wiki-brief-grooming.mjs`), `wave-plan --readiness-lint`, `brief-review-record`, and `brief-move` unless overridden per project in `PROJECT.md`.

## Goal

Reuse existing `wiki-delivery-sync` revisit and promotion primitives instead of inventing duplicate mechanisms or prose runbooks:

1. **Per-project `PROJECT.md` configuration option (`next_promotion_policy`):**
   - Validate optional frontmatter `next_promotion_policy` in `projects/<name>/PROJECT.md` (`concurrent` | `after-wave`, defaulting to **`concurrent`** when omitted) inside `lib.mjs` (shared parser/resolver) and `wiki-check.mjs` (rejecting unknown values fail-closed).
2. **Reuse existing revisit -> review -> `next/` -> `now/` pipeline (`brief-audit`, `brief-review-record`, `wave-plan`, `brief-move`):**
   - **`concurrent` (default):**
     - `brief-move --lane next` permits promoting reviewed briefs from `later/`/`parked/` into `next/` even while `briefs/now/` still holds unfinished briefs, distinguishing advisory `next/` admission (`brief_review_gate`, `intake`, custody, policy validation, optional `depends_on` / active-`now/` checks) from fail-closed executable `now/` dispatch (`wave-plan --readiness-lint`, `overlap-check`, unresolved `depends_on`, conflicting active `briefs/now/` scopes, and unavailable/malformed evidence).
     - Preserve existing `promotionCandidates` (`lane === "later" && dependsOn?.length && !unmet.length && !problems.length`) and existing `reviewSignals` (`index.review.dual`) behavior intact in `wiki-brief-grooming.mjs` (never breaking existing `tests/wiki-brief-grooming.mjs` or `tests/wiki-review-gates.mjs` assertions), while adding explicit structured fields `nextPromotionCandidates` (actionable unblocked `later/` candidates including `depends_on: none` and newly unblocked dependents whose review gate is satisfied) and `nextPromotionReviewQueue` (unblocked `later/` candidates awaiting required/dual review under `brief_review_gate: none | required | dual`), with tests separating actionable candidates from review-blocked candidates.
     - Define unambiguous post-shipment & repeated-planning semantics without guessing from historical `shipped/` timestamps: `brief-ship --json` validates `next_promotion_policy` pre-mutation, honors `--dry-run`, records the live shipment transition itself as the current-wave trigger (never inferring current-wave membership from arbitrary historical `shipped/` dates), surfaces the `nextPromotionCandidates`/`nextPromotionReviewQueue` revisit payload when `concurrent` (even while siblings remain in `now/`) or on final-sibling completion under `after-wave`, and never fails or misreports a completed shipment if post-shipment revisit auditing is unavailable; standalone `wave-plan --json` stays idempotent across repeated invocations (deriving candidate readiness deterministically from live `briefs/{now,next,later}/`, policy, and any explicitly passed wave evidence record), with regression tests for historical-only `shipped/`, repeated `wave-plan`, `--dry-run`, and final-sibling `after-wave`.
   - **`after-wave` (per-project override):**
     - `brief-move --lane next` reads `briefs/now/` with `{ includeInvalid: true }` and rejects promotion (`later`/`parked` -> `next`, while allowing safe rollback `now` -> `next` and keeping valid same-lane `next -> next` no-ops with existing validation/custody checks intact, failing closed on unreadable `now/` briefs) with a structured error referencing `next_promotion_policy: after-wave`, and post-shipment `brief-ship` / `wave-plan` defer the `later/` -> `next/` revisit signal until `briefs/now/` empties cleanly.
3. **Structured on-demand readability & `--json` parity (zero prose duplication):**
   - Expose resolved `nextPromotionPolicy` (`concurrent` | `after-wave`) and its provenance (`source`: `default` | `PROJECT.md`) across single-project and multi-project/portfolio `brief-audit --json`, `wave-plan --json`, `brief-ship --json` (`wiki-transition.mjs` / `wiki.mjs`), `env-probe --json` (including reading `projects/wiki/PROJECT.md` safely and reporting invalid policies per-project without crashing siblings), and add `--json` to `wiki-check.mjs` (preserving existing default text output and exit codes).

## Scope

- Implement cleanly without circular ESM imports (`lib.mjs` at `849` lines owns policy parsing/validation; `wiki-brief-grooming.mjs` at `540` lines owns audit/revisit surfacing; `wiki-transition.mjs` / `wiki.mjs` own transition JSON and post-shipment audit wiring; extract or keep `wiki-briefs.mjs <= 900` lines; **forbid growing `scaffold.mjs` (`45,991 B`) or `wiki-help.mjs` (`46,600 B`)**: reuse existing `wiki-check.mjs` `'project-schema'` rule ID instead of adding a new rule to `scaffold.mjs`**, and only apply a `0`-byte in-place version bump in `scaffold.mjs` and `wiki-delivery-sync/SKILL.md`), staying strictly within `scripts/limits.json` and `57/60` package files.
- Update `openspec/specs/{delivery-wiki,delivery-wiki-planning}/spec.md`, `wiki-delivery-sync/SKILL.md`, and synchronized mechanical companions (`docs/delivery-operations.md`, `docs/claude-installation.md`, `docs/environment-preparation.md`, `docs/openspec-workflow.md`, `packages/delivery-wiki-cli/package.json`, `.claude-plugin/marketplace.json`, `README.md`, `AGENTS.md`, `CHANGELOG.md`, `skills/delivery-operations/AGENTS.md`) plus packaging/installer/doc/version/release-notes tests (`tests/delivery-operations-env-probe.test.mjs`, `tests/delivery-operations-portfolio.test.mjs`, `tests/wiki-oss-pr-lifecycle.mjs`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/wiki-bootstrap-installers.test.mjs`, `tests/documentation.test.mjs`).
- Add deterministic offline tests in `tests/delivery-operations-briefs.test.mjs`, `tests/delivery-operations.test.mjs`, `tests/delivery-operations-wave-train.mjs`, and `tests/delivery-operations-env-probe.test.mjs` covering: omitted default -> `concurrent`, mid-wave `brief-move --lane next`, `brief-ship` after 1-of-2 `now/` shipments surfacing both `depends_on: none` and unblocked dependent `later/` candidates under `none`/`required`/`dual` review gates while sibling `now/` stays in flight (and never failing completed shipment if revisit is unavailable), `after-wave` fail-closed blocking on valid + unreadable `now/` briefs (and safe rollback), `wiki-check --json` & per-project `env-probe --json` isolation on invalid `next_promotion_policy`, and fail-closed `now/` dispatch checks (`unresolved` dependencies, `now/` overlap, unavailable evidence).

## Hard Invariants

- **Reuse existing revisit & promotion machinery; zero prose bloat:** Reuse `wiki-brief-grooming.mjs` (`brief-audit`), `wiki-wave.mjs` (`wave-plan`), `wiki-review-gates.mjs` (`brief-review-record`), and `wiki-briefs.mjs` (`brief-move`/`brief-ship`) directly—never build a parallel revisit schema or add prose checklists to `AGENTS.md`/runbooks.
- **Safety gates never relaxed:** Concurrent promotion into `next/` (and onward to `now/`) preserves `brief_review_gate`, `overlap-check`, dependencies, and `intake` custody identically.
- **Fail-closed config validation:** Invalid `next_promotion_policy` values in `PROJECT.md` fail `wiki-check --strict`, `brief-audit`, `brief-move`, `brief-ship`, and `wave-plan` immediately.

## Non-Goals

- Changing two-pool runner execution backfill (`rolling-slot-backfill-and-companion-batching-01mb3qj7yhwnamhm68ezw931md`), altering the existing `revisit` rubric/workflow, or adding prose rules.

## Done Looks Like

- `next_promotion_policy` defaults cleanly to `concurrent` when omitted in `PROJECT.md`, permits verified promotion to `next/` while `now/` is unfinished, triggers the existing `brief-audit` -> review -> `brief-move` revisit flow via `brief-ship`/`wave-plan` after `>= 1` shipment (even with active `now/` siblings), respects `after-wave` per-project overrides, and passes all unit/companion tests across 3 OSes.

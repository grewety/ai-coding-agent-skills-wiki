---
title: "Change Brief — Enable rolling slot backfill in Wave-Train runner"
type: brief
project: ai-coding-agent-skills
slug: rolling-slot-backfill-and-companion-batching
change_id: rolling-slot-backfill-and-companion-batching-01mb3qj7yhwnamhm68ezw931md
github_issue: null
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/wave-train-runner.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train-lifecycle.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-tick.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-integration.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-custody.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-derivation.mjs, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, skills/AGENTS.md, openspec/specs/release-train-pipeline/spec.md, openspec/specs/release-train-supervision/spec.md, tests/wave-train-runner-tick.test.mjs, tests/wave-train-runner-tick-guards.test.mjs, tests/wave-train-runner-tick-settlement.test.mjs, tests/wave-train-runner-tick-custody.test.mjs, tests/wave-train-runner-tick-closeout.test.mjs, tests/wave-train-runner-tick-recovery.test.mjs, tests/wave-train-runner-tick-helpers.mjs, tests/wave-train-runner-derivation.test.mjs, tests/delivery-operations-wave-train.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, docs/delivery-operations.md, docs/claude-installation.md, docs/environment-preparation.md, docs/openspec-workflow.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md
scope_specs: release-train-pipeline, release-train-supervision
lane: later
status: brief
stage: brief
priority: 18
depends_on: wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f, supervisor-stall-guard-and-herdr-alert-01mb5j2p8ttannb4my3q1dbvz2, default-concurrent-next-promotion-policy-01mb61rjb89s933nq65cta7wpc
prs: []
next_action: "Re-review R3 brief after grant/PR-reservation/companion alignment"
worktree_head: null
updated: 2026-12-31
---

# Change Brief — Enable rolling slot backfill in Wave-Train runner

> Narrowed per dual-model review: deferred companion/version batching moved to `structured-parallel-companions-and-recipes-01mb33xk44r0t215v3q85w41c9` (which requires explicit governance approval for `PROJECT.md` Rule 5). This brief focuses cleanly on rolling slot backfill inside the Wave-Train runner.

## Goal

Enable rolling slot backfill, two-pool concurrency, deterministic Refinery merge ordering, and post-ship unblocking handoff in the Wave-Train runner:

1. **Two-pool capacity (`active_drivers` vs. `in_ci_prs`), standby roster, and PR-slot custody:**
   - Support an optional `standby` member list and `max_open_prs` limit bound cleanly via `grant.json` (`wave-train-lifecycle.mjs` preserving legacy `grantDigest` / receipts bit-for-bit when omitted) and validated against `portfolio.json` (`max_open_prs >= max_drivers`, positive integer, fail-closed).
   - Separate local execution (`active_drivers <= max_drivers`) from portfolio/repo open PR custody (`in_ci_prs <= max_open_prs`). Count every open internal, `CLEAN` awaiting-Refinery, or external (`contributed-external` until settled/handed off) PR toward `in_ci_prs`; durably reserve a PR slot in `runner-slot.json` **before** calling `createPr` (reconciling interrupted/lost-ack calls by `(repo, branch, head)` lookup so the final PR slot cannot race), yield/hold unpublished ready Drivers before `createPr` when `in_ci_prs == max_open_prs` while still allowing integration and settlement, and release local `active_drivers` slots only after verified Driver exit and durable exact-PR custody.
   - Activate standby members durably in `waves/<wave_id>.json` only after full `overlap-check` across active worktrees, claims, live PR diffs, and unmerged spec deltas (holding on missing/stale/ambiguous evidence). Queue `in_ci_prs` repairs (`review-fix`, `update-branch`, re-gating) ahead of new standby activations on `active_drivers` without exceeding `max_drivers` or starving settlement.
   - Limit early per-member `archive` + `brief-ship` to tick routes holding verified per-member authority (never overriding an integrated policy requiring ordered publication or batched closure). Close waves cleanly with authorized deferral/hold disposition when all admitted members have settled while remaining standby members are blocked or ineligible, replaying standby activation and settlement idempotently across crashes without duplicating wave counts.
2. **Deterministic Refinery merge ordering:** Order concurrent `CLEAN` PRs using optional advisory `merge_order_hint` metadata from `wiki.mjs wave-plan --json` when present; otherwise sort deterministically by canonical blast-radius score (`count(unique(normalized declared scope_paths U normalized non-overlapping scope_specs))`, failing closed on missing scope metadata, breaking exact ties by canonical `change_id`). Always revalidate under the Refinery lock and never reorder an already-started merge attempt across retries or crash restarts.
3. **Post-ship unblocking handoff:** After each verified per-member `archive` + `brief-ship`, surface eligible revisit candidates using `#1287`'s shipped `brief-ship` / project-scoped `wave-plan --json` fields (`nextPromotionCandidates`, `nextPromotionReviewQueue`, plus optional `newly_unblocked` if present), respecting `after-wave` deferral and unavailable revisit evidence without invalidating verified shipments or bypassing `brief_review_gate`.

## Scope

- Update `wave-train-runner.mjs`, `wave-train-lifecycle.mjs`, `runner-integration.mjs`, `runner-custody.mjs`, `runner-derivation.mjs`, `runner-tick.mjs` (keeping extraction/helpers in `runner-integration.mjs`, `runner-custody.mjs`, `runner-derivation.mjs`, `wave-train-runner.mjs` so `runner-tick.mjs <= 900` lines and `release-train-supervisor <= 50` files with zero net-new files), `references/wave-train.md`, `SKILL.md` (with `PROJECT.md` Rule 5 synchronized version/companion updates across `AGENTS.md`, `skills/AGENTS.md`, `skills/delivery-operations/AGENTS.md`, `docs/delivery-operations.md`, `docs/claude-installation.md`, `docs/environment-preparation.md`, `docs/openspec-workflow.md`, `.claude-plugin/marketplace.json`, `README.md`, `CHANGELOG.md`, and packaging/docs tests), and `tests/wave-train-runner-{tick,tick-guards,tick-settlement,tick-custody,tick-closeout,tick-recovery}.test.mjs`, `tests/wave-train-runner-tick-helpers.mjs`, `tests/wave-train-runner-derivation.test.mjs`, `tests/delivery-operations-wave-train.mjs`.
- Update `openspec/specs/release-train-pipeline/spec.md` and `openspec/specs/release-train-supervision/spec.md`—amending/consolidating superseded prose rather than appending unchecked text, remeasuring against integrated `main` (`#1287` + `#1288`) before freeze so projected spec sizes stay `< 45,000 B`.

## Hard Invariants

- Never weaken P3 exact-SHA verification, sequential Refinery squash-merge custody, ordered-publication/batched-closure adopter contracts, pause/expiry accounting, recovery idempotence, or green integrated `main` verification before settlement.
- Never exceed `max_open_prs` on `createPr` (reservation before act + lost-ack lookup), exceed `max_drivers` on standby/repair dispatch, backfill conflicting briefs (`overlap-check`), enroll unauthorized non-grant members, or bypass `brief_review_gate`.
- Preserve `runner-tick.mjs <= 900` lines, `release-train-supervisor <= 50` files, legacy `grantDigest` compatibility, and projected specs `< 45,000 B`.

## Non-Goals

- Changing `PROJECT.md` Rule 5 synchronized companion/version publication rules (owned by `structured-parallel-companions-and-recipes-01mb33xk44r0t215v3q85w41c9`) or bypassing PR checks / independent reviews.

## Done Looks Like

- Two-pool execution saturates `max_drivers` and `max_open_prs` cleanly across Linux/macOS/Windows, proving last-PR-slot reservation, lost `createPr`-ack recovery, full-pool repair priority without deadlock/starvation, external-PR accounting, blocked-standby closeout, legacy `grantDigest` backward compatibility, and crash-recovery idempotence.
- Concurrent `CLEAN` PRs merge deterministically (hinted + unhinted differing declared/touched scope tie-breaking, lock revalidation, and restart stability), and per-member shipment preserves adopter batching contracts while surfacing gated post-ship revisit signals.

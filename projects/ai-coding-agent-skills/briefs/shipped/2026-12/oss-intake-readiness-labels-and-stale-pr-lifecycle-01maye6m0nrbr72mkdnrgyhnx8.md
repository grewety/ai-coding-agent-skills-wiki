---
title: Change Brief — Public-OSS intake readiness labels, re-review cap, and stale-PR lifecycle helper
type: brief
project: ai-coding-agent-skills
slug: oss-intake-readiness-labels-and-stale-pr-lifecycle
change_id: oss-intake-readiness-labels-and-stale-pr-lifecycle-01maye6m0nrbr72mkdnrgyhnx8
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/1168
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-contribution-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-oss-pr-lifecycle.mjs, skills/delivery-operations/wiki-delivery-sync/references/oss-pr-lifecycle.md, tests/wiki-oss-pr-lifecycle.mjs
scope_specs: none
lane: shipped
status: shipped
stage: shipped
track: loop-improvement
priority: 60
depends_on: offline-local-skill-doctor-transcript-grader-01maye6m0n2jgck9nqt98j4mer
prs: "1171, 1172"
next_action: none
worktree_head: 556a06d8a24caf008890e35d49b8e5fb00228d09
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: 4aeb860a
review_gates_required: none
receipt_sha256: none
summary: Added authenticated readiness-label intake states, bounded 3-review cap, and pure stateless 7/10/14-day stale-PR lifecycle helper + standalone CLI (wiki-delivery-sync 1.41.0, @grewety/delivery-wiki 1.41.0, delivery-operations 1.51.0) (PR 1171, 1172)
---

# Change Brief: Public-OSS intake readiness labels, re-review cap, and stale-PR lifecycle helper

## Goal

Extend `wiki-delivery-sync` public-OSS contribution intake with operational PR/issue lifecycle patterns from [[warp-evaluation]] (`CONTRIBUTING.md` + `stale_requested_changes_prs.yml`), aligned with [[external-contribution-intake]] (Design Direction B2):
1. **Explicit readiness-label admission states:** Support `ready-to-spec`, `ready-to-implement`, `needs-mocks`, and `reserved-internal` label semantics alongside existing trusted-approver numeric pins and SHA-bound digests.
2. **Bounded automated re-review cap:** Enforce a configurable cap (default `3`) on automated `/agent-review` re-review triggers per external PR before escalating cleanly to human maintainers.
3. **Stateless author-driven stale requested-changes PR lifecycle helper:** Provide a dry-run/reminder-only/full helper that tracks inactivity strictly from external PR author pushes/comments using stateless bot marker comments (7-day reminder, 10-day final warning, 14-day close only after final warning)—requiring zero external database.

## Problem Context (Sanitized)

- As public repositories adopt our B2 external contribution gate, maintainers need clear pre-PR readiness states (distinguishing open design shaping from settled implementation and internal reservations) and predictable queue hygiene so abandoned `CHANGES_REQUESTED` external PRs or runaway automated re-review loops do not clog maintenance queues.

## Scope

1. **Readiness-label & re-review cap support (`skills/delivery-operations/wiki-delivery-sync/scripts/wiki-contribution-intake.mjs`):**
   - Extend intake classification to recognize configurable readiness labels (`ready-to-spec`, `ready-to-implement`, `needs-mocks`, `reserved-internal`) verified via trusted-approver label events:
     - `reserved-internal` / `needs-mocks` -> fail closed / hold with deterministic reason code,
     - `ready-to-spec` -> eligible for spec/brief shaping only,
     - `ready-to-implement` -> eligible for normal admission subject to existing `source_issue_sha256` and trusted-approver invariants.
   - Track automated re-review trigger count per external PR and fail closed to maintainer escalation once the cap (default `3`) is reached.
2. **Stateless stale requested-changes PR evaluator (`wiki-contribution-intake.mjs` + `references/oss-pr-lifecycle.md`):**
   - Implement a deterministic, pure-logic evaluator supporting `dry-run`, `reminder-only`, and `full` modes:
     - Applies strictly to external-contributor PRs with an active `CHANGES_REQUESTED` review.
     - Computes inactivity strictly from the PR author's latest commit push or author comment (maintainer/bot/third-party comments never reset the clock).
     - Reads/writes stateless marker tags (`<!-- delivery-wiki:stale-pr:day-7 -->`, `day-10`) and permits day-14 close **only** after a verified day-10 final warning marker exists.
   - Document the reusable GitHub Actions workflow template and readiness-label policy in `skills/delivery-operations/wiki-delivery-sync/references/oss-pr-lifecycle.md`.
3. **Offline deterministic tests & packaging sync:**
   - Add unit tests in `tests/wiki-oss-pr-lifecycle.test.mjs` covering all four readiness labels, trusted-approver verification, 3-review cap enforcement, author-vs-bot inactivity clock calculations, day-7/day-10/day-14 marker transitions, and `dry-run`/`reminder-only`/`full` mode guards.
   - Synchronize `wiki-delivery-sync`, `@grewety/delivery-wiki`, and bundle version metadata.

## Hard Invariants

- Keep all external issue/PR bodies, comments, and labels strictly behind the B2 untrusted-data boundary and numeric trusted-approver identity pins.
- Never close a stale PR without an explicit `full` mode grant and a previously recorded day-10 final-warning marker.
- Keep `wiki-delivery-sync` scripts zero-dependency Node ESM.

## Non-Goals

- Running untrusted fork code or modifying `openspec-delivery` / `autonomous-implementation-review`.
- Requiring any external database or persistent server for stale-PR tracking.

## Done Looks Like

- `wiki-contribution-intake.mjs` supports readiness-label admission semantics, enforces the 3-review cap on external PRs, and evaluates stateless 7/10/14-day stale requested-changes transitions deterministically across `dry-run`/`reminder-only`/`full` modes.
- All unit, installer, packaging, and `check-candidate.mjs` checks pass cleanly.

---
title: Change Brief — Document hc kill and cancelling superseded E2E during fix turns
type: brief
project: ai-coding-agent-skills
slug: herdr-core-kill-doc-and-superseded-e2e-cancel
change_id: herdr-core-kill-doc-and-superseded-e2e-cancel-01maw1e46be1ywq7pz6j6btkmf
github_issue: "1098"
scope_paths: skills/delivery-operations/release-train-supervisor/references/herdr.md, skills/delivery-operations/release-train-supervisor/references/dispatch.md, skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md, skills/delivery-operations/release-train-supervisor/SKILL.md, CHANGELOG.md, .claude-plugin/marketplace.json
scope_specs: none
lane: shipped
status: shipped
stage: planning
prs: "1099, 1100"
next_action: "Phase 1 planning & charter-v1 (#1098)"
worktree_head: 7a245a39312325dec00fa1e3135953d9e115bf9a
updated: 2026-12-27
track: loop-improvement
priority: 8
depends_on: none
shipped_date: 2026-12-27
shipped_commit: 3c7d07b885a86d4ebadf66c67def89c331c7c1a9
review_gates_required: none
receipt_sha256: none
summary: "Documented hc kill/rm Core retirement and superseded host E2E cancellation on REQUEST_CHANGES (release-train-supervisor 1.31.9, bundle 1.49.14)"
---

# Change Brief: Document hc kill and cancelling superseded E2E during fix turns

## Goal

Prevent two small operational wastes observed during a multi-wave Herdr Core Supervisor run:
1. Document clearly in `release-train-supervisor` Herdr Core references that terminating a finished Driver uses `hc kill <addr>` (there is no `hc stop <addr>` subcommand).
2. Add explicit guidance to cancel an in-flight host E2E run once an independent review returns `REQUEST_CHANGES` for the same candidate, instead of waiting minutes for results that the fix turn will immediately invalidate.

## Friction Context (Sanitized)

- **Friction key 1:** `herdr-core-hc-stop-unrecognized`
  - Running `hc stop <addr>` after shipping a wave failed with: `error: unrecognized subcommand 'stop'`.
  - Correct command: `hc kill <addr>`.
- **Friction key 2:** `superseded-e2e-waited-after-review-reject`
  - During a wave where host Playwright E2E (~3.4 min) and primary read-only review (~1.1 min) ran in parallel, the review returned `REQUEST_CHANGES` with a blocking defect 2 minutes before E2E finished.
  - Because the fix turn immediately modified the candidate, the E2E run was superseded and had to be re-run anyway (~3.4 min wasted wall time).

## Scope

1. Update `release-train-supervisor/references/herdr.md` (and any other Herdr Core snippet mentioning Driver teardown) to specify `hc kill <addr>` for retiring finished Driver terminals and note that `hc stop` does not exist.
2. Update `release-train-supervisor/references/dispatch.md` (or `cli-efficiency.md`) with a concise rule: when parallel review returns `REQUEST_CHANGES` while a host E2E background task is still running on the rejected candidate, kill the superseded E2E task before dispatching or awaiting the fix turn, and re-run E2E only on the updated candidate.
3. Verify no tests/references in the skill package still cite `hc stop`.

## Hard Invariants

- Do not kill Driver terminals or unrelated background tasks automatically before confirming the candidate/review identity.
- Keep documentation concise and under existing skill reference size caps.

## Non-Goals

- Changing Herdr Core CLI behavior itself.
- Skipping host E2E verification on approved candidates.

## Done Looks Like

- `release-train-supervisor` references accurately document `hc kill <addr>` with zero stray `hc stop` references.
- Parallel review + E2E guidance explicitly instructs Supervisors to cancel superseded E2E runs upon `REQUEST_CHANGES` so wall time is not wasted on invalidated candidates.

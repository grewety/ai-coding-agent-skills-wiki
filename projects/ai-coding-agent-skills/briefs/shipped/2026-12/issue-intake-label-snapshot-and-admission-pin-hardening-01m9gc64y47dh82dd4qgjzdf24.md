---
title: Change Brief — Harden Issue-Intake Label Snapshot Consistency and Unpinned Admission Checks
type: brief
project: ai-coding-agent-skills
slug: issue-intake-label-snapshot-and-admission-pin-hardening
change_id: issue-intake-label-snapshot-and-admission-pin-hardening-01m9gc64y47dh82dd4qgjzdf24
github_issue: 523
prs: "525, 526"
lane: shipped
status: shipped
stage: pr-checks
next_action: "Monitoring PR #525 hosted CI checks (11-job 2-shard macOS matrix)"
worktree_head: 7c3a5dd0371c459c7c40569bfec0a62fb46bddd7
track: loop-improvement
priority: 70
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs, tests/wiki-issue-intake.mjs
scope_specs: none
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 4e195678656a72610c03e3088708a1231aaf309b
receipt_sha256: none
summary: "Hardened wiki-issue-intake GraphQL label snapshot comparison and unpinned github-issue admission checks; bumped wiki-delivery-sync 1.16.3 and delivery-operations 1.23.3 (PR #525, archived PR #526)."
---

# Change Brief: Harden Issue-Intake Label Snapshot Consistency and Unpinned Admission Checks

## Goal

Close the two remaining low-severity review notes from Wave 62 PR #516's Claude Opus 5.5 R1 review:

1. **Include label names in `onlineIssues()` GraphQL `before`/`after` revision comparison:**
   - Currently `onlineIssues()` drops `updatedAt` to tolerate comment-only activity, which means a `wave:hold` or `wave:approved` label added between the REST issue read and the timeline read is not detected as a snapshot drift.
   - Fetch the issue's sorted label names (`labels(first: 100) { nodes { name } }`) in the GraphQL revision query and compare sorted label sets alongside `(title, body, lastEditedAt, state)` so comment-only updates still pass while mid-read label mutations fail closed.
2. **Reject unpinned intake-originated briefs (`slug: github-issue-<n>`) in `checkIssueIntakeAdmission()`:**
   - Currently `wiki-check.mjs` flags an intake-originated brief missing `source_issue_sha256`, while `checkIssueIntakeAdmission()` returns `null` when `source_issue_sha256` is absent.
   - Make `checkIssueIntakeAdmission()` fail closed (`issue-approval-missing-pin`) when a brief's `slug` matches `/^github-issue-[1-9]\d*$/` and `source_issue_sha256` is missing, while keeping manually authored briefs unchanged.

## Scope

1. Harden `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs` and add regression tests in `tests/wiki-issue-intake.mjs`.
2. Bump `wiki-delivery-sync` / `delivery-operations` companions cleanly and author OpenSpec artifacts (`scope_specs: none`).

## Hard Invariants

- Preserve tolerance for comment-only `updatedAt` updates during `issue-intake`.
- Keep all `wiki-delivery-sync` scripts within their `AGENTS.md` byte caps (`wiki.mjs <= 37,500 B`, all other scripts `<= 38,500 B`).
- Do NOT break manually authored briefs without `source_issue_sha256`.

## Done Looks Like

- Unit tests in `tests/wiki-issue-intake.mjs` prove mid-read `wave:hold` label addition fails closed while mid-read comment activity still succeeds, and `checkIssueIntakeAdmission()` rejects unpinned `github-issue-<n>` briefs.
- All affected test suites, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly.

---
title: "Change Brief — Replace remaining gh api --paginate --slurp calls in wiki-delivery-sync lib and issue-intake"
type: brief
project: ai-coding-agent-skills
slug: fix-wiki-slurp-remaining-sites
change_id: fix-wiki-slurp-remaining-sites-01mb0rh04xeqn1npafe48hzv14
github_issue: "1211"
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs
scope_specs: none
lane: shipped
status: shipped
stage: pr-open
priority: 10
depends_on: none
prs: "1212"
next_action: "Watch PR #1212 CI and settle checks"
worktree_head: 449c970f5d6440110466a316d41568e3b44b41a0
updated: 2026-12-29
shipped_date: 2026-12-29
shipped_commit: d637b0ed
review_gates_required: none
receipt_sha256: none
summary: "Replace remaining gh api --paginate --slurp calls in lib.mjs and wiki-issue-intake.mjs with shared decodePages (PR #1212, #1211)"
---

# Change Brief: Replace remaining gh api --paginate --slurp calls in wiki-delivery-sync lib and issue-intake

## Goal

Eliminate the remaining three `gh api --paginate --slurp` calls in `skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs:490` and `wiki-issue-intake.mjs:193,603` (outside `#1200` scope) so paginated GitHub reads across all `wiki-delivery-sync` commands work cleanly on `gh 2.45.0+` without introducing extra package files (`wiki-delivery-sync` is currently at `55/60` files).

## Scope

- `skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs` (`line 490` and shared export of `decodePages` if consolidated)
- `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs` (`lines 193, 603`)
- `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs` (reuse shared `decodePages` to avoid duplicate logic and respect the `900`-line limit)
- Plus affected unit tests (`tests/delivery-operations*.test.mjs`) and mechanical companions for `wiki-delivery-sync` / `@grewety/delivery-wiki` / `delivery-operations` (collect exact companion inventory during Phase 1).

## Hard Invariants

- Preserve fail-closed handling on empty stdout, malformed/truncated/trailing JSON, non-zero `gh` exit, and spawn failures.
- Keep `wiki-overlap.mjs` `<= 900` lines and `wiki-delivery-sync` `<= 60` files.
- Keep zero machine-local paths and verify cross-platform CI (`ubuntu`, `macos`, `windows`).

## Non-Goals

- Do not alter `openspec/specs/` (`skip_specs: true`).

## Done Looks Like

- `rg -- "--slurp" skills/delivery-operations/wiki-delivery-sync` returns zero live CLI calls.
- All regression tests, `check:candidate`, `npm run build`, and CI pass.

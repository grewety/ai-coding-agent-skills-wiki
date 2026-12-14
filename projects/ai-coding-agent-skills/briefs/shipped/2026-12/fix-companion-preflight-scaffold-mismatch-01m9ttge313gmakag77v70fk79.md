---
title: Change Brief — Reconcile scaffold.mjs companion declaration in delivery-preflight
type: brief
project: ai-coding-agent-skills
slug: fix-companion-preflight-scaffold-mismatch
change_id: fix-companion-preflight-scaffold-mismatch-01m9ttge313gmakag77v70fk79
github_issue: 972
prs: "973, 974"
lane: shipped
status: shipped
stage: archiving
worktree_head: 35dc9d097e5c9b08a0b48fe6af4316a5a6af0335
next_action: "Watch archive PR #974 CI and Aikido checks (#972)"
gate: full-delivery
track: loop-improvement
priority: 10
depends_on: none
updated: 2026-12-14
scope_paths: skills/software-development/openspec-delivery/scripts/delivery-preflight.mjs, AGENTS.md, tests/openspec-delivery.test.mjs
scope_specs: openspec-planning-and-freeze
shipped_date: 2026-12-14
shipped_commit: 689888a562cc6de0486725149e9d01dd40827ee5
receipt_sha256: none
summary: "Permitted same-package non-SKILL.md companions in delivery-preflight.mjs discovery, added regression coverage, and synchronized openspec-delivery/openspec-development 1.29.1 (#972, PR #973, Archive PR #974)"
---

# Change Brief: Reconcile scaffold.mjs companion declaration in delivery-preflight

Wave `wave-2026-12-14-w144` observed `Invalid companion package declaration` during `delivery-cli.mjs proposal` assessment on `0d005ce4`: root `AGENTS.md` line 10 declares `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs` inside `openspec-mechanical-companions`, while `skills/software-development/openspec-delivery/scripts/delivery-preflight.mjs` lines 144-146 reject every companion path starting with `skills/`.

Evidence: `waves/wave-2026-12-14-w144-verification.json` (SHA-256 `f3092785854f65c60fa30441f54c18e50a7fc37cbc83f6ca02b7e832f16af5c9`), `waves/wave-2026-12-14-w144-friction.json` (SHA-256 `0a8396dcbe67078f6c465db3276a9a61f157487ffd822081201a07a19f5c1da6`).

## Goal

Resolve the contradiction between root `AGENTS.md` `openspec-mechanical-companions` and `delivery-preflight.mjs` `companionDeclaration` so `discoverMechanicalCompanions` succeeds on changes touching `wiki-delivery-sync` without weakening path-safety or cross-package isolation.

## Scope

- Inspect `skills/software-development/openspec-delivery/scripts/delivery-preflight.mjs` (`companionDeclaration`, `discoverMechanicalCompanions`, lines 131-185) and root `AGENTS.md` line 10 to determine whether a declared companion inside the owning `skill` (`skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs`) should be explicitly permitted (only within the same skill directory, never cross-skill `skills/` or `openspec/changes/`) or whether `openspec-delivery` `1.29.x` companion bumps are also required if `delivery-preflight.mjs` changes.
- Add a focused regression test in the existing `openspec-delivery` / `delivery-preflight` suite verifying `discoverMechanicalCompanions` against `AGENTS.md` line 10 and rejecting cross-skill or `openspec/changes/` companion paths.
- Keep `openspec-delivery/SKILL.md` (`30,008 B` ratcheted cap) and root `AGENTS.md` (`< 30,720 B`) within caps, and synchronize any required `openspec-delivery` mechanical companions if `delivery-preflight.mjs` changes.

## Hard Invariants

- Never allow `openspec/changes/**`, cross-skill `skills/**` writes, path traversal, or unverified companion files.
- Keep `openspec-delivery/SKILL.md` <= `30,008` bytes, `delivery-preflight.mjs` < `46,000` bytes, root `AGENTS.md` < `30,720` bytes, and `check:candidate` at `0` warnings / `0` headroomAlerts.

## Non-Goals

- No new test suite files, no `tokenQualification` or `AGENTS.md` line 89 governance changes, and no remote publication.

## Done Looks Like

- `discoverMechanicalCompanions` passes against live root `AGENTS.md` for `skills/delivery-operations/wiki-delivery-sync`, covered by regression tests, with all gates and `check:candidate` green.

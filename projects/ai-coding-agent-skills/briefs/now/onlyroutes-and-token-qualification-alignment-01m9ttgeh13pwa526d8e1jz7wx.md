---
title: Change Brief — Align AGENTS.md Windsurf legacy-artifacts and Claude tokenQualification
type: brief
project: ai-coding-agent-skills
slug: onlyroutes-and-token-qualification-alignment
change_id: onlyroutes-and-token-qualification-alignment-01m9ttgeh13pwa526d8e1jz7wx
github_issue: 978
lane: now
status: active
stage: archiving
prs: "#980, #981"
summary: "Aligned Windsurf legacy-artifacts readiness exception across AGENTS.md/SKILL.md/docs, formalized run-readonly-review.mjs --host-auth vs tokenQualification, bumped openspec-delivery 1.29.2, and closed #978"
worktree_head: abd1d36dbb56e24a2cd4541823940a29a7e67ce7
next_action: PR #980 merged at abd1d36d; running batched archive closure PR
gate: full-delivery
track: loop-improvement
priority: 10
depends_on: none
updated: 2026-12-15
scope_paths: AGENTS.md, docs/openspec-installation.md, docs/openspec-review-configuration.md, docs/claude-reviewer.md, skills/software-development/openspec-delivery/SKILL.md, tests/documentation.test.mjs, tests/openspec-delivery.test.mjs
scope_specs: openspec-integration
---

# Change Brief: Align AGENTS.md Windsurf legacy-artifacts and Claude tokenQualification

Operator authorized applying this Wave 144/146 loop-improvement brief zero-touch:

1. **Windsurf `onlyRoutes` sole `legacy-artifacts` alignment (`AGENTS.md` line 89, `openspec-delivery/SKILL.md` line 109, `docs/openspec-installation.md` line 177):**
   - `docs/delivery-operations.md` lines 146–153 and `openspec/specs/openspec-integration/spec.md` (`Readiness prompt` scenario) already allow read-only readiness to accept a sole `legacy-artifacts` note when `changes` and `failures` are empty, global changes are absent/empty, and all legacy artifacts are verified tracked `.windsurf/workflows/openspec-*.md` routes—keeping the routes intact without `--force`.
   - `AGENTS.md` line 89 and `openspec-delivery/SKILL.md` line 109 previously mandated stopping on `asks: true` unconditionally, causing repeated ~37s Driver pauses in W144 and W146. Align `AGENTS.md` line 89, `openspec-delivery/SKILL.md` line 109, and `docs/openspec-installation.md` line 177 with the verified `onlyRoutes` sole `legacy-artifacts` rule while keeping `--force` prohibited without explicit Operator approval.
2. **Supervisor `run-readonly-review.mjs --host-auth` & `tokenQualification` alignment (`AGENTS.md`, `docs/openspec-review-configuration.md`, `docs/claude-reviewer.md`):**
   - Formalize `scripts/run-readonly-review.mjs --host-auth` as the Supervisor-owned read-only review path for `claude` host OAuth (including `claude 2.1.346` when no per-binary `tokenQualification` digest is pinned for `review-candidate.mjs`), while preserving strict `tokenQualification` digest checks for `review-candidate.mjs` `budget.mode: "tokens"` runs.

## Goal

Eliminate recurring Driver `legacy-artifacts` false stops by aligning `AGENTS.md` line 89, `openspec-delivery/SKILL.md` line 109, and `docs/openspec-installation.md` with the verified `onlyRoutes` check (without `--force`), formalize the Supervisor `run-readonly-review.mjs --host-auth` review path alongside `tokenQualification` in `docs/openspec-review-configuration.md` and `docs/claude-reviewer.md`, synchronize `openspec-delivery` companions if `SKILL.md` changes, and verify all gates cleanly.

## Scope

- Update `AGENTS.md` (keeping total size strictly `<= 30,720 B` warning cap—compress prose cleanly if needed), `docs/openspec-installation.md`, `docs/openspec-review-configuration.md`, `docs/claude-reviewer.md`, and `skills/software-development/openspec-delivery/SKILL.md` (staying strictly `<= 30,008 B` ratcheted cap; if `SKILL.md` changes, synchronize `openspec-delivery` / `openspec-development` companions and tests per root `AGENTS.md`).
- Add/update deterministic documentation/policy tests in `tests/documentation.test.mjs` and `tests/openspec-delivery.test.mjs` covering the `onlyRoutes` exception and `run-readonly-review.mjs --host-auth` / `tokenQualification` contract.
- Bind a new `github_issue` at `/openspec-propose` time and update `openspec/specs/openspec-integration/spec.md` delta as needed.

## Hard Invariants

- Never auto-pass `openspec update --force` or `openspec init --force`, never delete committed `.windsurf/workflows/openspec-*.md` routes, and never forge or weaken `tokenQualification` checks in `review-candidate.mjs`.
- Keep root `AGENTS.md` `<= 30,720 B` (`0` headroomAlerts), `openspec-delivery/SKILL.md` `<= 30,008 B` (lowering its ceiling in the same change if it shrinks), and `check:candidate` at `0` failures / `0` warnings / `0` `headroomAlerts`.
- **Disjoint from `#977`:** Do NOT touch `.github/workflows/**`, `.github/AGENTS.md`, `docs/delivery-operations.md`, `openspec/specs/ci-supply-chain/spec.md`, `tests/ci-supply-chain.test.mjs`, `tests/publishing.test.mjs`, or `tests/workflow-hardening.test.mjs`.

## Non-Goals

- Modifying `.github/workflows/**`, `docs/delivery-operations.md`, or `review-spend.mjs` / `review-preflight.mjs` token-ledger enforcement.

## Done Looks Like

- Drivers no longer false-stop on tracked `.windsurf/workflows/openspec-*.md` `onlyRoutes` readiness checks, `run-readonly-review.mjs --host-auth` vs `tokenQualification` is documented and test-verified, all `openspec-delivery` companions and candidate gates pass with `0` warnings/`0` `headroomAlerts`, and the change ships + archives cleanly.

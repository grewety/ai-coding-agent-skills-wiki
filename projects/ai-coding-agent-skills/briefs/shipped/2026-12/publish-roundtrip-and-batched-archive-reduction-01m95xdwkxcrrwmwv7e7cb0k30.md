---
title: Change Brief — Reduce CI Publish Roundtrips via Local Pre-Push Review Gate and Batched Wave Closeout
type: brief
project: ai-coding-agent-skills
slug: publish-roundtrip-and-batched-archive-reduction
change_id: publish-roundtrip-and-batched-archive-reduction-01m95xdwkxcrrwmwv7e7cb0k30
github_issue: 254
lane: shipped
status: shipped
stage: proposing
prs: "257, 258"
worktree_head: 5cfed04
next_action: Wave 9B Phase 1 planning + charter-v1 review in Orca worktree change/publish-roundtrip-and-batched-archive-reduction-01m95xdwkxcrrwmwv7e7cb0k30
priority: 10
depends_on: ci-docs-and-archive-fast-path-01m95pv34eg36ch8dkx71zttwt
scope_paths: skills/software-development/openspec-delivery/SKILL.md, skills/software-development/openspec-delivery/references/, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/, docs/delivery-operations.md, docs/openspec-workflow.md, tests/documentation.test.mjs, tests/delivery-operations.test.mjs
scope_specs: openspec-protected-finish, release-train-supervision
updated: 2026-12-06
shipped_date: 2026-12-06
shipped_commit: 0c2944e
receipt_sha256: none
summary: "Enforce local exact-candidate Review-Before-Push, serialized PR rebase sequencing, and batched wave closure/archive rules across openspec-delivery (1.23.6) and release-train-supervisor (1.8.1)"
---

# Change Brief: Reduce CI Publish Roundtrips via Local Pre-Push Review Gate and Batched Wave Closeout

## Goal

Eliminate redundant 20–30 minute 3-OS GitHub Actions integration runs caused by
fine-grained/cosmetic pushes and per-change two-PR churn that produce no new
runtime signal:
1. **Enforce Review-Before-Push locally:** Complete the full independent
   read-only exact-candidate review and any doc/spec/code fix rounds *locally*
   before pushing or opening a PR (turning 3–4 PR push/CI cycles into 1 single
   CI run, as demonstrated by Wave 6A PR #240 vs. PR #231's 4 CI cycles).
2. **Batch wave archive/closure PRs (and audit single-PR closeout options):**
   Allow a parallel wave of N merged implementation PRs to close out with **one**
   batched record-only wave archive PR (promoting all wave deltas, archiving all
   wave changes, and closing all N issues in a single fast-path PR instead of N
   separate archive PRs that each move `main` and trigger sibling `BEHIND`
   re-runs).
3. **Skip redundant `main`-chase CI reruns when only non-overlapping archive/docs
   moved `main`:** Document and enforce wave merge ordering (merge all
   implementation PRs first, then run one single batched wave archive PR at the
   end — cutting `main` churn during active PR checks in half!).

## Scope

- `skills/software-development/openspec-delivery/` and
  `skills/delivery-operations/release-train-supervisor/` — codify:
  - Local pre-push independent review + fix convergence gate before `git push` /
    `gh pr create` (unless an explicit hosted-only measurement run is required,
    such as a GitHub Actions runner experiment).
  - Wave-ordered merge sequencing: land implementation PRs first, then open ONE
    batched record-only wave closure/archive PR covering all shipped changes in
    the wave (running on the fast docs/archive CI path).
  - Explicit push-suppression checklist preventing cosmetic doc/wording tweaks
    from triggering fresh 3-OS integration runs when no runtime code changed.
- `docs/delivery-operations.md`, `docs/openspec-workflow.md`, and focused tests
  in `tests/documentation.test.mjs` / `tests/delivery-operations.test.mjs`.

## Hard Invariants

- Never weaken required `verify` branch protection, Aikido checks, exact-head
  verification, or independent exact-candidate review on the exact SHA that
  merges.
- Never omit factual closure receipts, spec promotions, or explicit issue
  closure.
- Keep `openspec-delivery` `<= 49` files and `release-train-supervisor`
  `<= 50` files with Hermes `skills-guard` `verdict: safe`, `addedFindings: 0`.

## Non-Goals

- Bypassing branch protection or skipping 3-OS verification for code/test/script
  changes.
- Changing `.github/workflows/ci.yml` directly (handled by
  `ci-docs-and-archive-fast-path-01m95pv34eg36ch8dkx71zttwt`).

## Done Looks Like

- Every standard wave drops from `2N` PRs + `3N–4N` full 3-OS CI cycles down to
  `N` single-push implementation PRs + `1` ~1–2 minute batched wave archive PR.
- Documentation, packaging, delivery-operations, and strict OpenSpec tests pass
  across all 3 OSes.

---
title: Change Brief — Split host-side E2E worktree gates and base-CI failure attribution
type: brief
project: ai-coding-agent-skills
slug: host-side-e2e-worktree-gate-split-and-ci-baseline
change_id: host-side-e2e-worktree-gate-split-and-ci-baseline-01marnywjcd812e7hqxek6pe6w
github_issue: "1043"
lane: shipped
status: shipped
stage: pr-open
priority: 14
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/driver-prompt.mjs, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/delivery-operations/release-train-supervisor/references/dispatch.md, tests/delivery-operations-supervisor.test.mjs
prs: "#1046, #1047"
next_action: Waiting on PR 1046 checks before squash-merge (#1043)
worktree_head: 112d80527732a9c6a26d58c2f9a1436a71324b88
updated: 2026-12-26
shipped_date: 2026-12-26
shipped_commit: 32e2cce0131509c40fa8b054fe8d99c0c7a5c46b
review_gates_required: none
receipt_sha256: none
summary: "Split Driver vs Supervisor host-side E2E verification tiers and enforce exact-base CI failure attribution (release-train-supervisor 1.30.0, delivery-operations 1.48.0)"
---

# Change Brief: Split host-side E2E worktree gates and base-CI failure attribution

## Goal

Eliminate post-integration browser/WCAG rework and ambiguous CI triage by formalizing a **two-tier pre-integration verification split**—running sandbox-compatible gates inside the Driver and running loopback/browser E2E gates **on the host against each Driver's worktree in parallel with independent review**—paired with explicit **base-branch CI failure attribution**.

## Verified Findings

Observed live across multi-driver UI/web waves running sandboxed Codex Drivers (`-s workspace-write`):

1. **Loopback TCP binds are blocked inside Driver sandboxes:**
   - Sandboxed Drivers (`workspace-write`) cannot bind localhost loopback TCP ports for local dev/preview servers, so Playwright, browser WCAG audits, and local E2E specs fail or must be skipped inside the Driver turn.
   - Deferring browser E2E until after fast-forward integration onto `main` allowed preventable layout/WCAG regressions (sub-24px link hit targets and `360×640` mobile drag overflow) to land on `main` first and trigger extra post-integration fix commits and re-deploys.
   - Running affected Playwright / WCAG specs from the **Supervisor host directly against each Driver's worktree while Stage 1 review runs** catches those defects pre-merge and folds them into the same Driver fix turn with zero extra wall-clock delay.
2. **Pre-existing base-branch CI failures blur wave regression verdicts:**
   - When the base commit on `main` already has unrelated failing E2E specs, Supervisors lack a standardized structure to separate pre-existing base failures from wave regressions—risking either false integration blocks or silently dropping the pre-existing debt without filing a follow-up brief.

## Scope

### 1. Two-tier verification manifest in `driver-prompt.mjs` & dispatch references
- Update `skills/delivery-operations/release-train-supervisor/scripts/driver-prompt.mjs` (and `references/driver-safeguards.md`, `references/dispatch.md`) to support explicit separation of:
  - **Driver-sandbox gates:** commands runnable without loopback TCP binds (build, lint, typecheck, unit tests, static validators).
  - **Supervisor host-side worktree gates:** loopback/browser commands (Playwright E2E, WCAG visual gates, local preview smoke tests) executed on the host against the exact Driver worktree `HEAD` in parallel with independent review before any integration onto `main`.
- Document the feedback loop: any host-side worktree E2E or WCAG failure is bundled with Stage 1 / Stage 2 review findings into the Driver's pre-merge fix turn, and re-verified on the exact post-fix worktree `HEAD` before integration.

### 2. Base-branch CI baseline attribution contract
- Document and model a deterministic **base-vs-head CI comparison** in `references/dispatch.md` and `driver-prompt.mjs` metadata/summaries:
  - Record failing test/spec IDs observed on the wave base commit separately from failures on the candidate/integrated head.
  - Block integration unconditionally on any **new or regressed** failure.
  - When a failure is proven pre-existing at the base commit (identical spec + root cause outside the wave's `scope_paths`), allow wave completion under the operator's gate policy while automatically requiring a follow-up `briefs/later/` defect brief referencing the exact base commit and failing spec lines.

### 3. Unit tests (`tests/delivery-operations-supervisor.test.mjs`)
- Add unit tests verifying:
  - Two-tier Driver prompt validation/formatting (separating Driver-sandbox commands from Supervisor host-side worktree gates without exceeding prompt-size or security invariants).
  - Base-CI baseline comparison helper/contract (correctly flagging new regressions as blocking while classifying unchanged base-commit failures as follow-up debt).

## Hard Invariants

- Never weaken Driver sandbox containment (do not instruct Drivers to run unsandboxed or bypass `workspace-write` solely to bind localhost).
- Never merge or push a candidate with unverified host-side worktree gates when host-side E2E/WCAG gates are declared for the project or change.
- Never silently ignore a pre-existing base-branch CI failure without verifying it reproduces identically at the base commit and recording a concrete follow-up brief or operator disposition.
- Keep zero machine-local paths, usernames, or private host values in tracked files.

## Non-Goals

- Modifying Codex, Claude Code, or OS sandbox implementations to permit localhost networking inside Driver sandboxes.
- Replacing remote GitHub Actions CI or hosted preview verification.

## Done Looks Like

- `driver-prompt.mjs`, `references/driver-safeguards.md`, and `references/dispatch.md` explicitly split Driver-sandbox gates from Supervisor host-side worktree E2E gates and instruct running host-side E2E per worktree in parallel with review before integration.
- Base-branch CI baseline comparison cleanly distinguishes new regressions from pre-existing failures and guides automatic follow-up brief creation.
- `node --test tests/delivery-operations-supervisor.test.mjs`, `npm run check:candidate`, and `npm run build` pass cleanly.

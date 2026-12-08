---
title: Change Brief — Supervisor Rotation Pane Cleanup, PR-Watch Retry, and Driver Fast-Gate Policy
type: brief
project: ai-coding-agent-skills
slug: supervisor-rotation-pane-cleanup-and-pr-watch-hardening
change_id: supervisor-rotation-pane-cleanup-and-pr-watch-hardening-01m99txgk2efqcccvqn63xfw8r
github_issue: 304
lane: shipped
status: shipped
stage: implementing
worktree_head: 946b60ba7040dd9cbf7d39d00a90a95a73ad4c7a
next_action: Driver W18-B implementing pane cleanup, pr-watch retry, and fast-gate policy
track: loop-improvement
priority: 82
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs, skills/delivery-operations/release-train-supervisor/references/orca.md, skills/delivery-operations/release-train-supervisor/references/herdr.md, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md, skills/delivery-operations/release-train-supervisor/SKILL.md, tests/pr-watch-snapshot.test.mjs
scope_specs: pr-watch-snapshot, path-containment-and-self-improvement
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: d5e911d6a4e3ca24cd1ff3f16fc2d15edc5eb257
receipt_sha256: none
prs: "306, 307, 308, 309"
summary: "Wave 18 shipped Windows/macOS CI shard spread + review/preflight polish (#306), wiki mechanical companions + 100%-capped spec headroom relief (#307), default Supervisor rotation pane cleanup + pr-watch retry + fast-gate policy (#308), and combined archive (#309)"
---

# Change Brief: Supervisor Rotation Pane Cleanup, PR-Watch Retry, and Driver Fast-Gate Policy

## Goal

Codify the Wave 17 operational learnings and the default Supervisor pane-cleanup procedure directly in the portable `release-train-supervisor` skill package so every adopting project benefits automatically:
1. Make **closing old/retired Orca & Herdr Supervisor panes on session rotation the default procedure** in `release-train-supervisor` (`references/orca.md`, `references/herdr.md`, `references/wave-train.md`, and `SKILL.md`), keeping at most one Supervisor pane open while preserving active Driver panes and unrelated operator shells.
2. Harden `skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs` to accept optional `--json` (no-op since stdout is already JSON) and retry once after a brief backoff on transient GitHub state races (`PR head or merge state changed during observation` / `Evidence does not support a PR snapshot state`).
3. Codify two Wave 17 critical-path speed rules in `references/wave-train.md` and `references/cli-efficiency.md`:
   - **Pre-push rebase/update-branch for PR #2+:** Rebase or fast-forward sibling PR #2 onto `origin/main` BEFORE first push after PR #1 merges (eliminating wasted `mergeStateStatus: BEHIND` CI runs).
   - **Driver fast-gate boundary:** Instruct Drivers to run targeted affected `node --test` suites + `check:candidate` + `build` locally rather than redundant unsharded full `npm test` runs (leaving full 3-OS parallel shard matrix verification to CI).

## Problem Statement

Observed across Wave 17 PRs (#300, #301, #302):
- Stale retired Orca/Herdr Supervisor panes accumulated across Waves 14–16 because pane cleanup was not the default procedure on successor launch/startup.
- `pr-watch-snapshot.mjs` rejected `--json` (wasting a call) and errored transiently right after `gh pr update-branch` (#301) and fast-path check completion (#302).
- PR #301 lost ~4 minutes on a stale `BEHIND` CI run because it was pushed before incorporating PR #300's `origin/main` merge, and Driver W17-A spent ~12 extra minutes running unsharded full `npm test` after targeted tests + `check:candidate` + `build` already passed.

## Scope

1. **Default old-pane cleanup & speed playbooks (`skills/delivery-operations/release-train-supervisor/references/{orca.md,herdr.md,wave-train.md,cli-efficiency.md}` + `SKILL.md`):**
   - Document fail-closed default pane cleanup: after verifying successor turn startup in the new visible Orca/Herdr pane and focusing it, close stale predecessor Supervisor panes in the wiki workspace by default and pass `prior_supervisor_handle` so the successor closes the retiring predecessor pane on boot (never touching active Driver panes or unrelated shells).
   - Add the pre-push rebase/update-branch rule for sequential PR #2+ publication in `references/wave-train.md` and the targeted-tests + `check:candidate` + `build` Driver fast-gate rule in `references/cli-efficiency.md`.
2. **Harden `pr-watch-snapshot.mjs` (`skills/delivery-operations/release-train-supervisor/scripts/pr-watch-snapshot.mjs`, `tests/pr-watch-snapshot.test.mjs`):**
   - Accept optional `--json` flag without failing (preserving default JSON output).
   - Retry once (configurable/injectable short delay for deterministic unit tests, default ~1.5s) when GitHub snapshot readback encounters a transient head/merge-state transition race (`PR head or merge state changed during observation` or `Evidence does not support a PR snapshot state`), failing closed if the retry still does not settle.
   - Add deterministic unit tests in `tests/pr-watch-snapshot.test.mjs` covering `--json` tolerance, transient retry recovery, and fail-closed exhaustion.
3. **Synchronized package version bump (`release-train-supervisor` `1.10.0 -> 1.11.0`, `delivery-operations` bundle `1.15.0 -> 1.16.0`):**
   - Update version pins across `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `docs/delivery-operations.md`, `docs/claude-installation.md`, `docs/openspec-workflow.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, and `tests/documentation.test.mjs` (verified by `npm run check:candidate`).

## Hard Invariants

- Never closes unrelated operator shells or active Driver panes; never closes the retiring predecessor before verifying successor turn startup.
- `pr-watch-snapshot.mjs` stays strictly read-only (`gh` read queries only, zero mutations, fail-closed on persistent drift).
- Does not touch `AGENTS.md`, `scripts/*.mjs`, `wiki-delivery-sync`, or `openspec/specs/{openspec-integration,release-train-supervision,contained-independent-review,delivery-wiki}` (100% disjoint from sibling Wave 18 briefs `ci-macos-windows-shard-spread-and-review-runner-polish-01m99re0qe125kctf76ah6rxph` and `mechanical-companions-and-spec-headroom-relief-01m99re0sezbdm97jpjv2w1vr5`).

## Non-Goals

- Modifying root `AGENTS.md` or top-level `scripts/*.mjs` (owned by sibling Wave 18 briefs).

## Done Looks Like

- `release-train-supervisor` `1.11.0` codifies default old-pane cleanup, pre-push PR #2+ rebase, and Driver fast-gate boundaries cleanly within package limits (`21/50` files).
- `pr-watch-snapshot.mjs` accepts `--json` and recovers deterministically from single-shot transient GitHub state transitions, passing `tests/pr-watch-snapshot.test.mjs`, `check:candidate`, `build`, and 3-OS CI with `0` Aikido threads.

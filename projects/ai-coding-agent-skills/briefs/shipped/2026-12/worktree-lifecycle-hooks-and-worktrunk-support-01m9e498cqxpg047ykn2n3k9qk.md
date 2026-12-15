---
title: Change Brief — Worktree Lifecycle Hooks and Worktrunk Support
type: brief
project: ai-coding-agent-skills
slug: worktree-lifecycle-hooks-and-worktrunk-support
change_id: worktree-lifecycle-hooks-and-worktrunk-support-01m9e498cqxpg047ykn2n3k9qk
github_issue: 472
lane: shipped
status: shipped
stage: pr-open
prs: "473, 474"
worktree_head: 963c7ec06e21cd47c8ed526b5abf2a05c1cdee54
next_action: "Monitoring PR #473 CI/Aikido and R3 incremental review on 963c7ec0"
priority: 75
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/workspace-multiplexer-onboarding.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, scripts/worktree-lifecycle.mjs, docs/delivery-operations.md, CHANGELOG.md, .claude-plugin/marketplace.json, packages/delivery-wiki-cli/package.json, tests/delivery-operations.test.mjs, tests/worktree-lifecycle.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: delivery-wiki, worktree-readonly-review
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: 9b4a8e09
receipt_sha256: none
summary: "Shipped portable 4-stage worktree lifecycle hooks (after_create, before_run, after_run, before_remove) with opt-in runner in worktree-lifecycle.mjs reusing shared record-io.mjs, read-only Worktrunk (wt) and herdr-worktrunk env-probe discovery with WindowsApps wt.exe guard, cross-adapter docs, and wiki-delivery-sync 1.13.0 / delivery-operations 1.19.0 (Issue #472, PR #473 at 7172a0f5, Archive PR #474 at 9b4a8e09)."
---

# Change Brief: Worktree Lifecycle Hooks and Worktrunk Support

## Goal

Establish a **tool-agnostic 4-stage worktree lifecycle contract** (`after_create`, `before_run`, `after_run`, `before_remove`) so the same per-repository hook definitions work identically across **Orca.dev**, **Herdr.dev + Worktrunk (`wt` / `herdr-worktrunk`)**, **ADR 005 (`scripts/worktree-lifecycle.mjs`)**, and plain **`git worktree`**—without vendor lock-in.

1. **Tool-agnostic 4-stage worktree lifecycle contract:**
   - Standardize four deterministic, idempotent lifecycle stages inspired by OpenAI Symphony's `WORKFLOW.md` hooks and Worktrunk's template hooks:
     - `after_create`: dependency setup (`--link-node-modules` / `--copy-node-modules` / lockfile install) and prerequisite checks (`node`, `openspec`).
     - `before_run`: read-only base-branch freshness, clean checkout, and private-pointer hygiene verification immediately before launching a Driver turn.
     - `after_run`: evidence/handover presence verification and non-destructive status capture after a Driver turn finishes.
     - `before_remove`: untracked-file preservation/quarantine check before worktree deregistration and removal.
   - Define portable environment variables passed to hook commands (`DELIVERY_WORKTREE_PATH`, `DELIVERY_BRANCH`, `DELIVERY_PROJECT_KEY`, `DELIVERY_CHANGE_ID`) so one repository script runs unchanged regardless of which host triggered it.
   - Support executing declared hooks cleanly from `scripts/worktree-lifecycle.mjs` (opt-in flag, bounded timeout, fail-closed exit handling) while providing exact adapter mappings for Orca's Worktree Hooks and Worktrunk's `post_start` / lifecycle config.

2. **Worktrunk (`wt`) & `herdr-worktrunk` read-only discovery in `env-probe`:**
   - Extend `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe.mjs` (backward-compatible extension of `schemaVersion: 1`) to detect `wt` (`worktrunk`) binary/version and `herdr-worktrunk` plugin presence when Herdr is installed, without requiring `wt` or failing when absent.
   - Extend `references/workspace-multiplexer-onboarding.md` and the Configuration Overview Report's `Workspace & Multiplexer Setup` section to propose `wt` / `herdr-worktrunk` hook bindings for Herdr users—giving Herdr parity with Orca's native worktree hook ergonomics while keeping plain `git worktree` and ADR 005 fully supported.

## Problem Statement

[[opt-in-orca-herdr-workspace-setup-01m9e2mrdk1s2hf35apzqr113j]] introduces single-step worktree setup hook recommendations, but real continuous delivery loops need distinct boundaries for worktree creation, pre-run health checks, post-run evidence capture, and safe teardown—and Herdr users currently lack a first-class declarative worktree hook bridge comparable to Orca unless they wire `worktrunk` (`wt` / `herdr-worktrunk`) manually.

## Scope

1. **Lifecycle contract & `worktree-lifecycle.mjs` opt-in hook runner:**
   - Document the 4-stage contract (`after_create`, `before_run`, `after_run`, `before_remove`) with portable env vars and bounded timeouts.
   - Wire opt-in hook invocation into `scripts/worktree-lifecycle.mjs` with fail-closed validation and zero behavior change when no hooks are configured.
2. **`env-probe` `worktrunk` detection & Herdr parity docs:**
   - Detect `wt` and `herdr-worktrunk` read-only in `wiki-env-probe.mjs` and surface status in the Configuration Overview Report.
   - Update `references/workspace-multiplexer-onboarding.md` and `docs/delivery-operations.md` with adapter mapping tables for Orca, Herdr + Worktrunk, and plain ADR 005 / `git worktree`.
3. **Tests & packaging sync:**
   - Add offline deterministic unit tests in `tests/worktree-lifecycle.test.mjs`, `tests/delivery-operations.test.mjs`, and `tests/wiki-bootstrap-installers.test.mjs`; synchronize skill/CLI/marketplace versions and `CHANGELOG.md`.

## Hard Invariants

- **100% tool-agnostic core:** Neither `wiki.mjs` nor `worktree-lifecycle.mjs` may require Orca, Herdr, or Worktrunk (`wt`); all three remain optional adapters over the same 4-stage lifecycle contract.
- **No implicit code execution:** Worktree lifecycle hooks execute only when explicitly opted into or invoked by the host's confirmed setup policy; `env-probe` stays 100% read-only and never executes repository hooks.
- **Safe invocation & containment:** All hook invocations use bounded timeouts, canonical path verification, and preserve existing symlink/junction fail-closed guarantees in `worktree-lifecycle.mjs`.
- **Archive & spec discipline:** `openspec/changes/archive/` stays immutable verbatim; `openspec/specs/` stays untouched in the feature PR; `check-candidate.mjs` passes with zero headroom alerts.

## Non-Goals

- Auto-installing `worktrunk` (`wt`), `fzf`, or `herdr-worktrunk` plugins without explicit operator action.
- Replacing ADR 005 standalone cache/state custody rules.

## Done Looks Like

- One portable 4-stage worktree lifecycle contract works across Orca, Herdr + Worktrunk, and ADR 005 / `git worktree` with deterministic unit test coverage.
- `env-probe --json` and `--report` detect `wt` / `herdr-worktrunk` cleanly when present and degrade with zero errors when absent.
- All repository, packaging, and candidate checks pass.

---
title: Change Brief — CI Efficiency and Security Scanner Reliability
type: brief
project: ai-coding-agent-skills
slug: ci-efficiency-and-security-scanner-reliability
change_id: ci-efficiency-and-security-scanner-reliability-01m92hftve4qtptd0c239q9d3n
github_issue: 197
prs: "204, 205"
lane: shipped
status: shipped
stage: archiving
worktree_head: 87d514d
next_action: "Merge archive PR #205 after 3-OS CI passes, retire worktree/worker, and brief-ship"
priority: 10
depends_on: none
scope_paths: .github/workflows/ci.yml, .github/AGENTS.md, scripts/check-skill-security.py, openspec/specs/ci-supply-chain, tests/ci-supply-chain.test.mjs, tests/security_scan_test.py
scope_specs: ci-supply-chain
updated: 2026-12-05
shipped_date: 2026-12-05
shipped_commit: 3180b2b
receipt_sha256: none
summary: "Deduplicated PR CI runs via main-only push and non-main concurrency cancellation, and isolated HERMES_SOURCE sys.path imports in check-skill-security.py."
---

# Change Brief: CI Efficiency and Security Scanner Reliability

## Goal

Eliminate duplicate 3-OS GitHub Actions CI runs and stale-run runner queueing on PR branch pushes, and fix `scripts/check-skill-security.py` so `HERMES_SOURCE=... npm run test:security` resolves Hermes's `tools.*` imports reliably without requiring a redundant `PYTHONPATH`—giving every parallel PR in this wave and future waves faster CI turnaround and reliable shift-left security checks.

## Empirical Baseline (Observed During Wave 1, 2026-12-03 – 2026-12-05)

1. **Duplicate 3-OS CI runs & `macos-latest` queueing stalls (`.github/workflows/ci.yml`):**
   - `Verify skills` currently triggers on both `push:` (all branches) and `pull_request:`, launching two full 3-OS runs (`ubuntu-latest`, `macos-latest`, `windows-latest`, `verify`) on every push to an open PR branch. That doubles GitHub Actions minutes and triggered 15+ minute `macos-latest` queueing stalls on PR #195.
   - Without a workflow `concurrency` group, rapid fix pushes to an open PR branch queue behind superseded runs instead of cancelling obsolete PR runs immediately.
2. **`scripts/check-skill-security.py` missing `HERMES_SOURCE` on `sys.path`:**
   - Newer Hermes `tools/skills_guard.py` imports `tools.skills_guard_credentials`. Invoking `npm run test:security` with `HERMES_SOURCE` set (without manually duplicating `PYTHONPATH="$HERMES_SOURCE"`) fails with `ModuleNotFoundError: No module named 'tools'` unless `load_guard(source)` ensures the resolved `source` root is on `sys.path`.

## Scope

1. **CI Trigger & Concurrency Efficiency (`.github/workflows/ci.yml`, `.github/AGENTS.md`, `openspec/specs/ci-supply-chain`):**
   - Scope `push:` in `.github/workflows/ci.yml` to `branches: [main]` while keeping `pull_request:` for all PR branches and preserving the exact required `verify` check-run naming and 3-OS matrix.
   - Add a workflow-level `concurrency` block keyed cleanly per workflow/ref (`github.workflow`-`${{ github.ref }}` or PR-scoped group) with `cancel-in-progress: ${{ github.ref != 'refs/heads/main' }}` so superseded PR branch runs cancel automatically while `main` pushes never cancel in-flight post-merge verifications.
   - Update `.github/AGENTS.md` and `openspec/specs/ci-supply-chain/spec.md` (if needed) to reflect the `main`-only `push` trigger and non-`main` PR concurrency cancellation.
2. **Hermes `skills-guard` Import Path Fix (`scripts/check-skill-security.py`):**
   - Ensure `load_guard(source)` prepends the resolved `HERMES_SOURCE` directory onto `sys.path` (without duplicating existing entries and restoring or scoping cleanly) before loading `tools/skills_guard.py`, so `HERMES_SOURCE=... npm run test:security` works reliably across Linux, macOS, and Windows without manual `PYTHONPATH` duplication.
3. **Targeted Automated Tests (`tests/ci-supply-chain.test.mjs`, `tests/security_scan_test.py`):**
   - Add assertions in `tests/ci-supply-chain.test.mjs` verifying `push.branches: [main]`, `pull_request` trigger presence, non-`main` `concurrency.cancel-in-progress`, SHA-pinned actions, `persist-credentials: false`, and aggregate `verify` job integrity.
   - Add a fixture test in `tests/security_scan_test.py` proving `scripts/check-skill-security.py` loads a stub `tools/skills_guard.py` that imports `tools.skills_guard_credentials` when only `HERMES_SOURCE` / `--hermes-source` is provided (with empty/unset `PYTHONPATH`).

## Hard Invariants

- **Zero weakening of CI supply-chain or security guards:** Full 40-char SHA pinning, `persist-credentials: false`, `contents: read` least privilege, required `verify` check-run naming, and Hermes scanner fail-closed validation must remain strictly intact.
- **No skill-package mutations:** Keep this change strictly out of `skills/**` and `parallel_companions` so it executes in parallel with zero merge conflicts against concurrent skill changes.
- **Public-repo hygiene:** Keep all tracked files free of machine-local paths, usernames, and private host configs.

## Non-Goals

- Graduating `macos-latest` or `windows-latest` from `--portable` to full `npm test` (tracked in [[legacy-test-suite-windows-macos-portability-01m90qxq5yq8qrjmskk1g3w1m9]]).
- Changing review ledger, `openspec-delivery`, `wiki-delivery-sync`, Orca, or Herdr skill packages (tracked in parallel sibling briefs).

## Done Looks Like

- PR branch pushes trigger a single 3-OS `Verify skills` run with automatic cancellation of superseded in-flight PR runs, while `main` pushes still run full verification without self-cancellation.
- `HERMES_SOURCE=<checkout> npm run test:security` succeeds without manually setting `PYTHONPATH`.
- All repository gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`) pass cleanly.

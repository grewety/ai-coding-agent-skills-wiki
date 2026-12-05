---
title: Change Brief — Delivery Speed, CI Efficiency, and Review Reliability Improvements
type: brief
project: ai-coding-agent-skills
slug: delivery-speed-ci-and-review-reliability
change_id: delivery-speed-ci-and-review-reliability-01m92f85zz6rpfzeq1rfh8yb6g
github_issue: null
lane: next
status: brief
depends_on: none
scope_paths: .github/workflows/ci.yml, scripts/check-skill-security.py, skills/software-development/openspec-delivery, skills/autonomous-ai-agents/autonomous-implementation-review, skills/delivery-operations/wiki-delivery-sync, packages/delivery-wiki-cli, docs/delivery-operations.md, docs/openspec-workflow.md, docs/claude-reviewer.md, docs/worker-runtime.md, docs/openspec-installation.md, docs/claude-installation.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, tests/
scope_specs: none
updated: 2026-12-05
---

# Change Brief: Delivery Speed, CI Efficiency, and Review Reliability Improvements

## Goal

Eliminate the highest-friction speed bottlenecks and delivery-control-plane reliability bugs empirically observed during Wave 1 ([[cross-os-reliability-and-parallel-multi-operator-git-01m8y9jkqq5ex031d0gff059ed]], #194 / PR #195 / PR #196)—specifically duplicate 3-OS CI runs, multi-round review packet-budget exhaustion, token-mode `brief-continue` failures, shell-dependent `environmentRootsSha256` admission mismatches, native Windows `detect-agents.mjs` `.ps1`/`.cmd` shim blind spots, Hermes `skills-guard` `sys.path` setup errors, Windows 8.3 short-path canonicalization in `scaffold.mjs`, and `agy` read-only review / `pr-watch` CLI ergonomics—so future delivery waves run faster with fewer avoidable retries and zero unnecessary operator interrupts.

## Empirical Baseline (Observed During Wave 1, 2026-12-03 – 2026-12-05)

Every item below was directly observed in live execution during Wave 1 and is **not** covered by existing `next/` briefs (`legacy-test-suite-windows-macos-portability`, `windows-orca-adapter-and-live-verification`, `herdr-windows-powershell-support`, `windows-herdr-test-agent-execution`, `upgrade-openspec-2-3-prerequisites`):

1. **Duplicate 3-OS CI runs & macOS runner queueing (`.github/workflows/ci.yml`):**
   - `Verify skills` currently triggers on both `push` (all branches) and `pull_request`, launching two full 3-OS runs (`ubuntu-latest`, `macos-latest`, `windows-latest`, `verify`) on every push to an open PR branch. That doubles GitHub Actions minutes and triggered 15+ minute `macos-latest` queueing stalls on PR #195.
2. **Review ledger `maxPackets` cap & extension gap (`review-spend.mjs` / `AGENTS.md`):**
   - `maxPackets: 10` per ledger is shared across Phase 1 (`charter-v1`) and all candidate rounds. Any multi-file feature change whose diff exceeds `320 KB` produces 5–6 candidate packets, causing Round 2 (`1 + 5 + 6 = 12 > 10`) to fail closed on packet count even when token/review budgets still have headroom.
   - Worse, signed `review-budget-extension` grants can raise `maxReviews` and `maxChangeTokens` but cannot raise `maxPackets`, forcing an extra operator Decision Card and a manual continuation ledger.
3. **Token-mode `delivery-cli.mjs brief-continue` fallback bug (`delivery-policy.mjs`):**
   - `resolveDeliveryPolicy()` omits `policy.lowTouch`, causing `delivery-cli.mjs brief-continue` to fall back to legacy USD validation and fail with `BRIEF_AUTHORITY_UNVERIFIED` on valid token-mode (`openspec-low-touch: {}`) briefs.
4. **Direct-CLI `environmentRootsSha256` `PATH` sensitivity (`review-direct-adapters.mjs` / `review-candidate.mjs`):**
   - Computing `environmentRootsSha256` over shell-dependent `PATH` entries causes Supervisor `--admit` to reject valid Driver-prepared candidate exports whenever Driver and Supervisor panes inherit slightly different `PATH` ordering (for example, nvm/Herdr/Orca shell init differences).
5. **Native Windows `detect-agents.mjs` `.ps1`/`.cmd` shim blind spot (`detect-agents.mjs`):**
   - On native Windows, npm installs `openspec.ps1` and `openspec.cmd` rather than `openspec.exe`. `detect-agents.mjs` misses `.ps1`/`.cmd` shims and falsely reports `openspec: unavailable` even when `openspec` works cleanly on `PATH`.
6. **`scripts/check-skill-security.py` missing `HERMES_SOURCE` on `sys.path`:**
   - Newer Hermes `tools/skills_guard.py` imports `tools.skills_guard_credentials`. Invoking `npm run test:security` with `HERMES_SOURCE` set (without manually duplicating `PYTHONPATH="$HERMES_SOURCE"`) fails with `ModuleNotFoundError: No module named 'tools'` unless `scripts/check-skill-security.py` prepends `HERMES_SOURCE` to `sys.path`.
7. **Windows 8.3 short-path canonicalization gap in `scaffold.mjs` (`inspectBoundRepository()`):**
   - Flagged as non-blocking during Wave 1 cross-family review: `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs` `inspectBoundRepository()` still calls `realpathSync(...)` instead of `realpathSync.native(...)`, rejecting a bound target repository passed via a Windows 8.3 short path (`RUNNER~1` / `RAPHAE~1`) as `"checkout identity unavailable"`.
8. **Cross-family `agy` read-only delta review containment & `pr-watch` CLI ergonomics:**
   - Read-only `agy --print --mode plan --disable-slash-commands` cross-family delta reviews can spawn redundant 5-minute `npm test` runs (or no-op shell probes) inside the print timeout unless invoked with `--settings` denying `command(*)` (or an equivalent read-only tool-denial contract documented and tested in the reviewer tooling).
   - `delivery-cli.mjs pr-watch` rejects `--repo` (`Unknown option '--repo'`), causing avoidable CLI syntax retries during PR check polling; align `--repo` support (or explicit help/flag parity) across `delivery-cli.mjs` subcommands.

## Scope

1. **CI Trigger & Concurrency Efficiency (`.github/workflows/ci.yml`):**
   - Scope `push:` in `.github/workflows/ci.yml` to `branches: [main]` (while keeping `pull_request` for all PR branches and preserving required `verify` check-run naming) and add `concurrency` with `cancel-in-progress: true` on non-`main` PR refs so rapid fix pushes supersede stale queued runs immediately.
   - Verify full compatibility with `tests/ci-supply-chain.test.mjs` and GitHub branch-protection required check names (`verify`).
2. **Review Ledger `maxPackets` Sizing & Extension Support (`review-spend.mjs`, `review-candidate.mjs`, `delivery-policy.mjs`):**
   - Raise or make configurable the default `maxPackets` headroom for 2-round multi-packet reviews (or allow signed `review-budget-extension` grants to extend `maxPackets` cleanly alongside `maxReviews`/`maxChangeTokens`), keeping fail-closed cryptographic ledger/extension verification intact.
   - Fix `resolveDeliveryPolicy()` in `delivery-policy.mjs` so `policy.lowTouch` is populated cleanly and `delivery-cli.mjs brief-continue` validates token-mode briefs without falling back to legacy USD checks.
   - Keep dual copies of shared scripts between `openspec-delivery` and `autonomous-implementation-review` byte-identical and within the 50-file Hermes package cap.
3. **Deterministic Direct-CLI Admission & Cross-OS Discovery (`review-direct-adapters.mjs`, `detect-agents.mjs`, `scripts/check-skill-security.py`, `scaffold.mjs`):**
   - Stabilize `environmentRootsSha256` calculation so benign `PATH` ordering differences between Driver and Supervisor shells do not invalidate legitimate `--admit` receipts while still pinning actual resolved tool/config/runtime roots fail-closed.
   - Teach `detect-agents.mjs` to discover Windows `.ps1`/`.cmd`/`.bat` shims (e.g., `openspec.cmd` / `openspec.ps1`) on `win32` without weakening executable validation.
   - Prepend `HERMES_SOURCE` to `sys.path` inside `scripts/check-skill-security.py` so `HERMES_SOURCE=... npm run test:security` works reliably without requiring redundant `PYTHONPATH`.
   - Switch `inspectBoundRepository()` in `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs` (and synchronized `packages/delivery-wiki-cli`) from `realpathSync` to `realpathSync.native` so Windows 8.3 short paths canonicalize consistently.
4. **Read-Only `agy` Review Containment & `pr-watch` Ergonomics (`delivery-cli.mjs`, reviewer docs/scripts):**
   - Support or align `--repo` option handling and subcommand `--help` accuracy in `delivery-cli.mjs pr-watch`.
   - Document and/or wire `--settings` `command(*)` denial for static-only `agy --print --mode plan` delta reviews so cross-family reviews stay strictly read-only and complete in seconds instead of running redundant test suites.
5. **Tests & Synchronized Mechanical Companions:**
   - Add targeted unit tests for every fix above (CI workflow trigger/concurrency assertion, `maxPackets` extension + `brief-continue` token-mode validation, `environmentRootsSha256` PATH-order stability, Windows `.cmd`/`.ps1` shim detection in `detect-agents.mjs`, `check-skill-security.py` `HERMES_SOURCE` import path, `scaffold.mjs` `realpathSync.native`, and `pr-watch` CLI flags).
   - Synchronize `CHANGELOG.md`, `.claude-plugin/marketplace.json`, `packages/delivery-wiki-cli`, `tests/release-notes.test.mjs`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, and affected `docs/` guides in the same change.

## Hard Invariants

- **Zero weakening of security, custody, or budget fail-closed guards:** Review ledger signatures, extension-grant verification, `environmentRootsSha256` root pinning, executable trust verification, and CI supply-chain pinning (`tests/ci-supply-chain.test.mjs`) must remain strictly fail-closed.
- **50-file Hermes package cap & byte-identity:** `openspec-delivery` and `autonomous-implementation-review` stay `<= 50` files (`autonomous-implementation-review` currently at 50/50—edit existing files in place, do not add new files), shared scripts remain byte-identical, and Hermes `skills-guard` produces `addedFindings: 0`.
- **Required PR checks unchanged:** `Verify skills` (`verify`) and `Aikido Security: check code` remain required and green on `pull_request` and `main` pushes.
- **Public-repo hygiene:** Keep all tracked files free of machine-local paths, usernames, and private host configs.

## Non-Goals

- Fixing the 136 pre-existing legacy Windows + 1 macOS test-suite portability failures or graduating `windows-latest`/`macos-latest` from `--portable` to full `npm test` (already scoped in [[legacy-test-suite-windows-macos-portability-01m90qxq5yq8qrjmskk1g3w1m9]]).
- Modifying Orca or Herdr native Windows terminal adapters (already scoped in [[windows-orca-adapter-and-live-verification-01m8y72ya7g5ej3t28ar4dshby]], [[herdr-windows-powershell-support-01m8y5q7s0gnf7ytnebb7s1qn1]], and [[windows-herdr-test-agent-execution-01m8yc5n3frvvdy7ydxs1szwx0]]).
- Changing `wiki.mjs doctor` offline `gh` warning text (already scoped in [[wiki-doctor-offline-gh-warning-01m8y8hy5brj3whfvc83bgc70x]]).

## Done Looks Like

- PR branch pushes trigger a single 3-OS `Verify skills` run with automatic cancellation of superseded in-flight PR runs, while `main` pushes still run full verification.
- Multi-packet 2-round reviews do not prematurely hit a hard unextensible `maxPackets: 10` wall; `delivery-cli.mjs brief-continue` passes on token-mode briefs; Supervisor `--admit` accepts Driver exports across benign `PATH`-order differences.
- `detect-agents.mjs` detects Windows `.cmd`/`.ps1` shims (including `openspec`), `scripts/check-skill-security.py` works with `HERMES_SOURCE` alone, `scaffold.mjs` handles Windows 8.3 short paths via `realpathSync.native`, and `delivery-cli.mjs pr-watch` flag ergonomics + read-only `agy` delta containment are tested and documented.
- All repository gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run test:security`) pass with zero new Hermes `skills-guard` or Opengrep findings.

---
title: Change Brief — Delivery Speed and Review Reliability Improvements
type: brief
project: ai-coding-agent-skills
slug: delivery-speed-ci-and-review-reliability
change_id: delivery-speed-ci-and-review-reliability-01m92f85zz6rpfzeq1rfh8yb6g
github_issue: 198
prs: "208, 209"
lane: shipped
status: shipped
stage: archiving
worktree_head: d0239b6
next_action: "Merge archive PR #209 after 3-OS CI passes, retire worktree/worker, and brief-ship"
priority: 10
depends_on: none
scope_paths: skills/software-development/openspec-delivery, skills/autonomous-ai-agents/autonomous-implementation-review, skills/software-development/AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, docs/delivery-operations.md, docs/openspec-workflow.md, docs/claude-reviewer.md, docs/worker-runtime.md, docs/openspec-installation.md, docs/claude-installation.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, tests/low-touch-review.test.mjs, tests/low-touch-delivery.test.mjs, tests/review-direct.test.mjs, tests/agent-setup.test.mjs, tests/pr-watch.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
updated: 2026-12-05
shipped_date: 2026-12-05
shipped_commit: d27356a
receipt_sha256: none
summary: "Added cumulative review packet extensions, fixed token-mode brief-continue, stabilized cross-shell admission roots, added Windows Job Object shim discovery, enforced static agy command denial, and aligned pr-watch --repo."
---

# Change Brief: Delivery Speed and Review Reliability Improvements

## Goal

Eliminate the highest-friction delivery-control-plane and independent-review reliability bugs empirically observed during Wave 1 ([[cross-os-reliability-and-parallel-multi-operator-git-01m8y9jkqq5ex031d0gff059ed]], #194 / PR #195 / PR #196) inside `openspec-delivery` and `autonomous-implementation-review`—specifically multi-round review `maxPackets` exhaustion, token-mode `brief-continue` failures, shell-dependent `environmentRootsSha256` admission mismatches, native Windows `detect-agents.mjs` `.ps1`/`.cmd` shim blind spots, and `agy` read-only review / `pr-watch` CLI ergonomics—so future delivery waves run faster with fewer avoidable retries and zero unnecessary operator interrupts.

*(CI workflow + Hermes `check-skill-security.py` fixes were split into [[ci-efficiency-and-security-scanner-reliability-01m92hftve4qtptd0c239q9d3n]], and `wiki-delivery-sync` Windows 8.3 `scaffold.mjs` + offline `doctor` fixes were split into [[wiki-delivery-sync-windows-and-doctor-reliability-01m92hfvyddzkjtesx1hrhjrhw]] so all three execute in parallel with [[windows-orca-adapter-and-live-verification-01m8y72ya7g5ej3t28ar4dshby]].)*

## Empirical Baseline (Observed During Wave 1, 2026-12-03 – 2026-12-05)

1. **Review ledger `maxPackets` cap & extension gap (`review-spend.mjs` / `AGENTS.md`):**
   - `maxPackets: 10` per ledger is shared across Phase 1 (`charter-v1`) and all candidate rounds. Any multi-file feature change whose diff exceeds `320 KB` produces 5–6 candidate packets, causing Round 2 (`1 + 5 + 6 = 12 > 10`) to fail closed on packet count even when token/review budgets still have headroom.
   - Signed `review-budget-extension` grants can raise `maxReviews` and `maxChangeTokens` but cannot raise `maxPackets`, forcing an extra operator Decision Card and manual continuation ledger.
2. **Token-mode `delivery-cli.mjs brief-continue` fallback bug (`delivery-policy.mjs`):**
   - `resolveDeliveryPolicy()` omits `policy.lowTouch`, causing `delivery-cli.mjs brief-continue` to fall back to legacy USD validation and fail with `BRIEF_AUTHORITY_UNVERIFIED` on valid token-mode (`openspec-low-touch: {}`) briefs.
3. **Direct-CLI `environmentRootsSha256` `PATH` sensitivity (`review-direct-adapters.mjs` / `review-candidate.mjs`):**
   - Computing `environmentRootsSha256` over shell-dependent `PATH` entries causes Supervisor `--admit` to reject valid Driver-prepared candidate exports whenever Driver and Supervisor panes inherit slightly different `PATH` ordering (for example, nvm/Herdr/Orca shell init differences).
4. **Native Windows `detect-agents.mjs` `.ps1`/`.cmd` shim blind spot (`detect-agents.mjs`):**
   - On native Windows, npm installs `openspec.ps1` and `openspec.cmd` rather than `openspec.exe`. `detect-agents.mjs` misses `.ps1`/`.cmd` shims and falsely reports `openspec: unavailable` even when `openspec` works cleanly on `PATH`.
5. **Cross-family `agy` read-only delta review containment & `pr-watch` CLI ergonomics:**
   - Read-only `agy --print --mode plan --disable-slash-commands` cross-family delta reviews can spawn redundant 5-minute `npm test` runs (or no-op shell probes) inside the print timeout unless invoked with `--settings` denying `command(*)` (or an equivalent read-only tool-denial contract documented and tested in the reviewer tooling).
   - `delivery-cli.mjs pr-watch` rejects `--repo` (`Unknown option '--repo'`), causing avoidable CLI syntax retries during PR check polling; align `--repo` support (or explicit help/flag parity) across `delivery-cli.mjs` subcommands.

## Scope

1. **Review Ledger `maxPackets` Sizing & Extension Support (`review-spend.mjs`, `review-candidate.mjs`, `delivery-policy.mjs`):**
   - Raise or make configurable the default `maxPackets` headroom for 2-round multi-packet reviews and allow signed `review-budget-extension` grants to extend `maxPackets` cleanly alongside `maxReviews`/`maxChangeTokens`, keeping fail-closed cryptographic ledger/extension verification intact.
   - Fix `resolveDeliveryPolicy()` in `delivery-policy.mjs` so `policy.lowTouch` is populated cleanly and `delivery-cli.mjs brief-continue` validates token-mode briefs without falling back to legacy USD checks.
   - Keep dual copies of shared scripts between `openspec-delivery` and `autonomous-implementation-review` byte-identical and within the 50-file Hermes package cap.
2. **Deterministic Direct-CLI Admission & Cross-OS Discovery (`review-direct-adapters.mjs`, `detect-agents.mjs`):**
   - Stabilize `environmentRootsSha256` calculation so benign `PATH` ordering differences between Driver and Supervisor shells do not invalidate legitimate `--admit` receipts while still pinning actual resolved tool/config/runtime roots fail-closed.
   - Teach `detect-agents.mjs` to discover Windows `.ps1`/`.cmd`/`.bat` shims (e.g., `openspec.cmd` / `openspec.ps1`) on `win32` without weakening executable validation.
3. **Read-Only `agy` Review Containment & `pr-watch` Ergonomics (`delivery-cli.mjs`, reviewer docs/scripts):**
   - Support or align `--repo` option handling and subcommand `--help` accuracy in `delivery-cli.mjs pr-watch`.
   - Document and/or wire `--settings` `command(*)` denial for static-only `agy --print --mode plan` delta reviews so cross-family reviews stay strictly read-only and complete in seconds instead of running redundant test suites.
4. **Tests & Synchronized Mechanical Companions:**
   - Add targeted unit tests in `tests/low-touch-review.test.mjs`, `tests/low-touch-delivery.test.mjs`, `tests/review-direct.test.mjs`, `tests/agent-setup.test.mjs`, and `tests/pr-watch.test.mjs`.
   - Synchronize `.claude-plugin/marketplace.json`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, and affected `docs/` guides in the same change.

## Hard Invariants

- **Zero weakening of security, custody, or budget fail-closed guards:** Review ledger signatures, extension-grant verification, `environmentRootsSha256` root pinning, and executable trust verification must remain strictly fail-closed.
- **50-file Hermes package cap & byte-identity:** `openspec-delivery` and `autonomous-implementation-review` stay `<= 50` files (`autonomous-implementation-review` currently at 50/50—edit existing files in place, do not add new files), shared scripts remain byte-identical, and Hermes `skills-guard` produces `addedFindings: 0`.
- **Public-repo hygiene:** Keep all tracked files free of machine-local paths, usernames, and private host configs.

## Non-Goals

- CI workflow deduplication or `scripts/check-skill-security.py` `HERMES_SOURCE` `sys.path` fix (split into [[ci-efficiency-and-security-scanner-reliability-01m92hftve4qtptd0c239q9d3n]]).
- `wiki-delivery-sync` Windows 8.3 `scaffold.mjs` canonicalization or offline `doctor` reporting (split into [[wiki-delivery-sync-windows-and-doctor-reliability-01m92hfvyddzkjtesx1hrhjrhw]]).
- Fixing the 136 pre-existing legacy Windows + 1 macOS test-suite portability failures or graduating `windows-latest`/`macos-latest` from `--portable` to full `npm test` (tracked in [[legacy-test-suite-windows-macos-portability-01m90qxq5yq8qrjmskk1g3w1m9]]).
- Modifying Orca or Herdr native Windows terminal adapters (tracked in [[windows-orca-adapter-and-live-verification-01m8y72ya7g5ej3t28ar4dshby]], [[herdr-windows-powershell-support-01m8y5q7s0gnf7ytnebb7s1qn1]], and [[windows-herdr-test-agent-execution-01m8yc5n3frvvdy7ydxs1szwx0]]).

## Done Looks Like

- Multi-packet 2-round reviews do not prematurely hit a hard unextensible `maxPackets: 10` wall; `delivery-cli.mjs brief-continue` passes on token-mode briefs; Supervisor `--admit` accepts Driver exports across benign `PATH`-order differences.
- `detect-agents.mjs` detects Windows `.cmd`/`.ps1` shims (including `openspec`), and `delivery-cli.mjs pr-watch` flag ergonomics + read-only `agy` delta containment are tested and documented.
- All repository gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`) pass with zero new Hermes `skills-guard` or Opengrep findings.

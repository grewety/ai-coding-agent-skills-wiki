---
title: Change Brief — Wiki Delivery-Sync Windows 8.3 Path and Offline Doctor Reliability
type: brief
project: ai-coding-agent-skills
slug: wiki-delivery-sync-windows-and-doctor-reliability
change_id: wiki-delivery-sync-windows-and-doctor-reliability-01m92hfvyddzkjtesx1hrhjrhw
github_issue: 199
prs: "206, 207"
lane: shipped
status: shipped
stage: archiving
worktree_head: 26a6881
next_action: "Merge archive PR #207 after 3-OS CI passes, retire worktree/worker, and brief-ship"
priority: 10
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync, skills/delivery-operations/AGENTS.md, packages/delivery-wiki-cli, openspec/specs/delivery-wiki, CHANGELOG.md, docs/delivery-operations.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, README.md, AGENTS.md, .claude-plugin/marketplace.json, tests/delivery-operations.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/release-notes.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: delivery-wiki
updated: 2026-12-05
shipped_date: 2026-12-05
shipped_commit: b7b3cbf
receipt_sha256: none
summary: "Canonicalized Windows 8.3 short paths with mount-point refusal in scaffold.mjs, replaced offline gh false warnings with offline-skipped reporting and --online help parity, fixed category AGENTS.md readiness-lint overlap, and synced wiki runtime."
---

# Change Brief: Wiki Delivery-Sync Windows 8.3 Path and Offline Doctor Reliability

## Goal

Fix the two remaining native-Windows and preflight-ergonomics reliability defects in `wiki-delivery-sync` and `@grewety/delivery-wiki`—canonicalizing Windows 8.3 short paths in `scaffold.mjs` `inspectBoundRepository()` via `realpathSync.native(...)`, and replacing the false-alarm offline `gh unavailable or unauthenticated (not requested)` warning in `wiki.mjs doctor` with truthful offline-skipped reporting plus `--online` `--help` parity—so Windows bindings and offline preflight checks behave predictably without false alarms.

*(Supersedes `wiki-doctor-offline-gh-warning-01m8y8hy5brj3whfvc83bgc70x` [removed via delete-on-supersede; preserved in Git history] and splits the `wiki-delivery-sync` reliability work out of [[delivery-speed-ci-and-review-reliability-01m92f85zz6rpfzeq1rfh8yb6g]] so it executes in parallel with CI, review-reliability, and Windows Orca briefs.)*

## Empirical Baseline

1. **Windows 8.3 short-path canonicalization gap in `scaffold.mjs` (`inspectBoundRepository()`):**
   - Flagged as non-blocking during Wave 1 cross-family review: `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs` `inspectBoundRepository()` still calls `realpathSync(...)` instead of `realpathSync.native(...)`, which can reject a bound target repository passed via a Windows 8.3 short path (`RUNNER~1` / `USERS~1`) as `"checkout identity unavailable"` when compared against `git rev-parse --show-toplevel`.
2. **False-alarm offline `gh` warning and `--help` omission in `wiki.mjs doctor`:**
   - Running `node scripts/wiki.mjs doctor` without `--online` intentionally skips `gh auth status`, yet emits `[WARN] gh: gh unavailable or unauthenticated (not requested)`, misleading operators into debugging healthy GitHub CLI authentication.
   - `node scripts/wiki.mjs doctor --help` and `reconcile --help` should consistently document `[--online]` matching top-level `--help`.
3. **False readiness-lint skill-overlap warnings on category `skills/<domain>/AGENTS.md` companions (`wiki-overlap.mjs`):**
   - `extractSkillPackage()` matches `skills/delivery-operations/AGENTS.md` (a file declared in `PROJECT.md` `parallel_companions`, not a skill directory), causing `lintNextBriefs()` to emit false `unsequenced scope overlap at skills/delivery-operations/AGENTS.md` warnings across disjoint parallel `delivery-operations` briefs (`wiki-delivery-sync` vs. `release-train-supervisor`) even though `overlap-check` passes cleanly.

## Scope

1. **Windows 8.3 Short-Path Canonicalization (`skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs`):**
   - Switch `inspectBoundRepository()` from `realpathSync(...)` to `realpathSync.native(...)` (matching `verifyRoot()` and `lib.mjs` `sameNativePath()`), preserving fail-closed symlink/junction refusal (`assertUnlinkedPath()`) and checkout-identity verification.
2. **Accurate Offline `gh` Reporting, `--help` Parity & Readiness-Lint Companion Fix (`wiki.mjs`, `wiki-overlap.mjs`):**
   - Separate the offline-skipped branch (`!options.online`) from real `gh auth status` failures in `doctor()`, emitting an accurate non-alarming offline-skipped status/message pointing to `--online` (never claiming `gh unavailable or unauthenticated` when `gh` was not invoked).
   - Preserve `[OK]` and real `[WARN]` failure behavior when `--online` is passed.
   - Ensure `subcommandHelp.doctor` and `subcommandHelp.reconcile` document `[--online]` cleanly.
   - Fix `extractSkillPackage()` / `lintNextBriefs()` in `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs` so category-level files such as `skills/<domain>/AGENTS.md` (or declared `parallel_companions`) are not misclassified as skill package directories during readiness linting.
3. **Synchronized Packaging, Spec, Tests & Mechanical Companions:**
   - Sync `packages/delivery-wiki-cli` (`package.json` version bump + synchronized runtime files), `skills/delivery-operations/wiki-delivery-sync/SKILL.md` & `scripts/scaffold.mjs` `skillVersion`, `openspec/specs/delivery-wiki/spec.md`, `CHANGELOG.md`, `.claude-plugin/marketplace.json`, and affected docs.
   - Add targeted unit tests in `tests/delivery-operations.test.mjs`, `tests/wiki-bootstrap-installers.test.mjs`, `tests/delivery-operations-wave-train.mjs`, `tests/release-notes.test.mjs`, `tests/claude-packaging.test.mjs`, and `tests/well-known-skills.test.mjs`.
   - **Companion wiki closeout (separate repository `ai-coding-agent-skills-wiki`):** Once shipped, sync the updated `wiki-delivery-sync` runtime scripts and align `scripts/wiki.test.mjs`.

## Hard Invariants

- **Offline-by-default preflight:** `wiki.mjs doctor` without `--online` MUST NOT spawn `gh` or make network calls; `doctor --online` MUST continue surfacing real `gh` failures loudly.
- **Fail-closed custody preserved:** `assertUnlinkedPath()`, canonical checkout verification, and private binding checks remain strictly fail-closed on Linux, macOS, and Windows.
- **Single canonical runtime & package limits:** `skills/delivery-operations/wiki-delivery-sync/scripts/` stays the sole canonical source synchronized with `packages/delivery-wiki-cli/` and starter ZIPs, with `addedFindings: 0` under Hermes `skills-guard`.
- **Public-repo hygiene:** Keep all tracked files free of machine-local paths, usernames, and private host configs.

## Non-Goals

- Changing `doctor` to default to `--online`.
- Modifying `release-train-supervisor`, `openspec-delivery`, `autonomous-implementation-review`, or `.github/workflows/ci.yml`.

## Done Looks Like

- `scaffold.mjs` `inspectBoundRepository()` canonicalizes paths with `realpathSync.native(...)` cleanly on Windows 8.3 short paths while preserving symlink/junction rejection.
- `node scripts/wiki.mjs doctor` (offline) reports a clear offline-skipped `gh` check pointing to `--online` (never `gh unavailable or unauthenticated`), while `doctor --online` verifies live `gh auth status` and surfaces failures accurately.
- `packages/delivery-wiki-cli`, `CHANGELOG.md`, `tests/release-notes.test.mjs`, and all packaging companions stay in sync, and all repository gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`) pass cleanly.

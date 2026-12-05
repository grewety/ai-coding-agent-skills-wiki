---
title: Change Brief — Cross-OS Reliability, Multi-OS CI, and Parallel Multi-Operator Git Architecture
type: brief
project: ai-coding-agent-skills
slug: cross-os-reliability-and-parallel-multi-operator-git
change_id: cross-os-reliability-and-parallel-multi-operator-git-01m8y9jkqq5ex031d0gff059ed
github_issue: 194
prs: "#195, #196"
lane: shipped
status: shipped
stage: pr-remediating-k1
worktree_head: 71293ddf
next_action: "Fixing scripts/installers/install.ps1 (-TotalCount 1, Operator K1) + scaffold.mjs/bootstrap.mjs Windows 8.3 realpathSync.native canonicalization"
depends_on: none
scope_paths: .github/workflows/ci.yml, .github/AGENTS.md, .gitattributes, scripts/install-local-skills.mjs, scripts/installers/install.ps1, skills/software-development/openspec-delivery, skills/software-development/AGENTS.md, skills/delivery-operations/wiki-delivery-sync, skills/delivery-operations/release-train-supervisor, skills/delivery-operations/AGENTS.md, packages/delivery-wiki-cli, openspec/specs/delivery-wiki, openspec/specs/release-train-supervision, docs/delivery-operations.md, docs/openspec-installation.md, docs/claude-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, docs/openspec-operator-runbook.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, tests/test-shards.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/documentation.test.mjs, tests/publishing.test.mjs, tests/local-profile-installation.test.mjs, tests/local-update-integration.mjs, tests/native-installation.test.mjs, CHANGELOG.md, tests/release-notes.test.mjs
scope_specs: delivery-wiki, release-train-supervision
updated: 2026-12-05
shipped_date: 2026-12-05
shipped_commit: 90a35e3c0741d5c5f80ad05755d03d6456861581
receipt_sha256: none
summary: "3-OS CI matrix, .gitattributes LF determinism, Windows freeze/wave-train/8.3/install.ps1 fixes, and multi-operator reconcile/overlap-check (wiki-delivery-sync 1.8.0)"
---

# Change Brief: Cross-OS Reliability, Multi-OS CI, and Parallel Multi-Operator Git Architecture

## Goal

Make the delivery-operations and OpenSpec release-train architecture genuinely reliable across **Linux, macOS, and Windows** and safe for **multiple operators working in parallel on different machines and runtimes** without disturbing each other's progress, worktrees, Git state, or reconciliation checks.

## Empirical Gaps Found (Cross-OS & Multi-Operator Audit, 2026-12-03)

Auditing both `grewety/ai-coding-agent-skills` and `grewety/ai-coding-agent-skills-wiki` showed that fixing Orca and Herdr Windows adapters alone is **not sufficient** to achieve reliable multi-OS, multi-operator parallel development:

1. **Linux-only CI & missing line-ending normalization allow silent cross-OS regressions:**
   - `.github/workflows/ci.yml` (`Verify skills`) runs only on `ubuntu-latest` (and companion wiki `.github/workflows/wiki-check.yml` also runs only on `ubuntu-latest`). Windows and macOS breakages merge undetected (demonstrated by `orca-driver-adapter.mjs` failing unit tests on `win32` and 6 Windows failures in wiki `scripts/wiki.test.mjs`).
   - No repository `.gitattributes` enforces deterministic LF line endings (`* text=auto eol=lf`), risking CRLF drift on Windows that breaks shell scripts (`.githooks/pre-commit`) and raw-byte SHA-256 parity checks in `starterFiles()`, `runtime-manifest.json`, and `tests/well-known-skills.test.mjs`.
   - `tests/test-shards.mjs` isolates `HOME`, `TMPDIR`, `GIT_CONFIG_NOSYSTEM=1`, and `GIT_CONFIG_GLOBAL` only on `process.platform === "linux"`, leaving macOS and Windows test runs exposed to host Git settings (`core.autocrlf`, `commit.gpgsign`, global hooks).
2. **Confirmed native-Windows runtime bugs in core delivery-operations scripts:**
   - `skills/software-development/openspec-delivery` (`change-guard.mjs` / `delivery-cli.mjs`) compares native `path.relative()` backslash paths (`openspec\changes\...\proposal.md`) against POSIX-slash `planning-inventory.json` / `validation.json` keys on `win32`, causing `delivery-cli.mjs proposal` to fail closed with `NATIVE_VALIDATION_PENDING` even after native strict and metadata validation pass (live-verified on 2026-12-03 during `#194` Phase 1).
   - `skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs` (`syncDirectory()`, lines 117–121) executes `openSync(directory, "r")` + `fsyncSync(dir)`, which throws `EISDIR`/`EPERM` on `win32`—breaking every Wave-Train `claimWave()` and `settleWave()` call on Windows.
   - `skills/delivery-operations/release-train-supervisor/scripts/handover-write.mjs` (`publish()`, line 148) calls bare `renameSync(temporary, filename)` without Windows `EPERM`/`EBUSY`/`EACCES` retry (unlike `lib.mjs` and `agent-configuration.mjs`), risking transient failures under Windows Defender or file indexers.
   - `skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs` (`moveFile()`, line 173) calls bare `renameSync(from, to)` for untracked files instead of `renameWithRetry()`.
   - `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs` (`verifyRoot()`, `verifyBoundRepository()`) and `wiki.mjs` (`verifyRegisteredWorktree()`) rely on case-sensitive string equality against `git rev-parse` / `gitdir` paths, which is fragile on Windows drive-letter casing (`c:\` vs `C:\`) and forward-slash Git pointers.
   - `scripts/install-local-skills.mjs` hardcodes Hermes default home to `~/.hermes` even on Windows (where Hermes actually uses `%LOCALAPPDATA%\Hermes`), supports only `hermes`, `claude-code`, and `codex`—omitting Antigravity (`~/.gemini/config/skills`) and Grok (`~/.grok/skills` / `~/.claude/skills` awareness)—and refuses bundled skill collisions (such as Hermes's bundled `test-driven-development`) without hinting `--update`.
   - **Preflight & hygiene false-failure gaps observed on fresh Windows hosts:**
     - `wiki.mjs doctor` omits `git config user.name` / `user.email` and target-repo `node_modules` checks, causing fresh hosts to fail mid-commit or mid-install instead of during startup preflight.
     - `scaffold.mjs` (`verifyBoundRepository()`) collapses `EPERM`/`EACCES` sandbox denials into boolean `false`, causing `wiki.mjs reconcile` to misreport sandboxed checkout access blocks as `repository identity mismatch`.
     - `wiki-check.mjs` `home-path`, `users-path`, and `mount-path` regexes lack a leading path boundary (`(?<![A-Za-z0-9._-])`), causing slash-separated English prose around `home` or `Users` to trigger false-positive pre-commit hygiene failures.
     - `wiki-check.mjs` / `wiki.mjs doctor` do not perform early brief-readiness lint on `briefs/next/` (such as verifying declared `scope_paths` exist in `$REPO_ROOT` or flagging unsequenced `next/` pairs that declare `depends_on: none` while colliding on skill package or capability spec), allowing brief readiness defects to survive until manual audit or dispatch time.
3. **Single-operator assumptions in `wiki.mjs reconcile` and `overlap-check` break multi-operator, multi-machine parallel Git workflows:**
   - **Local worktree false drift:** `wiki.mjs reconcile` validates every brief in `projects/<name>/briefs/now/` against the current machine's `git worktree list`. When Operator A on Linux pushes an active brief with `worktree_head` to shared wiki `main`, Operator B on Windows immediately fails `reconcile` with `missing_worktree` drift (and any local worktree not in `briefs/now/` fails with `orphan_worktree`).
   - **Global GitHub set-equality false drift (`reconcile --online`):** `wiki.mjs` compares **all** open issues and **all** open PRs in the entire repository against `briefs/now/` using exact set equality (`sameSet(expectedIssues, issues)` and `sameSet(expectedPulls, pulls)`). Any concurrent operator's open issue/PR, community issue, or automated PR causes every operator's `reconcile --online` to fail with `github drift`.
   - **No cross-machine claim/overlap visibility:** `overlap-check` inspects only local `briefs/` on the current wiki checkout, giving operators on separate machines no lightweight check against remote open PRs or active branches before editing overlapping paths.
4. **Undocumented single-clone vs. multi-clone boundary for parallel runtime testing:**
   - Shared-clone linked worktrees work well for disjoint changes under one Supervisor, but running two runtimes simultaneously (such as Orca + Herdr on Windows) against the same clone and wiki checkout shares `.git/worktrees/` (causing `orphan_worktree` noise and NTFS `.git/*.lock` contention) and cannot check out the same branch in two worktrees for A/B testing.

## Relationship to Existing Briefs

- **Supersedes and expands** the narrower superseded candidate `multi-operator-reconcile-and-ticket-sync-01m8y79d532knt17qt9msxd44y` (removed via delete-on-supersede; preserved in Git history), moving multi-operator parallel Git coordination from "deferred/parked" to a first-class architectural capability alongside multi-OS CI and Windows runtime reliability.
- **Execution sequence (1 of 3):** Runs first (`depends_on: none`) before [[windows-orca-adapter-and-live-verification-01m8y72ya7g5ej3t28ar4dshby]] (2 of 3) and [[herdr-windows-powershell-support-01m8y5q7s0gnf7ytnebb7s1qn1]] (3 of 3), so multi-OS CI (`ubuntu-latest`, `macos-latest`, `windows-latest`) and Windows core script fixes guard both subsequent runtime PRs automatically.

## Scope

1. **Cross-OS CI Matrix, Line-Ending Determinism & Portable Test Isolation:**
   - Add a `macos-latest` and `windows-latest` CI verification matrix alongside `ubuntu-latest` in `.github/workflows/ci.yml` (keeping Linux sharded fast path and running portable verification on macOS/Windows with `core.longpaths=true` and `core.autocrlf=false`).
   - Add `.gitattributes` enforcing LF line endings (`* text=auto eol=lf`) for source, scripts, Markdown, JSON, and hooks so byte-exact packaging and SHA-256 manifest checks are identical across Linux, macOS, and Windows.
   - Update `tests/test-shards.mjs` so non-Linux (`darwin` and `win32`) runs also execute with isolated neutral Git configuration (`GIT_CONFIG_NOSYSTEM=1`, empty `GIT_CONFIG_GLOBAL`) and private scratch homes rather than inheriting host Git defaults.
2. **Native-Windows Fixes in Core Delivery & Supervision Scripts:**
   - Fix `skills/software-development/openspec-delivery` (`change-guard.mjs` / `delivery-cli.mjs`) to normalize `win32` relative planning/workspace paths to POSIX forward slashes when matching `planning-inventory.json` and `validation.json` keys so native Windows `delivery-cli.mjs proposal` freeze succeeds cleanly (with deterministic `win32` unit/fixture regression tests and synchronized `openspec-mechanical-companions` updates).
   - Fix `skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs` `syncDirectory()` to handle `win32` cleanly (where directory `openSync(..., "r")` + `fsyncSync` is unsupported) while preserving POSIX directory fsync on Linux/macOS and atomic hard-link `claimWave()`/`settleWave()` semantics on all three OSes.
   - Add bounded Windows `EPERM`/`EBUSY`/`EACCES` rename retry to `handover-write.mjs` `publish()` and `wiki-delivery-sync/scripts/lib.mjs` `moveFile()`.
   - Normalize canonical path comparisons on `win32` (drive-letter case and separator normalization while preserving strict symlink/junction refusal) in `scaffold.mjs` (`verifyRoot`, `verifyBoundRepository`) and `wiki.mjs` (`verifyRegisteredWorktree`, `discoverWorktrees`), and distinguish `EPERM`/`EACCES` access/sandbox blocks from genuine remote URL identity mismatches in `reconcile` diagnostics.
   - Add fresh-host preflight checks to `wiki.mjs doctor` (warn/fail when `git config user.name` or `user.email` is unset, and warn when a bound target repository declares `package.json` dependencies without `node_modules/`) plus an optional read-only pre-dispatch brief-readiness lint (in `doctor` / `wave-plan`) that warns when `briefs/next/` entries declare `scope_paths` absent from `$REPO_ROOT` (beyond new-file parent directories) or when two `next/` briefs declare `depends_on: none` while colliding on `skill_overlap` or `spec_overlap`.
   - Add a leading boundary (`(?<![A-Za-z0-9._-])`) to `home-path`, `mount-path`, and `users-path` in `wiki-check.mjs` so real absolute paths fail closed while slash-separated prose never causes false-positive pre-commit failures.
   - Update `scripts/install-local-skills.mjs` to auto-detect `%LOCALAPPDATA%\Hermes` on `win32` (falling back to `~/.hermes` when present), add first-class `agy` (`~/.gemini/config/skills`) and `grok` (`~/.grok/skills`, documenting its shared `~/.claude/skills` discovery without forced duplication) client targets with existing backup/collision guards, emit an explicit `--update` backup-preserving hint on package collisions, and update `docs/openspec-installation.md` / `tests/local-profile-installation.test.mjs`.
3. **Multi-Operator, Multi-Machine Parallel Git Architecture (`wiki-delivery-sync` & `openspec/specs/delivery-wiki`):**
   - **Scoped `reconcile` (local + online):**
     - Support `--change-id <id>` and/or optional public operator scoping (`owner: <github-handle>` in brief frontmatter + `--owner <handle>` / `WIKI_OPERATOR` override) so local worktree verification (`worktree_head`, `missing_worktree`) applies strictly to the local operator's active worktrees while remote teammates' active briefs remain visible in `view`, `recap`, and `overlap-check` without false `missing_worktree` drift.
     - Fix `reconcile --online` so it verifies the state/head of declared `github_issue` and `prs` references for active briefs (and reports unlinked open PRs touching claimed `change/<id>` branches) instead of failing on unrelated open repository issues or teammates' PRs via global set equality.
   - **Parallel Git Sync & Remote Overlap Preflight:**
     - Formalize and document the multi-operator Git workflow across both product repos and shared delivery wikis:
       - Per-change linked worktrees (`change/<change_id>` with ULID) + clean primary `main` + deterministic `parallel_companions` rebase playbook for product repositories.
       - Conflict-free wiki synchronization: pull-rebase before lane mutations, optional per-change wiki branches for in-flight `briefs/now/` (keeping `main` clean with `next/` + `shipped/YYYY-MM/`), and GitHub Issues/PRs as the shared live-claim signal.
     - Extend `wiki.mjs overlap-check` with optional `--online` remote-PR/branch inspection (read-only) to warn/block when an open remote PR already modifies files overlapping a candidate brief's `scope_paths` before a second operator starts editing on another machine.
   - **Multi-Runtime Local Isolation Guidance:**
     - Document the clear local topology rule in `docs/delivery-operations.md` and `skills/delivery-operations/release-train-supervisor`: use **one local clone + linked worktrees** for disjoint parallel feature changes under one Supervisor, and **separate local clones + isolated `OPENSPEC_DELIVERY_RECORDS_ROOT` / `OPENSPEC_DELIVERY_CACHE_ROOT` (and scratch vaults)** when running multiple runtimes concurrently (e.g., Orca + Herdr on Windows) or A/B testing the same revision.
4. **Tests, Packaging & Companion Wiki Closeout:**
   - Add unit and cross-OS fixture tests covering: `wave-train.mjs` on `win32`, Windows `renameSync` retry in `handover-write.mjs` and `lib.mjs`, Windows drive-letter/path canonicalization and `EPERM` vs. identity-mismatch diagnostics in `scaffold.mjs`/`wiki.mjs`, `doctor` `git-identity`, `node_modules`, and pre-dispatch `briefs/next/` readiness lint (`scope_paths` + unsequenced `depends_on: none` overlaps), `wiki-check.mjs` leading-boundary prose vs. real-path hygiene tests, `install-local-skills.mjs` `--update` collision hint, multi-operator `reconcile` (local owner scoping, remote-owned `briefs/now/`, unrelated open GitHub issues/PRs not causing false drift), and `overlap-check` remote-PR overlap detection.
   - Synchronize `packages/delivery-wiki-cli`, `openspec/specs/delivery-wiki`, `openspec/specs/release-train-supervision`, `docs/delivery-operations.md`, and required `PROJECT.md` `parallel_companions`.
   - **Companion wiki closeout (separate repository `ai-coding-agent-skills-wiki`):** Sync updated `wiki-delivery-sync` runtime scripts, fix the 6 native-Windows failures in `scripts/wiki.test.mjs`, replace POSIX-only `sh` test/hook assumptions with direct `node scripts/wiki.mjs recap`, add `.gitattributes` + multi-OS matrix (`ubuntu-latest`, `macos-latest`, `windows-latest`) to `.github/workflows/wiki-check.yml`, and retire or close the superseded parked brief.

## Hard Invariants

- **Single mutable task authority:** Native OpenSpec `tasks.md` inside each target repository remains the sole mutable task authority; GitHub issues, PRs, and wiki briefs never become a second task list.
- **Fail-closed local safety preserved:** Default single-operator `reconcile` continues to fail closed on local `missing_worktree`, dirty primary checkout, symlink traversal, and mismatched `worktree_head`; multi-operator scoping never silences drift on the current operator's own active changes.
- **Offline-by-default CLI:** `wiki.mjs reconcile`, `doctor`, and `overlap-check` perform zero network calls unless `--online` is explicitly passed.
- **No central daemon or lock server:** All cross-operator and cross-OS coordination stays purely Git- and GitHub-native with zero external infrastructure.
- **Public-repo hygiene & packaging limits:** Never store hostnames, OS paths, or private usernames in tracked frontmatter (use public GitHub handles or branch/ticket references only). Keep all skill packages within Hermes 50-file limits and update all mechanical companions in the same change.

## Non-Goals

- Building a centralized lock service, database, or cloud daemon for operator coordination.
- Replacing Orca or Herdr runtime adapters (tracked separately in [[windows-orca-adapter-and-live-verification-01m8y72ya7g5ej3t28ar4dshby]] and [[herdr-windows-powershell-support-01m8y5q7s0gnf7ytnebb7s1qn1]]).
- Supporting legacy Windows PowerShell 5.1 / `cmd.exe` or case-insensitive colliding filenames inside the same Git tree.

## Done Looks Like

- GitHub Actions CI passes across `ubuntu-latest`, `macos-latest`, and `windows-latest` (`npm test` and `npm run build` green on all three operating systems), and `.gitattributes` keeps line endings deterministic across OSes.
- `wave-train.mjs` (`claimWave`/`settleWave`), `handover-write.mjs`, `lib.mjs`, `scaffold.mjs`, `wiki.mjs`, and `install-local-skills.mjs` (Windows `%LOCALAPPDATA%\Hermes` default + `agy`/`grok` targets) pass cleanly on native Windows, macOS, and Linux without POSIX-only directory fsync or path-casing failures.
- Two independent operators on different OSes/machines can run `reconcile` (offline and `--online`), `overlap-check`, `brief-move`, and `brief-ship` concurrently against the same remote repository and shared delivery wiki with zero false `missing_worktree` drift, zero false `github drift` from teammates' or unrelated open issues/PRs, and deterministic rebase conflict handling.
- All repository gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`) pass, with companion wiki closeout queued to sync scripts, Windows `wiki.test.mjs`, and multi-OS `wiki-check.yml`.

---
title: Change Brief — Clean Wiki Primary Checkout, Atomic Brief Commits & Off-Git Runtime Telemetry
type: brief
project: ai-coding-agent-skills
slug: clean-wiki-primary-checkout-and-atomic-brief-commits
change_id: clean-wiki-primary-checkout-and-atomic-brief-commits-01m951sw7r9x9ak67yhvdgh89b
github_issue: 265
prs: "267, 268"
lane: shipped
status: shipped
stage: pr-open
next_action: "Monitoring PR #267 CI/Aikido checks at 4dc4e537"
worktree_head: 4dc4e53796812438d23bc3027d2091901d820126
priority: 9
depends_on: pitfall-elimination-driver-adapters-and-worktree-hygiene-01m939ny8sb8zvnd4twt1a8fbw
scope_paths: skills/delivery-operations/wiki-delivery-sync, skills/delivery-operations/release-train-supervisor, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, .claude-plugin/marketplace.json, README.md, docs/claude-installation.md, docs/openspec-workflow.md, tests/delivery-operations.test.mjs, tests/delivery-operations-workflows.mjs, tests/delivery-operations-wave-train.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: delivery-wiki, release-train-supervision
updated: 2026-12-07
shipped_date: 2026-12-07
shipped_commit: 5ccbe00c0070c2bb11e234a752f5e474f3849632
receipt_sha256: none
summary: "Added atomic path-scoped --commit on wiki transitions, off-git private runtime telemetry, linked wiki worktree & clean-primary preflight, and Windows private-ACL test fixture isolation (PR #267 1550469, archived in PR #268 5ccbe00, Issue #265 closed)."
---

# Change Brief: Clean Wiki Primary Checkout, Atomic Brief Commits & Off-Git Runtime Telemetry

## Goal

Keep the primary operational wiki checkout permanently clean so parallel agents, Orca Desktop, IDE worktree launchers, and human collaborators can create linked Git worktrees or run concurrent multi-project Supervisors at any time—without introducing extra round trips, slowing down delivery, or weakening fail-closed custody.

## Problem Statement

Editing tracked `projects/<name>/briefs/now/<change_id>.md` files directly in the primary wiki working tree for intermediate runtime updates (`stage`, `worktree_head`, `prs`, `next_action`) leaves the primary checkout dirty between CI polls and Driver steps. Higher-level worktree guards (Orca Desktop, IDE/agent workspace branchers, and dirty-tree preflight checks) refuse to create new worktrees from a dirty checkout, blocking parallel work on the wiki repository.

Consolidates Wave 4 `wave-recap` findings (`wave-governance-observation-01m94acz00afrfm3a8xr2skmfj`, `wave-cli-error-01m94acz00zt07vqgykjwpw1qc`, `wave-ci-failure-01m94acz00ax1a2csvc4egmd95`, `wave-security-finding-01m94acz00ckhjzg6vtzgxkxxt`; the Wave 4 CI elevated-`TokenOwner` and strict-security-report issues were already resolved in `#222`/`#223`).

## Scope

1. **Atomic path-scoped `--commit` in `wiki-delivery-sync` (`scripts/wiki.mjs`):**
   - Add an opt-in `--commit` flag (with optional `--message <msg>` and safe default commit message) to `brief-new`, `brief-move`, `brief-ship`, and `log-new`.
   - Execute `git commit --only -- <exact-touched-paths>` inside the same command (`< 150ms`, zero extra round trips) after running `wiki-check` on the touched paths, guaranteeing the wiki tree never sits dirty after a durable transition and never sweeps unrelated edits.
   - Refuse `--commit` fail-closed if any of the target paths already has conflicting staged/unstaged mutations outside the requested operation.
2. **Separate high-churn runtime telemetry from tracked Git briefs (`$RECORDS_ROOT` + live `reconcile`):**
   - Keep tracked `briefs/now/<change_id>.md` mutations restricted to **durable lifecycle transitions** (claiming into `now/` with `github_issue` bound, lane moves, and `brief-ship` — typically 2 Git touches per change instead of 8–10).
   - Store high-frequency ephemeral telemetry (`worktree_head`, intermediate PR pushes, CI check progress, active Orca/Herdr run handles, `next_action` progress notes) in private untracked `$RECORDS_ROOT/changes/<change_id>/runtime-state.json` (written via descriptor-confined atomic `record-io.mjs`), and surface it in `node scripts/wiki.mjs view` and `reconcile --online` alongside live Git/GitHub state without dirtying tracked wiki files.
3. **Clean-primary / linked-worktree wiki workflow & fail-closed wave-startup guard (`wiki-delivery-sync` & `release-train-supervisor` docs + preflight):**
   - Document and support running parallel wiki mutations in a linked Git worktree of the wiki repo (leaving the primary wiki checkout permanently clean as a `main` mirror, matching the target-repository model).
   - Ensure `wiki.mjs doctor` and `reconcile` recognize linked wiki worktrees cleanly (using `git rev-parse --git-common-dir` / `--show-toplevel`) without false-failing on `extensions.worktreeConfig` or reciprocal pointer checks.
   - Add a fail-closed clean-primary-checkout preflight to `wiki.mjs reconcile` and `wiki.mjs wave-plan` that verifies `git status --porcelain` is empty in **both** the target product repository's primary `main` checkout and the operational wiki's primary checkout (and flags stale/orphaned worktrees) before allowing a new wave to claim or dispatch.
4. **Windows private-ACL test-fixture isolation (`tests/delivery-operations.test.mjs`, `tests/delivery-operations-wave-train.mjs`):**
   - On Windows developer hosts where local sandbox tools (such as Codex AppContainer/restricted sandbox SIDs) add extra Allow ACEs to `%TEMP%`, `mkdtemp(path.join(tmpdir(), ...))` inherits those non-owner ACEs and causes `verifyPrivateDirectory` tests to false-fail (`Windows directory custody is unverified`). Add a deterministic Windows test-fixture helper that locks temporary test `records` directories to owner + `SYSTEM` + `Administrators` (inheritance disabled) so tests are immune to host `%TEMP%` ACL pollution without weakening production `verifyPrivateDirectory` checks.

## Hard Invariants

- Preserve fail-closed Git custody (`git commit --only`, symlink/reparse refusal, private `$RECORDS_ROOT` ACL checks, no unverified auto-push unless explicitly passed).
- Never bypass `wiki-check --strict` or weaken Obsidian Dataview frontmatter invariants.
- Keep `wiki-delivery-sync` and `release-train-supervisor` within Hermes `skills-guard` packaging limits (`<= 50` files, `verdict: safe`, `addedFindings: 0`) and keep tracked files free of machine-local paths.
- Keep `openspec/specs/delivery-wiki/spec.md` and `openspec/specs/release-train-supervision/spec.md` coherent and strictly valid.

## Non-Goals

- Weakening or disabling Orca/IDE dirty-tree safety guards.
- Auto-pushing to `origin/main` without explicit caller authorization.
- Replacing OpenSpec `tasks.md` in target product repositories.

## Done Looks Like

- `wiki.mjs brief-new`, `brief-move`, `brief-ship`, and `log-new` support atomic `--commit` (`git commit --only`) with deterministic cross-OS tests proving unrelated dirty files are never swept and the checkout is clean immediately after each transition.
- Ephemeral runtime progress (`worktree_head`, CI/PR status, active run handles) writes to private `$RECORDS_ROOT/changes/<change_id>/runtime-state.json` and merges cleanly into `wiki.mjs view` / `reconcile`, reducing tracked wiki edits to durable lane transitions only.
- Linked Git worktrees of the wiki repo pass `wiki.mjs doctor`, `wiki.mjs reconcile`, and `wiki-check.mjs --strict`, enabling parallel wiki work with zero dirty-primary collisions.
- `wiki.mjs reconcile` and `wiki.mjs wave-plan` fail closed with an actionable diagnostic whenever either the product primary `main` checkout or the wiki primary checkout has uncommitted or untracked changes before a wave starts.

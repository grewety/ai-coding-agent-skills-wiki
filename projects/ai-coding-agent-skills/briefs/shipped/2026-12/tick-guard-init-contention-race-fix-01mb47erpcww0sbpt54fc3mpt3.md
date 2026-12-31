---
title: "Change Brief — Fix concurrent tick.guard initialization race in acquireTick and Windows EBUSY cleanup"
type: brief
project: ai-coding-agent-skills
slug: tick-guard-init-contention-race-fix
change_id: tick-guard-init-contention-race-fix-01mb47erpcww0sbpt54fc3mpt3
github_issue: "1270"
track: loop-improvement
priority: 9
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/runner-tick.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-wrapper.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, openspec/specs/release-train-pipeline/spec.md, tests/wave-train-runner-tick.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/claude-installation.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-workflow.md
scope_specs: release-train-pipeline
lane: shipped
status: shipped
stage: merged-awaiting-archive
prs: "1272, 1274"
next_action: "Verify main CI on 0c0526d0, then archive via Archive PR and brief-ship (#1270)"
worktree_head: 0c0526d0aa72b88ee7bd67657f5ad1e756658556
updated: 2026-12-31
brief_review_status: approved
brief_review_by: codex/gpt-6.3-astra
brief_review_at: 2026-12-31
brief_review_sha256: b566f222171b111e879350c8e7b8e436e17bdf0fe8119b2b6dfe5c35c1699baa
brief_review_family: openai
brief_review_2_status: approved
brief_review_2_by: agy/gemini-4-neon-high
brief_review_2_at: 2026-12-31
brief_review_2_sha256: b566f222171b111e879350c8e7b8e436e17bdf0fe8119b2b6dfe5c35c1699baa
brief_review_2_family: google
shipped_date: 2026-12-31
shipped_commit: 0c0526d0aa72b88ee7bd67657f5ad1e756658556
review_gates_required: none
receipt_sha256: none
summary: "Serialized cold-root tick.guard initialization in acquireTick/prepareGuard (#185) and hardened Windows scratch() teardown (#193)"
---

# Change Brief: Fix concurrent `tick.guard` initialization race in `acquireTick` & Windows `EBUSY` cleanup

> **Measured Triggers (Waves 57–59):**
> 1. **`#185` (`tick.guard` init race):** Observed on Linux, macOS (`PR #1249`, `PR #1266` `run 52864138727`, `main` `52868882008` `job 163669082692`), and Windows (`main` `52862941841` `job 163648981345`) in `tests/wave-train-runner-tick.test.mjs`: when concurrent processes call `acquireTick` on a fresh `recordsRoot` lacking `tick.guard`, `save(guard, { version: 1 })` (`runner-tick.mjs:113`) races inside `publishBytes` (`record-io.mjs`) and throws `Expected a confined regular file` / `Redirected or missing directory` instead of `EEXIST`, or `record(guard)` observes a transient `null` during concurrent publication.
> 2. **`#193` (Windows `EBUSY` cleanup):** Observed on Windows CI (`PR #1264`, `main` `52862941841` `job 163648981345`): `tests/wave-train-runner-tick.test.mjs` `scratch()` cleanup (`fs.rmSync(root, { force: true, recursive: true, maxRetries: 5 })`) fails with `EBUSY: resource busy or locked, rmdir ...` while Windows job-object child handles finish draining.

## Goal

1. Make initial creation and validation of `<name>.guard` in `acquireTick` (`skills/delivery-operations/release-train-supervisor/scripts/runner-tick.mjs`) race-safe under arbitrary concurrent process contention across Linux, macOS, and Windows without weakening `record-io.mjs` confinement or `tick.guard` validation.
2. Harden `scratch()` teardown in `tests/wave-train-runner-tick.test.mjs` against transient Windows `EBUSY`/`EPERM`/`ENOTEMPTY` directory-lock delays while child handles drain.

## Scope

- Update `acquireTick` in `skills/delivery-operations/release-train-supervisor/scripts/runner-tick.mjs` (currently `899/900` lines, `41,474 B`), extracting guard-init/contention helpers into `skills/delivery-operations/release-train-supervisor/scripts/runner-wrapper.mjs` (`497` lines, already owns `record()`/`save()`) so both scripts stay well below `<= 900` lines / `<= 50,000` bytes without packing lines (`release-train-supervisor` stays `50/50` files):
  - Handle concurrent `publishBytes` `nlink > 1` (`Expected a confined regular file`) / `Redirected or missing directory` / `EEXIST` creation races and transient `record(guard) == null` turnover via bounded retry/re-check while strictly preserving `record(guard)?.version === 1` validation.
  - Keep `openspec/specs/release-train-pipeline/spec.md` (`39,887 B < 45,000 B`) concise and updated under `Reconcile one bounded tick` for cold-root guard initialization contention.
- Update `tests/wave-train-runner-tick.test.mjs` to:
  - Harden `scratch()` `t.after` cleanup with bounded transient `EBUSY`/`EPERM`/`ENOTEMPTY` retry/backoff for Windows job-handle drain (`#193`), retaining a positive `maxRetries` option on every `rmSync(..., { recursive: true })` call so `scripts/recursive-cleanup-check.mjs` passes.
  - Add a deterministic cold-root multi-process contention regression test stressing simultaneous `acquireTick` calls without pre-creating `tick.guard` (`#185`), asserting **exactly one** successful owner while held, all other contenders returning `null` (`busy`) without uncaught exceptions, and successful reacquisition after release.
- Include `release-train-supervisor` skill version bump and root-approved mechanical companions per root `AGENTS.md`.

## Hard Invariants

- Do **not** use direct `O_CREAT | O_EXCL` empty-file creation on `<name>.guard`, never weaken `record-io.mjs` symlink/confinement or `record()`'s refusal of persistent `nlink > 1` hard links (`result reader never ingests or unlinks an outstanding hard link`), and never allow an invalid/corrupted `tick.guard` to pass `record(guard)?.version === 1`.
- Never swallow real non-transient test cleanup errors, omit positive `maxRetries` on recursive `rmSync`, or weaken Windows job-object draining assertions in `#193`.
- Preserve `<= 900` lines / `<= 50,000` bytes per script (`runner-tick.mjs`, `runner-wrapper.mjs`), `<= 50` files in `release-train-supervisor`, and `<= 45,000` bytes in `openspec/specs/release-train-pipeline/spec.md`.

## Non-Goals

- Changing `tick.lock` acquisition or release locking semantics.

## Done Looks Like

- Cold-root multi-contender `acquireTick` tests assert exactly one owner while held, clean `busy` returns for all other contenders, and successful reacquisition after release; Windows `scratch()` job-drain teardowns pass deterministically with zero `Expected a confined regular file` or `EBUSY` crashes across Linux, macOS, and Windows, and all repository verification gates pass.

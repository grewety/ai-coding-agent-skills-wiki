---
title: Change Brief — 4x Test Suite Speedup (In-Process Loops, LPT Shards) & Coverage Hygiene
type: brief
project: ai-coding-agent-skills
slug: test-suite-in-process-speedup-and-hygiene
change_id: test-suite-in-process-speedup-and-hygiene-01m8ky0ahcn8q6yameqegxt4q2
github_issue: 110
lane: shipped
status: shipped
stage: finishing
worktree_head: ae0cbd2dd2140149872e8ea5cdc987bb13e217b8
next_action: "PR #112 merged at 8f6e2ff2 and 1-pkt record-only closure review passed; publishing/merging closure PR (#113) and verifying live GitHub Pages parity"
depends_on: low-touch-ledger-and-rebase-hardening-01m8hrnp177pxdch1rj6zchnj9
scope_paths: tests/, skills/software-development/openspec-delivery, skills/autonomous-ai-agents/autonomous-implementation-review, .claude-plugin/marketplace.json, README.md, docs/, AGENTS.md, openspec/specs/openspec-integration/spec.md
scope_specs: openspec-integration
updated: 2026-11-30
shipped_date: 2026-11-30
shipped_commit: 124487308980301d4e6a116baa6301e569386219
receipt_sha256: d3445db6980b77136da9b3ed7fade4bf2e3734c1591fa556b8f7de2ab4554b3c
prs: "111, 112, 113"
summary: "Shipped >2.4x npm test speedup (53.14s -> 21.69s, 848 -> 367 CPU-s; 4-core 56.52s / 211.75 CPU-s), bounded immutable-OID Git cache + cat-file --batch, auditPiStream 99% coverage, finish-credits & local-update fixes, and dynamic version/promotion checks (1.14.8 / 0.29.6 / 1.19.6)"
---

# Change Brief: 4× Test Suite Speedup (In-Process Loops, LPT Shards) and Coverage Hygiene

## Goal

Cut `npm test` wall-clock time by **>2× (`53.14s -> <= 26s` on the 32-core Linux baseline host; `>210s -> <= 58s` with `<= 240 CPU-s` [`>= 70%` CPU reduction] under 4-core `taskset -c 0-3`)** and 32-thread SMT CPU consumption (`848.17 CPU-s`) by **`>= 55%` (`<= 380 CPU-s`)**—without weakening any behavioral, cryptographic, sandbox, clone, or cleanliness guarantee—while closing the legacy `auditPiStream` replay coverage gap in `review-preflight.mjs`, stabilizing the competing-writer race flake in `tests/item55-finish-credits.test.mjs`, fixing the `ENOTEMPTY` teardown failure in `test:local-update`, and retiring brittle archive-archaeology / duplicated literal-version assertions. **Fail-closed alternative:** retain real subprocess CLI smoke coverage (both positive and negative exit/arg/env paths) for every packaged CLI entrypoint, fail the change if aggregate V8 line/branch/function coverage drops below the pre-change `main` (`eda0a643`) baseline, and keep `npm test -- --serial` passing across all platforms.

## Observed Bottlenecks & Post-`#107` Audit Findings (`main` at `eda0a643`)

1. **Cold subprocess churn (`1,834+` V8 boots, `48.6%` kernel `sys` time):** Following [[parallel-gates-and-incremental-review-speedup-01m8hr9dsxmnrvz3ate0esbq6p]] (`#98`), [[delivery-preflight-codex-qualification-and-closeout-hardening-01m8khys05r8g50b0zxz31zqbd]] (`#104`), and [[low-touch-ledger-and-rebase-hardening-01m8hrnp177pxdch1rj6zchnj9]] (`#107`), `npm test` (`667` tests) still takes `51.0–53.4s` wall (`~798` CPU-s). Moving `TMPDIR` to `tmpfs` (`51.81s`, `-2.9%`) proved disk I/O is not the bottleneck: `88.3%` of cumulative test work comes from process-spawning tests that boot cold Node ESM graphs (`git-environment.mjs` parsed in `749` V8 processes; `delivery-cli.mjs` and its module graph parsed in `380+` V8 processes; `f.route()` spawning *two* chained Node processes via `next.mjs -> delivery-cli.mjs`) to test already-exported pure JSON-in/JSON-out functions.
2. **Single-test Amdahl's-law floor (`~51–53s` = `99%+` of 32-core wall time) & modulo shard skew:**
   - `exerciseLineage(t, false)` in `tests/item55-pr-fix-lineage.test.mjs` runs `21` sequential cold `change-guard.mjs receipt` processes, `12` cold `delivery-cli.mjs` processes, `7` `gateFixture` captures, and `7` `archiveReceipt` worktrees inside a single indivisible `test()` (`~52s`).
   - Round-robin modulo sharding (`nextFixture++ % count`) in `tests/test-shards.mjs` stacks heavy tests onto the same shard (`tests/delivery-runtime.test.mjs` Shard 1 = `47.16s` vs. Shard 5 = `0.41s`; `tests/protected-finish.test.mjs` Shard 1 = `38.95s` vs. Shard 0 = `5.25s`), and `tests/review-direct.test.mjs` packs `6–10` full review lifecycles into single serial `for`-loop tests (`29.60s`, `19.67s`, `16.53s`).
3. **Live coverage, concurrency-flake & test-hygiene defects on `eda0a643`:**
   - `auditPiStream` in `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-preflight.mjs` (consolidated there by `#104` alongside `reviewAnswer(..., "pi-json")` in `review-direct-receipt.mjs`) has **`0%` dedicated unit coverage** after `#74` removed live Tier 1 bubblewrap-Pi tests, even though legacy schema-1/2 offline Pi stream replay (`review-candidate.mjs` line 143) remains an active contract.
   - **Live `#107` integrated-gate flake (`tests/item55-finish-credits.test.mjs:162`):** `competing finish journal writers cannot reserve the same sequence slot` failed once during `#107` integrated `main` verification under 32-core load (`results.filter(({ status }) => status === "rejected").every(({ reason }) => reason.code === 42)`) when a losing child writer hit contention/timeout outside exit code `42`.
   - `tests/local-update-integration.mjs` (`npm run test:local-update`) passes assertions after `26.9s` and can fail in `finally` with `ENOTEMPTY` on `.hermes/cache`.
   - While `#104` updated `tests/openspec-metadata.test.mjs` line 254 to enforce the `<= 63_488` / `<= 65_536` byte caps, `tests/openspec-metadata.test.mjs` still retains `13` historical `withoutSupersededRequirements` archive-archaeology calls across closed releases, `4` nine-line retired-package tombstone files (`phase-guard.test.mjs`, `phase-recovery-guidance.test.mjs`, `phased-plan-next-readonly.test.mjs`, `workflow-optimization.test.mjs`) still spawn separate worker processes, and hardcoded skill/plugin version literals in `tests/claude-packaging.test.mjs`, `tests/openspec-integration.test.mjs`, and `tests/openspec-routing.test.mjs` still force multi-file test churn on every patch bump (causing 3 extra version-sync commits during `#107` alone).

## Scope

Run cleanly on top of `main` (`eda0a643`, post-`#107`). *(Amended via Operator Decision Option 2 after `tests/`-only S1–S4 established a `460.59 CPU-s` floor from `4,000+` synchronous `/usr/bin/git` forks inside `skills/**`: widen scope to `skills/software-development/openspec-delivery` and `skills/autonomous-ai-agents/autonomous-implementation-review` for bounded immutable-OID Git object/tree memoization + batched `cat-file --batch` reads while keeping working-tree, symlink, graft, replace-ref, and env-sanitization checks live, and synchronize `1.14.8` / `0.29.6` / `1.19.6` versions across `SKILL.md`, `.claude-plugin/marketplace.json`, `README.md`, and `docs/`.)*

1. **S1 — In-Process Decision/Replay Loops with Preserved CLI Smoke Coverage (`tests/`):**
   - `tests/item55-pr-fix-lineage.test.mjs`: Replace the `20` repeated cold-CLI negative-control spawns in `exerciseLineage` with direct calls to exported `verifyArchive()` and `deliveryCommand()`, split the negative-control matrix out of the monolithic `~52s` test, and retain dedicated positive + negative subprocess CLI assertions (`change-guard.mjs receipt`, `delivery-cli.mjs`).
   - `tests/delivery-runtime-setup.mjs`, `tests/delivery-runtime.test.mjs`, and `tests/operator-workflow.test.mjs`: Route `f.run()` and `f.route()` state-machine assertions through exported `deliveryCommand()` / `evidenceCommand()` in-process by default, keeping explicit subprocess CLI smoke tests for `delivery-cli.mjs`, `evidence-cli.mjs`, `delivery-preflight.mjs`, and `next.mjs` (`--input`, `--json`, stdout framing, and exit statuses).
   - `tests/git-environment.test.mjs` and `tests/openspec-workspace.test.mjs`: Eliminate the extra per-`git`-call `node git-child.mjs` V8 bootstrap in `git-environment.test.mjs` (record `options.env` in `observe.mjs` and keep lightweight child-env verification) and replace the redundant `48`-process `refused`-env loop and `32`-process C0/DEL `--workspace` CLI loop (already exhaustively covered by `< 5ms` in-process unit tests in the same files) with `2` representative CLI refusal checks per helper.
2. **S2 — Parallelized Multi-Client Review Suites & Template Git Fixtures (`tests/`):**
   - `tests/review-direct.test.mjs` and `tests/review-direct-fixture.mjs`: Unroll the serial multi-client / multi-scenario `for` loops (`explicit receipt-only proof`, `strict proof`, `approach replay`) into sharded `fixtureTest` entries, use fast POSIX `/bin/sh` metadata responses plus lightweight Python packet responders, and reuse/seed prepared exports for post-prepare output-framing and behavioral checks.
   - `tests/delivery-runtime-setup.mjs`, `tests/low-touch-delivery.test.mjs`, and `tests/review-direct-fixture.mjs`: Materialize standard baseline Git repositories once in read-only template directories and copy into each test's isolated `mkdtemp` root instead of re-running `8–10` identical `git init`/`commit` subprocesses per test.
3. **S3 — Duration-Weighted Shard Bin-Packing & Worker Consolidation (`tests/test-shards.mjs`, `tests/skills.test.mjs`):**
   - Replace blind round-robin modulo assignment (`nextFixture++ % count`) in `tests/test-shards.mjs` with duration-aware Longest-Processing-Time (LPT) shard assignment, prefer clean owner-private Linux `tmpfs` scratch roots when available, batch small pure unsharded suites to cut cold V8 startups, and apply sanitized Linux `PATH` (`PATH: "/usr/bin:/bin"`) consistently across applicable wrappers.
   - Fold the `4` nine-line retired-package absence files (`tests/phase-guard.test.mjs`, `tests/phase-recovery-guidance.test.mjs`, `tests/phased-plan-next-readonly.test.mjs`, `tests/workflow-optimization.test.mjs`) into `tests/skills.test.mjs`.
4. **S4 — Coverage Hygiene, Competing-Writer Flake Fix, Probe Cleanup & Spec Alignment (`tests/`, `AGENTS.md`, `openspec/specs/openspec-integration/spec.md`):**
   - Add fast (`< 10ms`) in-process unit tests in `tests/review-candidate.test.mjs` covering `auditPiStream` in `review-preflight.mjs` (positive whole-file stream, parallel tool calls, and fail-closed rejection branches) alongside `pi-json` replay so `review-preflight.mjs` line coverage reaches `>= 90%`.
   - Fix the 32-core contention flake in `tests/item55-finish-credits.test.mjs:162` (`competing finish journal writers cannot reserve the same sequence slot`) so synchronized or deterministic barrier contention verifies single-winner exclusivity and exit status `42` without cold-spawn startup races.
   - Fix `tests/local-update-integration.mjs` cleanup (`rm(scratch, { recursive: true, force: true, maxRetries: 5, retryDelay: 100 })`) so `npm run test:local-update` exits `0` without `ENOTEMPTY`.
   - Retire the `13` historical `withoutSupersededRequirements` archive-archaeology calls in `tests/openspec-metadata.test.mjs` (retaining `<= 63_488` / `<= 65_536` export-budget checks, active/archive metadata validation, and synthetic `checkPromotion()` unit coverage), and derive expected package/plugin versions dynamically from `SKILL.md` and `.claude-plugin/marketplace.json` across `tests/claude-packaging.test.mjs`, `tests/openspec-integration.test.mjs`, and `tests/openspec-routing.test.mjs`.
   - Update `AGENTS.md` (`Verification`) and `openspec/specs/openspec-integration/spec.md` (`MODIFIED Requirements: Measured test-suite performance`, keeping `spec.md <= 63,488` bytes!) so in-process equivalence refactoring, tombstone consolidation, dynamic version derivation, and retirement of historical archive-archaeology assertions are explicitly governed alongside comparable-runner timing and V8 coverage-parity evidence.
5. **S5 — Bounded Immutable-OID Git Object/Tree Memoization & Batched `cat-file` Reads in `skills/**` + Version Sync (`1.14.8` / `0.29.6` / `1.19.6`) (Operator Decision Option 2):**
   - `skills/software-development/openspec-delivery/scripts/{git-environment,change-guard,evidence-cli}.mjs` and `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs`: Memoize immutable full-hex-OID Git object/tree/ancestry/diff reads keyed by physical object-store `(dev, ino)` and prefetch uncached blobs via `git cat-file --batch` only after `gitEnvironment(process.env)` and canonical root / graft / replace-ref / alternate checks succeed (bypassing cache on custom `PATH` or custom `GIT_CONFIG_GLOBAL`/`SYSTEM`, and keeping `HEAD`, `status --porcelain`, `ls-files -v`, and `worktree list` live).
   - Keep `openspec-delivery` and `autonomous-implementation-review` `<= 50` files (`0` new packaged files), all scripts `<= 65,536` bytes, and both `low-touch-policy.mjs` copies byte-identical; bump `openspec-delivery` + `openspec-development` to `1.14.8`, `autonomous-implementation-review` to `0.29.6`, and `autonomous-orchestration` to `1.19.6` across `SKILL.md`, `.claude-plugin/marketplace.json`, `README.md`, and `docs/`.

## Hard Invariants

- No weakening of security, symlink, environment-sanitization, graft/replace-ref/alternate rejection, working-tree cleanliness, spend-cap, exact-SHA, or receipt-verification checks; keep each affected skill package `<= 50` files and each script `<= 65,536` bytes with byte-identical `low-touch-policy.mjs` copies.
- Every CLI entrypoint (`delivery-cli.mjs`, `evidence-cli.mjs`, `delivery-preflight.mjs`, `change-guard.mjs`, `change-workspace.mjs`, `next.mjs`, `review-candidate.mjs`, `run-implementer.mjs`, `detect-agents.mjs`, `validate-openspec-metadata.mjs`, `install-local-skills.mjs`) retains real subprocess CLI smoke tests covering both `0` and non-`0` exit paths.
- Aggregate V8 line, branch, and function coverage across `scripts/` and `skills/` must be **greater than or equal to** the pre-change `eda0a643` baseline captured before edits, with `review-preflight.mjs` (`auditPiStream`) `>= 90%` line coverage, and `openspec/specs/openspec-integration/spec.md <= 63,488` bytes.
- `npm test` and `npm test -- --serial` must both pass `100%` cleanly across repeated runs (`3/3` consecutive `item55-finish-credits.test.mjs` stress runs) with isolated per-test scratch directories and zero shared mutable Git worktrees.

## Non-Goals

- Changing CLI flags, external contracts, or adding third-party test runners or external npm dependencies.
- Unattended remote `finish` publication without explicit operator authorization.

## Done Looks Like

- Full `npm test` wall-clock time drops by **`>= 50%` (`<= 26s` on the 32-core baseline host vs. `53.14s` baseline)** and 32-thread SMT CPU time (`user + sys`) drops by **`>= 55%` (`<= 380 CPU-s` vs. `848.17 CPU-s`)**, while local 4-core affinity (`taskset -c 0-3 npm test`) runs in **`<= 58s` wall and `<= 240 CPU-s` (`>= 70%` CPU reduction)**, measured on the same host with retained before/after timings for the full suite and top 5 slowest suites.
- V8 coverage meets or exceeds the `eda0a643` baseline (`review-preflight.mjs` `>= 90%` line coverage), `item55-finish-credits.test.mjs` passes reliably under load, `npm run test:local-update` exits `0` cleanly, and future patch bumps no longer require editing hardcoded version literals in test files.
- All 6 repository gates (`npm test`, `npm test -- --serial`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `git diff --check`, `npm run test:security` baseline match) and detached Direct-CLI candidate review pass with zero findings.

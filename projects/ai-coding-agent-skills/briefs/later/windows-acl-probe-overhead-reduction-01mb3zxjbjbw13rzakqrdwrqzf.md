---
title: "Change Brief — CI & runtime speed: resident Windows ACL worker for delivery-operations record-io"
type: brief
project: ai-coding-agent-skills
slug: windows-acl-probe-overhead-reduction
change_id: windows-acl-probe-overhead-reduction-01mb3zxjbjbw13rzakqrdwrqzf
github_issue: null
track: loop-improvement
priority: 6
depends_on: wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/record-io.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/record-io.mjs, skills/delivery-operations/release-train-supervisor/scripts/pipeline-resolve.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, packages/delivery-wiki-cli/package.json, openspec/specs/path-containment-and-self-improvement/spec.md, tests/record-io-containment.test.mjs, tests/delivery-operations-wave-train.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/documentation.test.mjs, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-workflow.md
scope_specs: path-containment-and-self-improvement
lane: later
status: brief
stage: brief
prs: []
next_action: Dual-model brief review before promotion to next/
worktree_head: null
updated: 2026-12-30
---

# Change Brief: CI & runtime speed: resident Windows ACL worker for delivery-operations record-io

> **Measured Wave 57 Trigger:** On PR #1247 (`wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f`, Windows Blacksmith job `163419405995`), `tests/wave-train-runner-tick.mjs` took **19m 42s** even at 4-way child concurrency (vs. **36.8s** on Linux), with single integration subtests taking `4m 18s` (`257.9s`) and `8m 13s` (`493.5s`). Root cause: `record-io.mjs` (`verifyWindowsAcl`) spawns a cold `powershell.exe` process via `execFileSync` on **every** `verifyPrivateDirectory`, `readBytes`, `publishBytes`, and `inspectRoot` call (~3 cold spawns per `inspectRoot`, ~14 per `reap()`, ~250 per integration subtest), whereas `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/agent-configuration.mjs` already solved this exact overhead using a resident `Worker` + unref'd `powershell.exe` stdin/stdout server (`Atomics.wait` over `SharedArrayBuffer`) that reopens and checks the live NTFS security descriptor on every call with zero caching.

## Goal

Replace per-call cold `powershell.exe` spawns in `record-io.mjs` (both byte-identical `delivery-operations` copies) and `pipeline-resolve.mjs` with the proven resident `Worker` + `powershell.exe` NTFS ACL server pattern (as already shipped in `agent-configuration.mjs`), cutting Windows `wave-train-runner-tick.mjs` and real Windows Supervisor tick latency by an order of magnitude while keeping live per-call NTFS ACL and reparse-point verification 100% intact.

## Scope

- **Resident Windows ACL worker in `record-io.mjs` (both byte-identical copies):**
  - Refactor `verifyWindowsAcl(directory, file)` in `skills/delivery-operations/release-train-supervisor/scripts/record-io.mjs` and `skills/delivery-operations/wiki-delivery-sync/scripts/record-io.mjs` to host an unref'd `node:worker_threads` `Worker` running one persistent `powershell.exe` stdin/stdout loop (`-NoProfile -NonInteractive -InputFormat None`) synchronized via `SharedArrayBuffer` + `Atomics.wait`, mirroring `agent-configuration.mjs:166-295`.
  - Reuse only the native PowerShell reader process — **never** cache a permission verdict, owner check, or reparse-point result. Every request must re-walk ancestor reparse points and re-read the live NTFS ACL for the target directory (and optional leaf file) directly from Windows.
  - Keep strict fail-closed handling: base64-encode UTF-8 paths over the worker pipe (never shell-interpolate paths), enforce startup (`20s`) and per-request (`10s`) timeouts, terminate and reset the worker on protocol error, timeout, unexpected exit, or `SystemRoot` change, and return `false` on any error.
  - Preserve byte-identity between `skills/delivery-operations/release-train-supervisor/scripts/record-io.mjs` and `skills/delivery-operations/wiki-delivery-sync/scripts/record-io.mjs`, and preserve non-Windows POSIX behavior unchanged.
- **Reuse in `pipeline-resolve.mjs`:**
  - Replace the duplicate cold `execFileSync(powershell.exe, ...)` ACL probe in `skills/delivery-operations/release-train-supervisor/scripts/pipeline-resolve.mjs` with the shared resident ACL verifier from `record-io.mjs` (keeping its ancestor/file custody semantics identical).
- **Regression tests & local native Windows benchmark:**
  - Add deterministic tests in `tests/record-io-containment.test.mjs` covering worker protocol framing, fail-closed timeout/crash/restart behavior, `SystemRoot` validation, and byte-identity between both `record-io.mjs` copies.
  - Benchmark `tests/wave-train-runner-tick.mjs` on native Windows (local Windows host and/or Windows CI) before and after, recording measured wall-time reduction in the change verification record.
  - Update `openspec/specs/path-containment-and-self-improvement/spec.md` if needed to document the resident live-evaluation Windows ACL invariant (never caching verdicts).
- **Pre-approved mechanical companions (per root `AGENTS.md`):**
  - `skills/delivery-operations/release-train-supervisor/SKILL.md`, `skills/delivery-operations/wiki-delivery-sync/SKILL.md`, `skills/delivery-operations/AGENTS.md`, `packages/delivery-wiki-cli/package.json`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `.claude-plugin/marketplace.json`, `docs/delivery-operations.md`, `docs/environment-preparation.md`, `docs/openspec-workflow.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/wiki-bootstrap-installers.test.mjs`, `tests/documentation.test.mjs`, `tests/delivery-operations-wave-train.mjs`.

## Hard Invariants

- **Zero verdict caching:** Never cache ACL, owner, or reparse-point decisions across calls; every `verifyWindowsAcl` call must evaluate the live filesystem state and reparse points at call time.
- **Zero custody weakening:** Preserve exact ancestor reparse-point rejection, leaf reparse-point rejection, owner SID checks (`User`, `Owner`), and allow-rule principal restrictions (`User`, `Owner`, `S-1-5-18`, `S-1-5-32-544`).
- **Fail-closed & clean exit:** Worker thread MUST be `.unref()`'d (and child `powershell.exe` closed cleanly on worker close/parent exit) so CLI invocations and test processes never hang on exit; any worker/pipe error or timeout fails closed (`false`) and resets the worker.
- **Byte-identical `record-io.mjs` copies:** Both `release-train-supervisor/scripts/record-io.mjs` and `wiki-delivery-sync/scripts/record-io.mjs` stay byte-identical and within `scripts/limits.json` caps (`<= 50` files in `release-train-supervisor`).

## Non-Goals

- Changing POSIX `lstatSync` ownership/mode checks.
- Modifying `autonomous-implementation-review/scripts/agent-configuration.mjs` (already uses the resident worker pattern; keep out of scope for clean parallelism).
- Lowering or removing `runner-tick.mjs` Windows timeout floors (`observationMs` / `windowsLockOptions`) in this change without first confirming post-cutover Windows CI margins.

## Done Looks Like

- Both `record-io.mjs` copies use the resident unref'd `Worker` + `powershell.exe` live-ACL reader (and `pipeline-resolve.mjs` reuses it), with zero cached verdicts and zero dangling worker/PowerShell processes at exit.
- `tests/record-io-containment.test.mjs`, full `npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `npm run check:candidate -- --base origin/main --json` pass on Linux, macOS, and Windows, with Windows `tests/wave-train-runner-tick.mjs` wall time dropping sharply (target `< 4m` on Blacksmith 4-vCPU Windows).

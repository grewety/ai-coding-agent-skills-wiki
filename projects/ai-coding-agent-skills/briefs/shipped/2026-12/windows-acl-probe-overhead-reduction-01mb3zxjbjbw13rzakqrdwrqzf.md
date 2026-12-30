---
title: "Change Brief — CI & runtime speed: resident Windows ACL worker for delivery-operations record-io"
type: brief
project: ai-coding-agent-skills
slug: windows-acl-probe-overhead-reduction
change_id: windows-acl-probe-overhead-reduction-01mb3zxjbjbw13rzakqrdwrqzf
github_issue: "1252"
track: loop-improvement
priority: 6
depends_on: wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f
brief_review_status: approved
brief_review_by: "codex/gpt-6.3-astra + agy/claude-opus-5-5-high"
brief_review_at: 2026-12-30
brief_review_sha256: 3fd88b1004e65e29f5c92735fd7d3e7397ea6b8cd46d033bbb860e677d75e348
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/record-io.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/record-io.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/AGENTS.md, packages/delivery-wiki-cli/package.json, openspec/specs/native-delivery-portability/spec.md, tests/record-io-containment.test.mjs, tests/wave-train-runner-tick.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-wave-train.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-supervisor-runner.test.mjs, tests/check-candidate.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/documentation.test.mjs, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/claude-installation.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-workflow.md
scope_specs: native-delivery-portability
lane: shipped
status: shipped
stage: review
prs: "1259, 1260"
next_action: "Watch PR #1259 CI checks (rebased 66870f77, Stage 2 R2 APPROVE, opengrep 0 findings), merge via Refinery, archive, and brief-ship"
worktree_head: 66870f77eb12c675bb2111ab934e70f03ec35ce6
updated: 2026-12-30
shipped_date: 2026-12-30
shipped_commit: 39adfd3a7837d330a388e6ccad1755941a3ba8c4
review_gates_required: none
receipt_sha256: none
summary: "Replace cold PowerShell ACL spawns in both record-io.mjs copies with lazily initialized resident Worker + powershell.exe live-ACL reader (delivery-operations 1.62.0, wiki-delivery-sync 1.45.0, release-train-supervisor 1.35.0)"
---

# Change Brief: CI & runtime speed: resident Windows ACL worker for delivery-operations record-io

> **Measured Wave 57 Trigger:** On PR #1247 (`wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f`, Windows Blacksmith job `163419405995`), `tests/wave-train-runner-tick.mjs` took **19m 42s** even at 4-way child concurrency (vs. **36.8s** on Linux), with single integration subtests taking `4m 18s` (`257.9s`) and `8m 13s` (`493.5s`). Primary cause: `record-io.mjs` (`verifyWindowsAcl`) spawns a cold `powershell.exe` process via `execFileSync` on every `verifyPrivateDirectory`, `withPrivateRecordUpdate`, `recoverPublishedStage` (twice), `privateRecordsRoot`, and `ownerOnly` `readBytes` call (~3 cold spawns per `inspectRoot`, ~14 per `reap()`). By contrast, `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/agent-configuration.mjs` (`lines 218–295`) already eliminates per-call PowerShell startup cost using a self-hosted unref'd `Worker` thread with one resident `powershell.exe` stdin/stdout server (`SharedArrayBuffer` + `Atomics.wait`) that evaluates live NTFS ACLs on every request with zero verdict caching.

## Goal

Replace per-call cold `powershell.exe` spawns in both byte-identical copies of `record-io.mjs` (`release-train-supervisor` and `wiki-delivery-sync`) with a self-hosted, lazily initialized resident `Worker` + `powershell.exe` NTFS ACL server transport (reusing the transport architecture from `agent-configuration.mjs` while preserving `record-io.mjs`'s exact ancestor reparse-point walk, leaf-ACL targeting, and strict owner/allowed SID policy verbatim), cutting Windows `wave-train-runner-tick.mjs` wall time and real Windows Supervisor tick latency sharply with zero custody weakening.

## Scope

- **Self-hosted resident Windows ACL worker in `record-io.mjs` (both byte-identical copies — 0 new files):**
  - Host the worker directly inside `skills/delivery-operations/release-train-supervisor/scripts/record-io.mjs` and `skills/delivery-operations/wiki-delivery-sync/scripts/record-io.mjs` via `new Worker(new URL(import.meta.url), { workerData: { windowsAclSystem: system }, execArgv: [] })` guarded by `process.platform === "win32" && !isMainThread && ...`. Do **not** add any sibling helper module (`release-train-supervisor` is at `50/50` files; `wiki-delivery-sync` is at `57/60`; shared script hard ceiling is `50,000` bytes and `900` lines is advisory under `scripts/check-candidate-contracts.mjs`).
  - **Lazy initialization:** Never spawn a worker or subprocess on module import or on non-Windows hosts (preserving `delivery-wiki-fleet-status`'s subprocess-free observation contract).
  - **Exact `record-io.mjs` custody semantics (do NOT copy `agent-configuration.mjs`'s `Test-PathAccess` SID/mask policy):**
    - Keep `record-io.mjs`'s exact PowerShell walk over plain normalized Windows paths (not `\\?\` namespaced paths, so `[IO.DirectoryInfo]::Parent` walks ancestors identically): walk `$entry = [IO.DirectoryInfo]::new($dir)` up through `$entry.Parent` rejecting any ancestor with `[IO.FileAttributes]::ReparsePoint`.
    - When an optional leaf file path is supplied, construct `[IO.FileInfo]::new($leaf)`, reject `[IO.FileAttributes]::ReparsePoint` on the leaf, and evaluate the ACL on `$leaf`; when no leaf is supplied, evaluate the ACL on `$dir`.
    - Keep `record-io.mjs`'s exact strict principal allowlist: owner SID must be in `@($user, $identity.Owner.Value)`, and every `Allow` rule's `IdentityReference` must be in `@($user, $identity.Owner.Value, 'S-1-5-18', 'S-1-5-32-544')` (do **not** widen to TrustedInstaller or partial rights masks).
  - **Transport & child-lifecycle contract:**
    - Base64-encode UTF-8 `directory` (and optional `file`) arguments over stdin (never interpolate paths into PowerShell commands); enforce minimal sanitized child env (`SystemRoot`, `WINDIR`, `PSModulePath` only — no ambient env inheritance).
    - Enforce startup (`20s`) and per-request (`10s`) timeouts. On timeout, malformed/unsolicited stdout line, worker/child error, `SystemRoot` change, or parent exit, fail closed (`false`), kill the PowerShell child (bounded termination even if stalled), terminate/reset the worker, and prevent stale replies from leaking across restarts.
    - Call `worker.unref()` and close `child.stdin` (plus bounded force-kill if the child does not exit promptly) on `parentPort` close so CLI invocations and test processes exit cleanly with zero orphaned `powershell.exe` processes.
- **Test-seam migration & deterministic coverage:**
  - Update the Windows-only `execFileSync` `SUPERVISOR_PRIVATE_LEAF` mock in `tests/wave-train-runner-tick.mjs` (`lines 441–482`, `"private lock ACL failure is contention only..."`) to use a module-scoped, production-unreachable injectable verifier/transport helper in `record-io.mjs` (for example, a scoped `withWindowsAclTransportForTests` helper that restores the default transport in `finally` — never an env-var or argv override of `powershell.exe` and never reusing `acquireTick`'s `fault` argument) so `acquireTick` in `runner-tick.mjs` reaches the test seam via the shared `record-io.mjs` module instance without modifying `runner-tick.mjs`, while preserving full lock-turnover, atomic-replacement, retry, and revocation coverage.
  - Add protocol/lifecycle unit tests in `tests/record-io-containment.test.mjs` covering malformed/unsolicited replies, timeout + stalled-child cleanup, worker restart without stale responses, `SystemRoot` replacement, lazy no-subprocess import, and idle exit (using the same scoped injectable transport seam for cross-OS unit coverage without adding any production env/argv override), plus native Windows tests covering ancestor junction/reparse points, leaf reparse points, unexpected owners, inherited and explicit unauthorized `Allow` rules, live ACL changes between warm requests (proving zero caching), and zero orphaned `powershell.exe` processes at exit.
  - Rely on existing byte-identity enforcement (`scripts/check-candidate.mjs` `sharedScripts`, `tests/record-io-containment.test.mjs:261`, and `tests/delivery-operations-supervisor-runner.test.mjs`) rather than adding a duplicate byte-identity test.
  - Author OpenSpec change delta in `openspec/changes/<change_id>/specs/native-delivery-portability/spec.md` only if any requirement wording needs to reflect resident live-ACL probe verification alongside matched baseline/candidate measurements.
- **Explicitly scoped files & root-approved mechanical companions (per root `AGENTS.md`):**
  - **Explicitly scoped skill/version/test files:** `skills/delivery-operations/release-train-supervisor/SKILL.md`, `skills/delivery-operations/wiki-delivery-sync/SKILL.md`, `skills/delivery-operations/AGENTS.md`, `CHANGELOG.md`, `tests/delivery-operations-supervisor-runner.test.mjs`, `tests/check-candidate.test.mjs`.
  - **Root-approved mechanical companions (`openspec-mechanical-companions`):** `packages/delivery-wiki-cli/package.json`, `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs`, `.claude-plugin/marketplace.json`, `README.md`, `AGENTS.md`, `docs/claude-installation.md`, `docs/delivery-operations.md`, `docs/environment-preparation.md`, `docs/openspec-workflow.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/wiki-bootstrap-installers.test.mjs`, `tests/documentation.test.mjs`, `tests/delivery-operations.test.mjs`, `tests/delivery-operations-wave-train.mjs`, `tests/delivery-operations-env-probe.test.mjs`, `tests/delivery-operations-portfolio.test.mjs`.

## Hard Invariants

- **Zero verdict caching:** Never cache ACL, owner, or reparse-point decisions across calls; every `verifyWindowsAcl` call re-walks directory ancestors and evaluates live NTFS security descriptors at call time.
- **Zero custody weakening:** Preserve exact ancestor reparse-point rejection, leaf reparse-point rejection, owner SID checks (`User`, `Owner`), and allow-rule restrictions (`User`, `Owner`, `S-1-5-18`, `S-1-5-32-544`), with zero production env-var or argv overrides of `powershell.exe`.
- **Bounded clean exit & zero orphans:** Worker thread is lazily started, `.unref()`'d, and cleanly tears down (killing stalled) `powershell.exe` children on timeout, worker termination, `SystemRoot` change, and parent exit.
- **Byte-identical `record-io.mjs` & package headroom:** Both copies remain byte-identical, add 0 new files (`release-train-supervisor` stays `50/50`, `wiki-delivery-sync` `<= 60`), and stay under the `50,000`-byte shared script hard cap.

## Non-Goals

- Modifying `skills/delivery-operations/release-train-supervisor/scripts/pipeline-resolve.mjs` or `tests/delivery-operations-pipeline-policy.mjs` (`windowsBatch` already batches changed paths into one deferred probe per check and keeps its own stamp-comparison semantics under `release-train-pipeline`).
- Modifying `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/agent-configuration.mjs` (already uses a resident worker) or `privateRecordsRoot` `git rev-parse` / `runner-custody.mjs` `processIdentity` probes.
- Changing POSIX `lstatSync` ownership/mode checks or lowering `runner-tick.mjs` Windows timeout floors in this change.

## Done Looks Like

- Both byte-identical `record-io.mjs` copies use the lazily initialized, self-hosted resident `Worker` + `powershell.exe` live-ACL reader with zero cached verdicts, zero orphaned PowerShell processes at exit, and preserved Windows ACL/reparse-point semantics.
- Matched hosted baseline vs. candidate runs on the named Windows runner class (`blacksmith-4vcpu-windows-2025`, accounting for short-lived `spawnSync tick --once` child processes that each pay one cold worker startup) demonstrate the per-process cold `powershell.exe` spawn reduction and wall-time improvement on `tests/wave-train-runner-tick.mjs` (target `~4x–5x` faster, `< 4m` on Blacksmith 4-vCPU Windows, down from `19m 42s`).
- Affected local suites pass on Linux (and affected suites pass natively on Windows when benchmarked; full unsharded Windows `npm test` only on explicit operator request), `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `npm run check:candidate -- --base origin/main --json` pass.
- Before finish, aggregate V8 line, branch, and function coverage meets or exceeds its matched baseline separately on Windows, macOS, and Linux, full hosted tests and build succeed on Ubuntu, macOS, and Windows (`Verify skills`), and Aikido security verification passes under the applicable authority.

---
title: Change Brief — Windows Orca Driver Adapter Fixes and Live Verification
type: brief
project: ai-coding-agent-skills
slug: windows-orca-adapter-and-live-verification
change_id: windows-orca-adapter-and-live-verification-01m8y72ya7g5ej3t28ar4dshby
github_issue: 200
prs: "201, 203"
lane: shipped
status: shipped
stage: finishing
worktree_head: 28d94b1d2f65dea6d16c513dddcfd42da87435f8
next_action: "Waiting for PR #201 3-OS CI and Aikido checks to settle before merge and archive"
priority: 10
scope_paths: skills/delivery-operations/release-train-supervisor, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, docs/openspec-installation.md, docs/claude-installation.md, docs/openspec-workflow.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, openspec/specs/release-train-supervision, tests/orca-environment-support.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: release-train-supervision
depends_on: cross-os-reliability-and-parallel-multi-operator-git-01m8y9jkqq5ex031d0gff059ed
updated: 2026-12-05
shipped_date: 2026-12-05
shipped_commit: 5a472b41b559134a7ae6eabb734fc807259f2b15
receipt_sha256: none
summary: "Fixed native Windows win32/PATHEXT/realpathSync.native Orca resolution, 1.4.251 nested receipt parsing, --surface terminal/--retry-launch, capability-gated wait, fail-closed shellFree=true, and live native-Windows Orca pilot (release-train-supervisor 1.5.0)"
---

# Change Brief: Windows Orca Driver Adapter Fixes and Live Verification

## Goal

Fix the verified native-Windows and real-CLI-schema defects in `release-train-supervisor`'s Orca Driver adapter (`orca-driver-adapter.mjs`, originally shipped in [[orca-environment-support-01m8ggsavrc9d1cwypwche2wfr]] with mocked unit fixtures and WSL2-only scope) and execute a bounded live verification pilot on native Windows inside Orca so the advertised Orca integration actually works end-to-end rather than failing at discovery and receipt parsing.

## Evidence Found (Live Verification on Native Windows + Orca 1.4.251, 2026-12-03)

1. **Fatal native-Windows executable resolution failure & failing unit test:**
   - Running `node skills/delivery-operations/release-train-supervisor/scripts/orca-driver-adapter.mjs resolve` on native Windows inside Orca `1.4.251` (with `orca.exe` on `PATH` and Orca runtime `ready`) exits `1` with `{"ok":false,"error":"Orca executable unavailable"}`.
   - `lookupExecutable(command, env)` only probes extensionless `path.resolve(dir, "orca")` and never applies Windows `PATHEXT` (`.EXE`, `.CMD`, `.BAT`) or case-insensitive `Path`/`PATH` lookup.
   - `resolveOrca` rejects whitespace (`/\s/.test(command)`), breaking valid Windows absolute executable paths containing spaces passed via `ORCA_CLI_COMMAND`.
   - Running `node --test tests/orca-environment-support.test.mjs` on native Windows **fails (`7/8` pass, `1` fail)** on `CLI resolution selects one host-specific executable and rejects the screen reader`: `resolveOrca` calls host `path.isAbsolute` / `path.normalize` (`path.win32` on Windows) instead of selecting `platform === "win32" ? path.win32 : path.posix`, rejecting POSIX paths like `/opt/custom` (`path.normalize("/opt/custom") !== "/opt/custom"` on Windows).
2. **Real Orca 1.4.251 JSON receipt schema mismatch in `submissionObservation()`:**
   - Live `orca terminal send --terminal <handle> --text ... --enter --wait-submit 5 --json` returns `{ ok: true, result: { send: { accepted: true, prompt: { requestId, stages: ["input_accepted" | "turn_started"], provider, observation } }, mutation: { requestId, replayed }, warnings: [...] }, _meta: { runtimeId } }`.
   - `submissionObservation()` currently checks flat top-level `result.accepted === true` and `result.operationId`, so real Orca terminal-send receipts are always misclassified as `ambiguous` with `operationId: null`, preventing `--retry-request` recovery. (`operationId` belongs to `agent launch` / `worktree create --retry-launch`, whereas `terminal send` uses `requestId`.)
3. **Missing `--surface terminal` and `--retry-launch` in `commandFor({ action: "launch" })`:**
   - Live `orca agent launch --help` confirms that without `--surface terminal`, Orca follows the user's `Chat | CLI` setting and can open a structured Chat session instead of a terminal, breaking downstream `terminal send` / `terminal wait` calls.
   - `commandFor` has no `--retry-launch <operationId>` path for ambiguous launch receipts.
4. **Hardcoded `--for tui-idle` wait assumption:**
   - Live `orca terminal wait --for tui-idle --timeout-ms 3000 --json` on a non-TUI Windows shell timed out (`error.code: "timeout"`), whereas `--for exit` succeeded immediately (`satisfied: true, exitCode: 0`).
   - Live `orca worktree ps --agent-wait --json` and `orca terminal show --json` returned `agentWait: null` for an active `antigravity` terminal. `commandFor({ action: "wait" })` hardcodes `--for tui-idle` without capability/mode selection (`tui-idle` vs `exit`).
5. **No live native-Windows qualification or `win32` test coverage:**
   - `tests/orca-environment-support.test.mjs` passes `8/8` under WSL2 but fails `1/8` on native Windows (`resolveOrca` host-`path` bug) and has zero `win32` / `PATHEXT` / Windows-path / real-Orca-envelope tests. No live native-Windows Orca Driver pilot has been run yet.

## Scope

1. **Fix Windows & cross-platform executable resolution (`orca-driver-adapter.mjs`):**
   - Use `platform === "win32" ? path.win32 : path.posix` inside `resolveOrca` so path validation matches the target `platform` rather than the host OS.
   - Support Windows `PATHEXT` (`.exe`, `.cmd`, `.bat`) and case-insensitive `PATH`/`Path` resolution on `win32` without weakening the Linux `/usr/bin/orca` screen-reader guard.
   - Allow absolute executable paths containing spaces in `ORCA_CLI_COMMAND` while still rejecting shell arguments/metacharacters (`orca --unsafe`, newlines, NULs, non-existent files).
2. **Align receipt parsing and command construction with live Orca 1.4.251 CLI contracts:**
   - Update `submissionObservation()` to parse real Orca `--json` envelopes (`ok`, `result.send.accepted`, `result.send.prompt.requestId` / `result.mutation.requestId`, `result.send.prompt.stages` including `input_accepted` vs `turn_started`, `warnings`, and `provider`) while preserving fail-closed classification (`ambiguous`, `nativePhaseAccepted: false`).
   - Pass `--surface terminal` explicitly on terminal-bound `agent launch` commands and support `--retry-launch <operationId>` recovery on ambiguous launches.
   - Support capability-gated `wait` conditions (`tui-idle` for verified supported TUI agents with non-null `agentWait` capability; `exit` or timeout-floor fallback otherwise) instead of unconditionally hardcoding `--for tui-idle`.
3. **Update docs, spec, and companion version pins:**
   - Update `skills/delivery-operations/release-train-supervisor/references/orca.md`, `openspec/specs/release-train-supervision/spec.md`, and affected guides (`docs/delivery-operations.md`, companion version-pin docs, and `.claude-plugin/marketplace.json`) to document verified native Windows Orca support and honest capability boundaries (including `requestId` vs `operationId`, `--surface terminal`, and `agentWait` capability gating).
   - **Companion wiki closeout (separate repository `ai-coding-agent-skills-wiki`):** Once shipped, align `runbooks/adapters/orca.md`, `runbooks/adapters/antigravity.md`, and `runbooks/adapters/README.md` with the verified native Windows Orca behavior (tracked alongside [[windows-orca-control-plane-observations-01m8y78mk5kd62vzkhnjg5gjvj]]).
4. **Tests and live native-Windows Orca pilot:**
   - Expand `tests/orca-environment-support.test.mjs` with deterministic `win32` (`PATHEXT`, `Path`, spaces in absolute path), real Orca 1.4.251 JSON envelope (`result.send.prompt.requestId`, `stages`, `warnings`), `--surface terminal`, `--retry-launch`, and `tui-idle` vs `exit` tests.
   - Run a bounded live native-Windows pilot inside Orca (recording pinned Orca version, host platform, native client version, fresh terminal launch, `terminal send --wait-submit` observing `turn_started`, `terminal wait`, `terminal read --screen`, same-session approval/denial, stale-handle rediscovery, and clean terminal close) in private verification records before claiming native Windows Orca support.

## Hard Invariants

- Preserve fail-closed explicit Orca selection, binding verification, SHA-256 request-byte custody, duplicate-launch/send prevention, and Linux screen-reader rejection.
- Never silently fall back to Herdr or convert transport `input_accepted` / `turn_started` / `tui-idle` observations into native phase acceptance or governance authority.
- Keep all `release-train-supervisor` skill scripts within existing size/file packaging limits and keep tracked files free of machine-local paths or credentials.
- Update all `PROJECT.md` `parallel_companions` and packaging/inventory tests in the same change.

## Non-Goals

- Replacing Herdr or modifying Direct-CLI reviewer worker execution.
- Qualifying Orca structured Chat (`--surface chat`), remote paired servers (`--environment`), or Orca same-session independent reviewer workers in this change.
- Patching Orca vendor hooks or changing Orca application internals.

## Done Looks Like

- `node skills/delivery-operations/release-train-supervisor/scripts/orca-driver-adapter.mjs resolve` resolves `orca.exe` cleanly on native Windows (`win32`) and continues resolving `orca-ide` / `orca` on Linux/WSL2 and macOS.
- `submissionObservation()` accurately parses real Orca 1.4.251 `terminal send --wait-submit --json` receipts (`requestId`, `accepted`, `stages`) and preserves retry-only-with-original-id custody.
- `commandFor()` passes `--surface terminal` for terminal-route `agent launch`, supports `--retry-launch`, and gates `terminal wait` mode cleanly.
- Expanded unit tests in `tests/orca-environment-support.test.mjs` plus full repository gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`) pass.
- A bounded live native-Windows Orca pilot passes and its pinned evidence is retained in private verification records (or any still-unproven capability is explicitly documented as read-only / unqualified).

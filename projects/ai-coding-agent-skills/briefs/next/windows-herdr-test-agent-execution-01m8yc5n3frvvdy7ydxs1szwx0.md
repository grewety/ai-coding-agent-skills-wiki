---
title: Change Brief — Running AI Agents Inside Herdr for Windows Testing
type: brief
project: ai-coding-agent-skills
slug: windows-herdr-test-agent-execution
change_id: windows-herdr-test-agent-execution-01m8yc5n3frvvdy7ydxs1szwx0
github_issue: null
lane: next
status: brief
depends_on: herdr-windows-powershell-support-01m8y5q7s0gnf7ytnebb7s1qn1
scope_paths: skills/delivery-operations/release-train-supervisor, skills/delivery-operations/AGENTS.md, skills/autonomous-ai-agents/autonomous-implementation-review/references/terminal-adapters.md, skills/autonomous-ai-agents/AGENTS.md, docs/delivery-operations.md, docs/worker-runtime.md, docs/openspec-installation.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-workflow.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, openspec/specs/release-train-supervision, tests/terminal-adapters.test.mjs, tests/delivery-operations.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/documentation.test.mjs, tests/publishing.test.mjs, tests/local-profile-installation.test.mjs, tests/native-installation.test.mjs
scope_specs: release-train-supervision
updated: 2026-12-03
---

# Change Brief: Running AI Agents Inside Herdr for Windows Testing

## Goal

Enable repeatable, isolated execution of AI coding agents (`codex`, `claude`, `agy`, `grok`, `hermes`) inside Herdr on native Windows (`win32` + PowerShell `pwsh`) specifically for testing purposes—so operators and test suites can launch, prompt, observe, capture evidence from, and cleanly tear down live test-agent runs inside Windows Herdr tabs without interfering with active workspaces, personal agent profiles, or concurrent runtimes.

## Relationship to Existing Briefs

- **Builds on** [[herdr-windows-powershell-support-01m8y5q7s0gnf7ytnebb7s1qn1]] (`depends_on`), which establishes base Windows PowerShell (`pwsh`) Herdr executable resolution, `HERDR_ENV=1` vs. `herdr-core` named-pipe discovery, quoting parity, and core Driver supervision support (following [[cross-os-reliability-and-parallel-multi-operator-git-01m8y9jkqq5ex031d0gff059ed]] and [[windows-orca-adapter-and-live-verification-01m8y72ya7g5ej3t28ar4dshby]]).
- **Focused scope:** Whereas [[herdr-windows-powershell-support-01m8y5q7s0gnf7ytnebb7s1qn1]] brings Windows PowerShell parity to the general Herdr supervision adapter, this brief defines the dedicated **test-agent execution contract, isolation boundaries, capture/teardown harness, and multi-agent live test matrix** needed to run AI agents inside Windows Herdr for testing workflows, skills, and adapters.
- **Execution host note:** Like [[herdr-windows-powershell-support-01m8y5q7s0gnf7ytnebb7s1qn1]], implementation and offline tests do not need to run inside the Herdr Windows client; live Windows runs only require a running standalone `herdr` server (`%APPDATA%\herdr\herdr.sock`) driven from an unsandboxed Windows `pwsh` session.

## Problem Context

Running AI agents inside Herdr on Windows for testing introduces concrete operational risks beyond single-Driver supervision:

1. **Runtime & socket preflight ambiguity:** Windows Herdr hosts distinguish between standalone `herdr` server sessions (`HERDR_ENV=1`, `%APPDATA%\herdr\herdr.sock` / `$env:HERDR_SOCKET_PATH`) and `herdr-core` named-pipe panes (`HC_TERMINAL_SOCKET=\\.\pipe\herdr-core-<user>-default.sock`). Test runs launched without an explicit preflight fail opaquely with `server_not_running` or hit Windows sandbox blocks reaching `%USERPROFILE%\.herdr\...` and `%APPDATA%\herdr\herdr.sock`.
2. **State contamination across test and live sessions:** Launching real AI agents in Herdr tabs without strict isolation can mutate the operator's active repository checkout, shared `.git/worktrees/` locks, live delivery wiki state, or personal agent config/auth directories (`CODEX_HOME`, `CLAUDE_CONFIG_DIR`, `HERMES_HOME`, `%LOCALAPPDATA%\Hermes`, `~/.grok`, `~/.gemini`).
3. **Agent-specific lifecycle divergence on Windows ConPTY:**
   - Screen-manifest agents recognized by Herdr (`codex`, `claude`, `hermes`) support `herdr agent start` / `herdr agent prompt` / `herdr agent wait --timeout` (with `herdr agent explain --json` needed to guard `default_known_agent_idle_fallback` on unrecognized approval dialogs).
   - Detached-job or plain-terminal agents (`agy`, `grok`, or wrapped test commands) cannot rely on `herdr agent wait` alone and require PowerShell `$env:HERDR_AGENT = '<kind>'`, `herdr pane run` / `send-text` + `send-keys enter`, and handover-file + timeout-floor observation.
   - Non-interactive `pwsh` invocations under ConPTY can emit profile or Starship `TERM=dumb` banners into output streams, breaking naive JSON parsing and transcript assertions unless streams and shell startup (`-NoProfile`) are controlled.
4. **Leaked test tabs and orphan agent processes:** Failed or timed-out test runs can leave open Herdr tabs, orphaned ConPTY child processes, or uncleaned scratch worktrees/clones unless teardown is deterministic and idempotent.

## Scope

1. **Windows Herdr Test-Agent Preflight & Isolation Contract:**
   - Define an explicit preflight check for Windows test-agent runs that verifies `herdr.exe` reachability (`HERDR_BIN_PATH` / `PATHEXT` / `Path`), standalone `herdr` server readiness (`herdr tab list` / `HERDR_ENV=1` vs. `HC_TERMINAL_SOCKET`), and clear fail-closed diagnostics when running inside a restricted sandbox or `herdr-core`-only pane.
   - Define deterministic per-run isolation on native Windows:
     - Dedicated scratch clone or isolated scratch worktree outside the operator's live checkout, plus isolated `OPENSPEC_DELIVERY_RECORDS_ROOT` and `OPENSPEC_DELIVERY_CACHE_ROOT` under `$env:TEMP` or dedicated test scratch roots.
     - Explicit per-agent home/profile env scoping (`CODEX_HOME`, `CLAUDE_CONFIG_DIR`, `HERMES_HOME`, etc., honoring isolated test homes without leaking or mutating personal profiles).
     - Dedicated Herdr test workspace/tab naming with `--no-focus` so test runs never hijack focus or collide with active Driver tabs.
2. **Repeatable Test-Agent Lifecycle & Evidence Capture (Windows `pwsh`):**
   - Provide a documented and script-backed Windows Herdr test-agent execution flow (`preflight -> create isolated tab -> launch agent -> submit bounded test prompt -> monitor/wait -> collect transcript + handover/exit evidence -> guaranteed tab & scratch teardown`):
     - Support both **Herdr-recognized agents** (`herdr agent start`, `herdr agent prompt`, `herdr agent wait --timeout <ms>`, `herdr agent explain --json`) and **plain-terminal / detached-job agents** (`herdr pane run`, `herdr pane send-text` + `send-keys enter`, handover file + bounded timeout floor).
     - Guard against PowerShell profile noise (`pwsh -NoProfile` where appropriate, separating stderr diagnostics such as Starship `TERM=dumb` from structured JSON output) and preserve literal `$` / `USD` / single-quoted payloads `<= 650` chars.
     - Guarantee idempotent cleanup (`herdr tab close`, scratch directory quarantine/removal) on pass, fail, or timeout so aborted tests leave zero lingering tabs or dirty checkouts.
3. **Offline Unit/Fixture Tests & Bounded Live Multi-Agent Test Matrix:**
   - Add offline deterministic tests covering Windows Herdr test-agent preflight (`HERDR_ENV` vs. `HC_TERMINAL_SOCKET`, `server_not_running`), isolated env, home, and scratch path construction on `win32`, agent-mode routing (recognized `herdr agent *` vs. plain-terminal / detached-job fallback), JSON output parsing under stderr noise, and guaranteed teardown on error/timeout.
   - Execute a bounded live verification pass on native Windows (`win32` + `pwsh` + pinned `herdr 0.9.5+`) running real test agents inside isolated Herdr tabs—proving at least one Herdr-recognized agent (e.g., `codex`) and one detached-job or plain-terminal agent (e.g., `agy` or `grok`) through launch, prompt delivery, bounded execution/observation, transcript/handover capture, and clean tab teardown, recording pinned versions and results in private verification records.
4. **Synchronized Skills, Docs & Companion Wiki Closeout:**
   - Update `skills/delivery-operations/release-train-supervisor/`, `skills/autonomous-ai-agents/autonomous-implementation-review/references/terminal-adapters.md` (in place, without adding new files), `docs/delivery-operations.md`, `docs/worker-runtime.md`, and required `PROJECT.md` `parallel_companions` so the Windows Herdr test-agent workflow and per-agent qualification matrix are documented truthfully.
   - **Companion wiki closeout (separate repository `ai-coding-agent-skills-wiki`):** Mirror verified Windows Herdr test-agent runbook guidance and any newly discovered Windows ConPTY/Herdr quirks into `runbooks/adapters/herdr.md`, `runbooks/adapters/README.md`, and `runbooks/pitfalls.md`.

## Hard Invariants

- **Strict test/live isolation:** Test-agent runs inside Windows Herdr MUST use isolated scratch clones/worktrees, isolated records/cache roots, and isolated test homes/profiles; they must never mutate the operator's active checkout, live wiki state, or personal agent credentials/config.
- **Explicit adapter selection & fail-closed preflight:** Never silently fall back from Herdr to Orca or bare shells when Herdr server attachment is unavailable (`server_not_running` or `herdr-core`-only pane), and never spawn duplicate/untracked test panes on ambiguous transport errors.
- **Bounded execution & guaranteed teardown:** Every live test-agent wait MUST set an explicit timeout (`--timeout <ms>` plus outer timeout floor), and test teardown MUST close created Herdr tabs and release scratch state even when the agent fails or times out.
- **Truthful per-agent qualification:** Only advertise an AI agent CLI (`codex`, `claude`, `agy`, `grok`, `hermes`) as live-verified for Windows Herdr testing after a pinned live run proves launch, prompt delivery, observation, and cleanup; mark unverified agents explicitly as unqualified or plain-terminal fallback.
- **Packaging & public-repo hygiene:** Keep `autonomous-implementation-review` strictly within its 50-file packaging cap (`tests/well-known-skills.test.mjs`), keep `release-train-supervisor` within packaging limits, and keep all tracked files free of machine-local paths, usernames, credentials, and private host configs.

## Non-Goals

- Replacing the repository's fast offline Node test suite (`npm test`) with live LLM/agent runs in default CI (live Windows Herdr agent tests remain explicit opt-in / bounded qualification runs).
- Patching upstream Herdr Windows binaries, ConPTY internals, or vendor agent hooks.
- Supporting legacy Windows PowerShell 5.1 or `cmd.exe` (`pwsh` 7+ is the target shell).

## Done Looks Like

- Operators have a deterministic, documented, and script-supported workflow to launch and test AI agents inside Herdr on native Windows (`win32` + `pwsh`) with isolated scratch workspaces, isolated agent homes, bounded waits, evidence capture, and guaranteed tab cleanup.
- Offline unit/fixture tests covering Windows Herdr test-agent preflight, isolation, per-agent routing, stderr/JSON separation, and failure teardown pass across Linux, macOS, and Windows alongside full repository gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`).
- A bounded live qualification record on native Windows (`win32` + `pwsh` + pinned `herdr 0.9.5+`) verifies end-to-end test-agent execution and teardown for the targeted agents inside isolated Herdr tabs (with any upstream limitation explicitly recorded as fail-closed fallback).
- Packaged skills, `docs/delivery-operations.md`, `docs/worker-runtime.md`, and `PROJECT.md` `parallel_companions` are synchronized, with companion wiki runbook alignment queued for closeout.

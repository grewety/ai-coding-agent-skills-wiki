---
title: Change Brief — Running AI Agents Inside Herdr on Windows (Regular Multiplexer & Isolated Testing)
type: brief
project: ai-coding-agent-skills
slug: windows-herdr-test-agent-execution
change_id: windows-herdr-test-agent-execution-01m8yc5n3frvvdy7ydxs1szwx0
github_issue: 217
prs: "218, 219"
lane: shipped
status: shipped
stage: pr-open
worktree_head: aff0acf
next_action: "Monitoring PR #218 3-OS CI and Aikido checks for zero-touch merge, archive, and companion wiki closeout"
priority: 5
depends_on: windows-orca-adapter-and-live-verification-01m8y72ya7g5ej3t28ar4dshby, herdr-windows-powershell-support-01m8y5q7s0gnf7ytnebb7s1qn1
scope_paths: skills/delivery-operations/release-train-supervisor, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, docs/worker-runtime.md, docs/openspec-installation.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-workflow.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, openspec/specs/release-train-supervision, tests/herdr-selection.test.mjs, tests/delivery-operations.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: release-train-supervision
updated: 2026-12-05
shipped_date: 2026-12-05
shipped_commit: 5fdbdfa
receipt_sha256: none
summary: "Implemented dual regular worktree-bound multiplexer and strict-isolation test profiles for native Windows PowerShell Herdr Core hc.exe 0.1.23 with descriptor-based O_NOFOLLOW custody, live regular claude/codex and test-isolation qualification, synced herdr.md adapter, and archived cleanly."
---

# Change Brief: Running AI Agents Inside Herdr on Windows (Regular Multiplexer & Isolated Testing)

## Goal

Enable repeatable, first-class execution of AI coding agents (`codex`, `claude`, `agy`, `grok`, `hermes`) inside Herdr on native Windows (`win32` + PowerShell `pwsh`) for **both regular multiplexing (e.g., running live Drivers and implementer panes in real worktrees) and isolated testing**—so operators, Supervisors, and test suites can launch, prompt, observe, capture evidence from, and cleanly tear down live AI agent runs inside Windows Herdr Core (`hc.exe 0.1.23+`) terminals without interfering with unrelated sessions, focus, or concurrent runtimes.

## Relationship to Existing Briefs

- **Builds on** [[herdr-windows-powershell-support-01m8y5q7s0gnf7ytnebb7s1qn1]] (`depends_on`), which establishes base Windows PowerShell (`pwsh`) Herdr executable resolution, `HERDR_ENV=1` vs. `herdr-core` named-pipe discovery, quoting parity, and core Driver supervision support (following [[cross-os-reliability-and-parallel-multi-operator-git-01m8y9jkqq5ex031d0gff059ed]] and [[windows-orca-adapter-and-live-verification-01m8y72ya7g5ej3t28ar4dshby]]).
- **Unified dual-profile scope (`regular` multiplexer + `test` isolation):** Whereas [[herdr-windows-powershell-support-01m8y5q7s0gnf7ytnebb7s1qn1]] established base Windows PowerShell Herdr Core (`hc.exe 0.1.23`) observation and a disposable echo pilot, this brief defines the full **Windows Herdr multi-agent execution contract, dual execution profiles (`regular` worktree-bound Driver/implementer multiplexing vs. `test` strict-isolation scratch mode), lifecycle/evidence/teardown harness, and multi-agent live qualification matrix**.
- **Wave 3 parallelism boundary (`autonomous-implementation-review` / `openspec-delivery` deferred to follow-up):** This change owns `skills/delivery-operations/release-train-supervisor/`, `docs/delivery-operations.md`, `docs/worker-runtime.md`, and `openspec/specs/release-train-supervision/`, leaving `skills/autonomous-ai-agents/autonomous-implementation-review/` and `skills/software-development/openspec-delivery/` untouched so it stays 100% file-disjoint from parallel sibling [[legacy-test-suite-windows-macos-portability-01m90qxq5yq8qrjmskk1g3w1m9]] (#216). Direct `autonomous-implementation-review` implementer-runtime code integration (`herdr-pane-state.mjs`, `terminal-adapters.mjs`, `implementer-runtime.mjs`) is tracked in follow-up brief [[windows-herdr-implementer-runtime-multiplexing-01m939hvt215m4r9vv7nvxkceq]] after #216 and #217 ship.
- **Execution host note:** Like [[herdr-windows-powershell-support-01m8y5q7s0gnf7ytnebb7s1qn1]], implementation and offline tests do not need to run inside the Herdr Windows client; live Windows runs use **Herdr Core (`hc.exe` `0.1.23+`)** over `\\.\pipe\herdr-core-<user>-default.sock` (never calling `hc server stop`/`restart` on the operator's live core, passing `codex --no-daemon` inside `hc`, and using `HC_SESSION` + scratch config isolation in `test` mode while targeting approved linked worktrees in `regular` mode), or optionally standalone `herdr.exe` (`%APPDATA%\herdr\herdr.sock`) from an unsandboxed Windows `pwsh` session.

## Problem Context

Running AI agents inside Herdr on Windows for testing introduces concrete operational risks beyond single-Driver supervision:

1. **Runtime & socket preflight ambiguity:** Windows Herdr hosts distinguish between current **Herdr Core (`hc.exe` `0.1.23+`)** named-pipe sessions (`HC_SCOPE`, `HC_TERMINAL_ID`, `HC_TERMINAL_SOCKET=\\.\pipe\herdr-core-<user>-default.sock`, live when Herdr Desktop is running) and legacy standalone **`herdr.exe` (`0.9.5`)** sessions (`HERDR_ENV=1`, `%APPDATA%\herdr\herdr.sock` / `$env:HERDR_SOCKET_PATH`). Test runs must target `hc.exe` cleanly (isolating via `HC_SESSION` + scratch config paths without ever calling `hc server stop`/`restart` on the user's live core, and passing `--no-daemon` to `codex`) and fail closed with actionable diagnostics if neither runtime is reachable.
2. **State contamination across test and live sessions:** Launching real AI agents in Herdr tabs without strict isolation can mutate the operator's active repository checkout, shared `.git/worktrees/` locks, live delivery wiki state, or personal agent config/auth directories (`CODEX_HOME`, `CLAUDE_CONFIG_DIR`, `HERMES_HOME`, `%LOCALAPPDATA%\Hermes`, `~/.grok`, `~/.gemini`).
3. **Agent-specific lifecycle divergence on Windows ConPTY:**
   - Screen-manifest agents recognized by Herdr (`codex`, `claude`, `hermes`) support `herdr agent start` / `herdr agent prompt` / `herdr agent wait --timeout` (with `herdr agent explain --json` needed to guard `default_known_agent_idle_fallback` on unrecognized approval dialogs).
   - Detached-job or plain-terminal agents (`agy`, `grok`, or wrapped test commands) cannot rely on `herdr agent wait` alone and require PowerShell `$env:HERDR_AGENT = '<kind>'`, `herdr pane run` / `send-text` + `send-keys enter`, and handover-file + timeout-floor observation.
   - Non-interactive `pwsh` invocations under ConPTY can emit profile or Starship `TERM=dumb` banners into output streams, breaking naive JSON parsing and transcript assertions unless streams and shell startup (`-NoProfile`) are controlled.
4. **Leaked test tabs and orphan agent processes:** Failed or timed-out test runs can leave open Herdr tabs, orphaned ConPTY child processes, or uncleaned scratch worktrees/clones unless teardown is deterministic and idempotent.

## Scope

1. **Windows Herdr Agent Preflight & Dual-Profile Contract (`regular` Multiplexer + `test` Isolation):**
   - Define an explicit preflight check for Windows agent runs that verifies `hc.exe` (`hc server status`) and/or `herdr.exe` reachability (`HERDR_BIN_PATH` / `PATHEXT` / `Path`), active transport (`HC_SCOPE` / `HC_TERMINAL_ID` / `HC_TERMINAL_SOCKET` vs. `HERDR_ENV=1` / `%APPDATA%\herdr\herdr.sock`), and clear fail-closed diagnostics when running inside a restricted sandbox or unattached session.
   - Support two explicit execution profiles sharing the same Windows Herdr Core (`hc.exe 0.1.23+`) engine:
     - **`regular` (Driver / implementer multiplexer profile):** Launches and multiplexes live AI coding agents (`codex --no-daemon`, `claude`, `agy`, `grok`, `hermes`) in dedicated non-focus-hijacking Herdr Core terminals (`hc run --bg --name <name> --cwd <worktree>`) bound to an operator-approved linked Git worktree, retaining runtime/terminal/worktree identity (`coreId`, `address`, `created_ms`, `pid`, `dev:ino`), preserving operator-approved records/cache and agent profiles, supporting bounded prompt delivery + observation (`hc wait`/`hc get`/`hc read` + handover file), and tearing down only the owned terminal on completion.
     - **`test` (strict-isolation scratch profile):** Enforces deterministic test/live isolation on top of the same engine—dedicated `HC_SESSION` + scratch config paths (never invoking `hc server stop`/`restart` on the operator's live core), dedicated scratch clone/worktree outside the operator's live checkout, isolated `OPENSPEC_DELIVERY_RECORDS_ROOT` and `OPENSPEC_DELIVERY_CACHE_ROOT`, explicit per-agent isolated home/profile env scoping (`CODEX_HOME`, `CLAUDE_CONFIG_DIR`, `HERMES_HOME`, etc.), and guaranteed scratch cleanup.
2. **Repeatable Multi-Agent Lifecycle & Evidence Capture (Windows `pwsh`):**
   - Provide a documented and script-backed Windows Herdr agent execution flow (`preflight -> create named terminal/tab -> launch agent -> submit bounded prompt -> monitor/wait -> collect transcript + handover/exit evidence -> guaranteed owned terminal/tab & optional scratch teardown`) usable for both `regular` Driver/implementer multiplexing and `test` runs:
     - Support **Herdr Core (`hc.exe`)** (`hc run --bg --name <name> --cwd <dir>`, `hc send`, `hc keys`, `hc wait <t>` / `hc wait --children`, `hc read`, `hc get`, `hc kill`, `hc rm`) alongside legacy standalone **`herdr.exe`** (`herdr agent start/prompt/wait/explain` and `herdr pane run/send-text/send-keys/read`).
     - Guard against PowerShell profile noise (`pwsh -NoProfile` where appropriate, separating stderr diagnostics such as Starship `TERM=dumb` from structured JSON output) and preserve literal `$` / `USD` / single-quoted payloads `<= 650` chars (plus non-argv file-pointer handoff for longer Driver/implementer instructions).
     - Guarantee idempotent owned-terminal cleanup (`hc kill` + `hc rm` or `herdr tab close`, plus scratch directory removal in `test` mode) on pass, fail, or timeout without ever disturbing unrelated live terminals or the shared `hc` core server.
3. **Offline Unit/Fixture Tests & Bounded Live Multi-Agent Qualification Matrix:**
   - Add offline deterministic tests covering Windows Herdr preflight (`HERDR_ENV` vs. `HC_TERMINAL_SOCKET`, `server_not_running`), dual-profile env/worktree/home/scratch construction on `win32` (`regular` worktree-bound multiplexer vs. `test` strict isolation), agent-mode routing (recognized `herdr agent *` vs. `hc.exe` Core / plain-terminal / detached-job fallback, including `codex --no-daemon`), JSON output parsing under stderr noise, and guaranteed teardown on error/timeout.
   - Execute a bounded live verification pass on native Windows (`win32` + `pwsh` + pinned `hc.exe 0.1.23+` Herdr Core, and optionally standalone `herdr.exe 0.9.5+`) running real AI agents inside Windows Herdr Core terminals—proving at least one Herdr-recognized agent (e.g., `codex --no-daemon`) and one second agent (`agy` or `claude`) through launch, prompt delivery, bounded execution/observation, transcript/handover capture, and clean owned-terminal teardown, recording pinned versions and results in private verification records.
4. **Synchronized Skills, Docs & Companion Wiki Closeout:**
   - Update `skills/delivery-operations/release-train-supervisor/`, `docs/delivery-operations.md`, `docs/worker-runtime.md`, and required `PROJECT.md` `parallel_companions` so both the regular Windows Herdr Core Driver/implementer multiplexing workflow and the isolated test-agent profile + per-agent qualification matrix are documented truthfully (keeping `autonomous-implementation-review` and `openspec-delivery` untouched in Wave 3 so this change remains file-disjoint from [[legacy-test-suite-windows-macos-portability-01m90qxq5yq8qrjmskk1g3w1m9]]).
   - **Companion wiki closeout (separate repository `ai-coding-agent-skills-wiki`):** Mirror verified Windows Herdr regular-multiplexer + test-agent runbook guidance and any newly discovered Windows ConPTY/Herdr quirks into `runbooks/adapters/herdr.md`, `runbooks/adapters/README.md`, and `runbooks/pitfalls.md`.

## Hard Invariants

- **Explicit profile separation (`regular` vs. `test`):** `test` profile runs inside Windows Herdr MUST enforce strict scratch clone/worktree, records/cache, and agent-home isolation (never mutating the operator's active checkout, live wiki state, or personal agent profiles); `regular` profile runs MUST explicitly bind to an operator-approved linked worktree + retained terminal identity (`coreId`, `address`, `created_ms`, `pid`, `dev:ino`) and never touch unrelated terminals or call `hc server stop`/`restart`.
- **Explicit adapter selection & fail-closed preflight:** Never silently fall back from Herdr to Orca or bare shells when Herdr server attachment is unavailable (`server_not_running` or ambiguous `HERDR_ENV=1` + Core pipe), and never spawn duplicate/untracked terminals on ambiguous transport errors.
- **Bounded execution & guaranteed owned-terminal teardown:** Every live wait MUST set an explicit timeout (`--timeout <seconds|ms>` plus outer timeout floor), and teardown MUST close only the owned Herdr terminal/tab (plus scratch state in `test` mode) even when the agent fails or times out.
- **Truthful per-agent qualification:** Only advertise an AI agent CLI (`codex`, `claude`, `agy`, `grok`, `hermes`) as live-verified for Windows Herdr execution after a pinned live run proves launch, prompt delivery, observation, and cleanup; mark unverified agents explicitly as unqualified or plain-terminal fallback.
- **Packaging & public-repo hygiene:** Keep `autonomous-implementation-review` untouched (strictly within its 50-file packaging cap in `tests/well-known-skills.test.mjs`), keep `release-train-supervisor` within packaging limits, and keep all tracked files free of machine-local paths, usernames, credentials, and private host configs.

## Non-Goals

- Replacing the repository's fast offline Node test suite (`npm test`) with live LLM/agent runs in default CI (live Windows Herdr agent tests remain explicit opt-in / bounded qualification runs).
- Patching upstream Herdr Windows binaries, ConPTY internals, or vendor agent hooks.
- Supporting legacy Windows PowerShell 5.1 or `cmd.exe` (`pwsh` 7+ is the target shell).

## Done Looks Like

- Operators have a deterministic, documented, and script-supported workflow to launch and test AI agents inside Herdr on native Windows (`win32` + `pwsh`) with isolated scratch workspaces, isolated agent homes, bounded waits, evidence capture, and guaranteed tab cleanup.
- Offline unit/fixture tests covering Windows Herdr test-agent preflight, isolation, per-agent routing, stderr/JSON separation, and failure teardown pass across Linux, macOS, and Windows alongside full repository gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`).
- A bounded live qualification record on native Windows (`win32` + `pwsh` + pinned `hc.exe 0.1.23+` Herdr Core, and optionally standalone `herdr 0.9.5+`) verifies end-to-end test-agent execution and teardown for the targeted agents inside isolated Herdr terminals/tabs (with any upstream limitation explicitly recorded as fail-closed fallback).
- Packaged skills, `docs/delivery-operations.md`, `docs/worker-runtime.md`, and `PROJECT.md` `parallel_companions` are synchronized, with companion wiki runbook alignment queued for closeout.

---
title: Change Brief — Herdr Support and Verification on Windows PowerShell
type: brief
project: ai-coding-agent-skills
slug: herdr-windows-powershell-support
change_id: herdr-windows-powershell-support-01m8y5q7s0gnf7ytnebb7s1qn1
github_issue: 210
prs: "214, 215"
lane: shipped
status: shipped
stage: archiving
worktree_head: b896f93
next_action: "Merge archive PR #215 after 3-OS CI passes, clean up archive-210 worktree, brief-ship #210, and run Wave 2 wave-recap"
priority: 8
depends_on: windows-orca-adapter-and-live-verification-01m8y72ya7g5ej3t28ar4dshby, delivery-speed-ci-and-review-reliability-01m92f85zz6rpfzeq1rfh8yb6g
scope_paths: skills/delivery-operations/release-train-supervisor, skills/delivery-operations/AGENTS.md, skills/autonomous-ai-agents/autonomous-implementation-review/references/terminal-adapters.md, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/herdr-pane-state.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/herdr_lifecycle_watch.mjs, skills/autonomous-ai-agents/AGENTS.md, docs/delivery-operations.md, docs/openspec-installation.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/worker-runtime.md, docs/openspec-workflow.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, openspec/specs/release-train-supervision, tests/terminal-adapters.test.mjs, tests/herdr-pane-state.test.mjs, tests/herdr-lifecycle-watch.test.mjs, tests/herdr-selection.test.mjs, tests/delivery-operations.test.mjs, tests/documentation.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: release-train-supervision
updated: 2026-12-05
shipped_date: 2026-12-05
shipped_commit: 457c9d7
receipt_sha256: none
summary: "Added and live-verified native Windows PowerShell Herdr Core hc.exe 0.1.23 supervision support, promoted release-train-supervision delta, and synced wiki adapters"
---

# Change Brief: Herdr Support and Verification on Windows PowerShell

## Goal

Extend and live-verify Herdr supervision support on native Windows (`win32`) running PowerShell (`pwsh`), so operators using Herdr on Windows get the same deterministic, fail-closed Driver launch, prompting, monitoring, and recovery experience that is currently verified only on Linux/POSIX shells.

## Empirical Evidence (Live Windows + PowerShell Audits, 2026-12-03 & 2026-12-05)

Auditing this vault and a live Windows PowerShell (`pwsh`) host revealed two distinct Herdr runtimes on Windows plus concrete POSIX assumptions:

1. **Two distinct Herdr CLIs & IPC transports on Windows (`herdr-core` / `hc.exe` vs. legacy standalone `herdr.exe`):**
   - **Current Herdr Desktop (`herdr-app.exe` + `herdr-core.exe`, CLI `hc.exe` `0.1.23` — verified LIVE 2026-12-05):** Starting Herdr for Windows runs `herdr-core` over the Windows named pipe `\\.\pipe\herdr-core-<user>-default.sock` and exports `HC_SCOPE`, `HC_TERMINAL_ID`, and `HC_TERMINAL_SOCKET` inside panes (leaving `HERDR_ENV` unset). `hc --skill` confirms `hc` is the current `herdr-core` CLI (`hc server status`, `hc ls`, `hc run --bg --name <name> --cwd <dir> ...`, `hc send`, `hc keys`, `hc wait`, `hc read`, `hc get`, `hc kill`, `hc rm`), and `hc server status` / `hc ls` succeed with exit `0` directly from Orca/PowerShell without manual socket overrides. Note: `hc --skill` requires `codex --no-daemon` inside `hc`, and tests MUST isolate via `HC_SESSION` + scratch config paths without ever calling `hc server stop`/`restart` on the user's live core.
   - **Legacy standalone `herdr.exe` (`0.9.5` at `%USERPROFILE%\.herdr\packages\standalone\releases\0.9.5-x86_64-pc-windows-msvc\herdr.exe`):** Uses `HERDR_ENV=1` and `%APPDATA%\herdr\herdr.sock` (`$env:HERDR_SOCKET_PATH`, headless via `herdr server`). Calling standalone `herdr.exe tab list` against a `herdr-core` Desktop session fails closed with `server_not_running` (even when `HERDR_SOCKET_PATH` is pointed at `\\.\pipe\herdr-core-<user>-default.sock`).
2. **POSIX-only shell syntax across Herdr and coupled runbooks/adapters:**
   - Environment loading uses `set -a; source …; set +a` and inline `HERDR_AGENT=<kind> <cmd>` prefixes (both invalid in PowerShell, which requires `$env:VAR = ...`).
   - Quoting and escaping rules assume POSIX `sh`/`zsh` (`\$openspec-...` backslash escaping inside double quotes, single-quote rules, `${TMPDIR:-/tmp}` quarantine paths, and `if herdr agent get <pane_id> >/dev/null 2>&1; then ... fi` monitor loops in sibling adapters).
   - SSH agent setup assumes POSIX `SSH_AUTH_SOCK` / `agent-environment` files rather than Windows OpenSSH Agent named pipes (`\\.\pipe\openssh-ssh-agent`).
   - Non-interactive `pwsh` invocations inside ConPTY/dumb terminals can emit Starship prompt diagnostics (`[ERROR] - (starship::print): Under a 'dumb' terminal (TERM=dumb).`) before JSON CLI output, which breaks naive JSON stdout parsing if stderr/stdout are merged.
3. **Hardcoded POSIX `herdr` invocation in packaged scripts & unverified ConPTY lifecycle:**
   - `skills/delivery-operations/release-train-supervisor/scripts/handover-write.mjs` (`reportHerdr()`) hardcodes `HERDR_ENV === "1"` and `execFileSync("herdr", ...)` without honoring `HERDR_BIN_PATH` / Windows `PATHEXT` (`.exe`) lookup or diagnosing `HC_TERMINAL_SOCKET` (`herdr-core`) vs standalone `herdr` socket mismatches.
   - `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/herdr-pane-state.mjs` and `herdr_lifecycle_watch.mjs` also invoke bare `"herdr"` directly without Windows executable resolution.
   - Core Herdr pane/agent commands (`herdr tab create --cwd ... --no-focus`, `herdr agent start`, `herdr agent prompt`, `herdr agent wait --timeout`, `herdr pane run/send-text/send-keys/read`, `herdr integration status`) have not been live-qualified on Windows ConPTY + PowerShell.
   - *(Companion wiki note: the optional `SessionStart` recap wrapper `runbooks/adapters/session-start-recap.sh` lives exclusively in `ai-coding-agent-skills-wiki`, not in `grewety/ai-coding-agent-skills`; its `sh`-free direct `node scripts/wiki.mjs recap` replacement is tracked for companion wiki closeout.)*

## Preparation & Execution Notes

- **No requirement to stay inside the Herdr Windows client:** Implementation, documentation, and offline `win32` unit/fixture tests can run from Orca, Windows Terminal, Antigravity, Linux, or macOS.
- **Live Windows qualification routes (2026-12-05 verified):**
  - **Primary Windows route — Herdr Core (`hc.exe` `0.1.23+`):** When Herdr Desktop (`herdr-app.exe` / `herdr-core.exe`) is running, `hc.exe server status` and `hc.exe ls` work directly from Orca or unsandboxed `pwsh` over `\\.\pipe\herdr-core-<user>-default.sock` (`HC_SCOPE`, `HC_TERMINAL_ID`, `HC_TERMINAL_SOCKET`). Run `hc --skill` before implementation to verify exact subcommand flags; pass `--no-daemon` when launching `codex` inside `hc`, and never run `hc server stop`/`restart` against the operator's live core.
  - **Secondary/legacy route — standalone `herdr.exe` (`0.9.5+`):** Supports headless `herdr server` (per `herdr --help`) or an interactive `herdr` TUI session serving `%APPDATA%\herdr\herdr.sock` (`HERDR_ENV=1`). Drive from an unsandboxed Windows `pwsh` session if testing standalone `herdr.exe`.

## Scope

1. **Dual Windows Herdr Runtime & Transport Contract (`hc.exe` `herdr-core` + standalone `herdr.exe`):**
   - Support current **Herdr Core (`hc.exe`)** sessions (`HC_SCOPE`, `HC_TERMINAL_ID`, `HC_TERMINAL_SOCKET=\\.\pipe\herdr-core-<user>-default.sock`, `hc server status`, `hc ls`, `hc run --bg --name <name> --cwd <dir>`, `hc send`, `hc keys`, `hc wait`, `hc read`, `hc get`, `hc kill`, `hc rm`, `codex --no-daemon`) alongside legacy standalone **`herdr.exe`** sessions (`HERDR_ENV=1`, `$env:HERDR_BIN_PATH`, `%APPDATA%\herdr\herdr.sock` / `$env:HERDR_SOCKET_PATH`).
   - Define fail-closed preflight checks and actionable diagnostics when `herdr.exe` is invoked against a `herdr-core`-only host (`server_not_running` → route explicitly to `hc.exe` or start standalone `herdr server`, never silently switch adapters or spawn untracked panes).
   - Fix Windows executable resolution (`hc.exe` / `herdr.exe`, `HERDR_BIN_PATH`, `PATHEXT`, case-insensitive `Path`/`PATH`) and `HERDR_ENV` / `HC_TERMINAL_ID` + `HC_TERMINAL_SOCKET` handling in `skills/delivery-operations/release-train-supervisor/scripts/handover-write.mjs` (`reportHerdr()`) and `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/herdr-pane-state.mjs` / `herdr_lifecycle_watch.mjs`.
2. **Native PowerShell (`pwsh`) Ergonomics & Quoting Parity:**
   - Provide verified PowerShell (`pwsh`) command equivalents alongside POSIX `sh` examples for:
     - Tab/pane launch (`herdr tab create --workspace <ws> --cwd "<path>" --label <label> --no-focus`, `Start-Sleep -Seconds 2`, `$env:HERDR_AGENT = '<kind>'`).
     - Secret/environment loading and Windows OpenSSH Agent checks (without POSIX `set -a; source` or `agent-environment` assumptions).
     - Literal 1-line grant triggers (`<= 650` chars, single-quoted `'...'` with spelled-out `USD` caps, PowerShell backtick escaping when double quotes are unavoidable, and `$openspec-...` preservation).
     - Plain-terminal fallback (`herdr pane run`, `herdr pane send-text`, `herdr pane send-keys`, `herdr pane read`) and fast-wakeup wait (`herdr agent wait <pane_or_name> --timeout <ms>` plus PowerShell monitor fallback).
     - Non-destructive quarantine paths using `$env:TEMP` / XDG/Windows local state paths instead of `${TMPDIR:-/tmp}`.
     - Guard against Windows sandbox/profile quirks (e.g., `herdr.exe` under `%USERPROFILE%\.herdr\...` outside workspace sandboxes, and non-JSON prompt/profile noise such as Starship `TERM=dumb` messages).
3. **Offline Fixture Tests & Live Windows PowerShell Qualification:**
   - Add automated unit/fixture tests covering Windows Herdr executable resolution (`HERDR_BIN_PATH` / `PATHEXT` / `Path`), preflight discovery (`HERDR_ENV` vs `HC_TERMINAL_SOCKET`, `server_not_running` fail-closed diagnostics), `handover-write.mjs --report-herdr` on `win32`, and PowerShell prompt quoting.
   - Run a bounded live qualification pass on native Windows (`win32`) + PowerShell (`pwsh`) proving the live **Herdr Core (`hc.exe` `0.1.23+`)** lifecycle (`hc server status`, `hc run --bg --name ... --cwd ...`, `hc wait`, `hc send` preserving literal `$` / `USD` text, `hc read`, `hc get`, `hc kill` / `hc rm`, and `driver-handover.json` reconciliation — and optionally standalone `herdr.exe` `0.9.5+` if running), recording pinned versions and results in private verification records.
4. **Synchronized Skill & Documentation Updates:**
   - Update `skills/delivery-operations/release-train-supervisor/`, `skills/autonomous-ai-agents/autonomous-implementation-review/references/terminal-adapters.md` (plus its Herdr helper scripts without adding new files), `docs/delivery-operations.md`, and required `PROJECT.md` `parallel_companions` so Windows PowerShell Herdr support is documented truthfully with its verified scope and prerequisites.
   - **Companion wiki closeout (separate repository `ai-coding-agent-skills-wiki`):** Once shipped, mirror the verified Windows PowerShell rules into `runbooks/adapters/herdr.md`, `runbooks/adapters/grok.md`, `runbooks/adapters/codex.md`, `runbooks/adapters/README.md`, `runbooks/supervisor-dispatch.md`, and `runbooks/pitfalls.md`, and replace the wiki-local `session-start-recap.sh` `sh` invocation with direct cross-platform `node scripts/wiki.mjs recap`.

## Hard Invariants

- **Explicit adapter selection & fail-closed discovery:** Presence of `HERDR_ENV`, `HC_TERMINAL_ID`, or `HC_TERMINAL_SOCKET` is discovery evidence only; missing server attachment (`server_not_running`) or ambiguous pane bindings must fail closed with an actionable diagnostic rather than silently switching adapters or launching duplicate Drivers.
- **No regression to verified Linux/macOS Herdr or Orca routes:** Existing Linux/macOS Herdr workflows and Orca WSL2/macOS workflows must continue passing unchanged.
- **Truthful platform claims only:** Do not advertise a Windows PowerShell Herdr capability (such as `herdr agent wait` or `herdr integration`) as supported unless it has been live-verified on pinned Windows + PowerShell + Herdr or explicitly scoped as unverified/fallback.
- **Packaging file-count ceiling:** `autonomous-implementation-review` is at the exact 50-file cap (`tests/well-known-skills.test.mjs` asserts `skill.files.length === 50`); modify existing helper files in place and do not add new files inside `autonomous-implementation-review`.
- **Public-repo hygiene:** Keep all examples, tests, and docs free of machine-local paths, usernames, and private host configs.

## Non-Goals

- Replacing Herdr or Orca, patching upstream Herdr binaries/hooks, or supporting legacy Windows PowerShell 5.1 / `cmd.exe` unless verified separately (`pwsh` 7+ is the target shell).
- Making Herdr mandatory for Windows users (standalone terminals and Orca remain valid alternatives).

## Done Looks Like

- Offline tests cover Windows Herdr executable resolution, discovery (`HERDR_ENV` vs `HC_TERMINAL_SOCKET`), `server_not_running` fail-closed handling, `handover-write.mjs --report-herdr` on `win32`, and PowerShell quoting/env rules, and pass on Linux, macOS, and Windows (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`).
- A bounded live verification record on native Windows (`win32`) + PowerShell (`pwsh`) + pinned `herdr 0.9.5+` proves end-to-end tab launch, prompt submission, wakeup/readback, and cleanup (or explicitly documents any upstream Herdr Windows limitation as fail-closed fallback).
- Packaged skills (`release-train-supervisor`, `autonomous-implementation-review`) and `docs/delivery-operations.md` reflect the verified Windows PowerShell Herdr support without Linux-only assumptions, with companion wiki runbook alignment (including `sh`-free `SessionStart` recap) queued for closeout.

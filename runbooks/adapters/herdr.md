---
title: Herdr Adapter
type: runbook
updated: 2026-12-05
---

# Herdr Adapter

Pane and agent host for a Driver session: POSIX standalone **`herdr` (`0.9.5+`, requires `HERDR_ENV=1`)** and native-Windows PowerShell 7+ (`pwsh`) **Herdr Core (`hc.exe` `0.1.23`, live-verified)** over the Windows named pipe (`HC_SCOPE`, `HC_TERMINAL_ID`, `HC_TERMINAL_SOCKET`). Pair it with the Supervisor harness adapter.

1. **Check agent support before relying on `herdr agent *` ([Herdr Agents Docs](https://herdr.dev/tui/docs/agents/)):**
   - Confirm Herdr recognizes the Driver with `herdr agent get <pane_id>` (and check `herdr integration status` when needed).
   - **Integration boundaries:** `omp` and `mastracode` have **no** screen fallback—their state requires `herdr integration install omp|mastracode`. For `codex`, `claude`, `hermes`, `grok`, `antigravity-cli`, `cursor`, `copilot`, `devin`, `droid`, `qodercli`, `qwen`, and `letta`, `herdr integration install <target>` adds resumable session identity (using `CODEX_HOME`, `CLAUDE_CONFIG_DIR`, `HERMES_HOME`, etc. when set) while `working`/`idle`/`blocked` comes from Herdr's screen/OSC manifests.
   - **Wrappers, nested `tmux`, and detached jobs:** Prefix host sandbox wrappers with `HERDR_AGENT=<kind>` so process detection is not masked, skip nested `tmux` inside Herdr (`HERDR_ENV != 1`), and do **not** rely on `herdr agent wait` for `agy` or `grok` Drivers whose background tasks outlive prompt `idle`. Unrecognized CLIs run normally as **plain terminals** (pane commands only).
2. **Launch in a dedicated worktree tab:**
   - Create background Driver tabs with `herdr tab create --workspace <ws> --cwd "$WT" --label <label> --no-focus` (never steal focus from the operator's active pane) and wait `sleep 2` before `herdr agent start` (or confirm an interactive shell prompt via `herdr pane read`) so shell-startup prompts (e.g., `oh-my-zsh`) do not eat leading command characters. Source the SSH agent environment from `_meta/local.md` and any env-secret file with `set -a; source …; set +a`. Once the change worktree exists, launch execution and `finish` in a fresh tab rooted in that worktree, with the records root and the repo root added as extra directories, and close idle tabs from completed phases.
   - **Supported agent:** At an interactive shell prompt, prefer `herdr agent start <name> --kind <kind> --pane <pane_id> -- <agent-args...>` (waits up to 30s for interactive readiness).
   - **Plain-terminal fallback:** Use `herdr pane run <pane_id> '<cmd>'` (positional pane id, no `--` before `<cmd>`; escape skill commands inside double quotes as `\$openspec-...` and put `--` before the prompt), then confirm startup with `herdr pane read <pane_id>`.
3. **Relay prompts & operator decisions (`<= 650`-char 1-line trigger):**
   - Write `$RECORDS_ROOT/<change_id>/supervisor-decision.json` (plus any detailed instruction file) atomically first per [Supervisor Dispatch](../supervisor-dispatch.md#6-driver-handover-file-contract).
   - **Supported agent:** Submit the `<= 650`-char 1-line grant/trigger with `herdr agent prompt <pane_or_name> '<trigger>'`—honors live bracketed-paste mode, appends encoded `Enter`, and fails closed with `agent_blocked` before sending bytes if an approval/question dialog is active.
   - **Plain-terminal fallback:** Use `herdr pane send-text <pane_id> '<trigger>'` + `sleep 1` + `herdr pane send-keys <pane_id> enter`, and confirm `• Working` via `herdr pane read <pane_id>`. Single-quote all one-line triggers and spell currency caps as `10 USD` or `30 USD` to avoid shell expansion.
4. **Fast-wakeup status wait + mandatory timeout floor:**
   - When `herdr agent get <pane_id>` confirms a supported foreground Driver (not `agy`/`grok` running detached jobs), block on `herdr agent wait <pane_or_name> --timeout <ms>` using the phase check window (`180000–240000` ms for fast phases; `300000–360000` ms for implementation or multi-packet review). **Never omit `--timeout`.**
   - For unsupported plain-terminal Drivers, skip `herdr agent wait` and rely directly on the Supervisor's `180–360s` timeout floor.
   - For `agy` Drivers, use the handover file and timeout floor even if prompt idle is detected; see [Antigravity](antigravity.md) for Driver launch and independent Grok reviewer sizing.
5. **Verify on wakeup (guard false-idle fallback):**
   - Read `$RECORDS_ROOT/<change_id>/driver-handover.json` first. Fall back to `herdr pane read <pane_id>` (and `herdr agent explain <pane_id> --json` when checking `default_known_agent_idle_fallback`, since unrecognized approval dialogs fall back to `idle` on screen-manifest agents) whenever the handover file is missing, malformed, or stale, and before sending new input to an unexpected `idle` stop. Always cross-check `git --no-optional-locks -C "$WT" status -sb` and `gh pr view`. Never resend a prompt solely because a wait timed out.
6. **Default successor-owned Supervisor pane cleanup (0%-context rotation):**
   - Closing old/retired Supervisor panes is the **default procedure** whenever a new Supervisor session starts. When rotating to a fresh 0%-context successor Supervisor tab/pane, include `prior_supervisor_tab` / `prior_supervisor_pane` in the private handover JSON, close any older stale Supervisor panes in the wiki workspace once successor turn startup is verified, and let the retiring predecessor finish its final turn normally without self-closing.
   - Once the successor boots, reconciles live state, and confirms the prior Supervisor is `idle`/`done`, the successor closes the retired predecessor pane (`herdr tab close <prior_supervisor_tab>` / `herdr pane close <prior_supervisor_pane>` on POSIX, or `hc kill <address>` + `hc rm <address>` on Windows Herdr Core, never touching unrelated operator shells or active Driver panes) so at most one Supervisor pane remains open. Leave the final pane open when the train halts with no successor.
7. **Native Windows PowerShell 7+ (`pwsh`) — Herdr Core (`hc.exe` `0.1.23`) vs. Standalone (`herdr.exe`):**
   - **Verified primary Windows route (`hc.exe` `0.1.23`):** Herdr Desktop runs `herdr-core` over `\\.\pipe\herdr-core-<user>-default.sock` and exports `HC_SCOPE`, `HC_TERMINAL_ID`, and `HC_TERMINAL_SOCKET` (leaving `HERDR_ENV` unset). Use exact-pinned `hc.exe` commands (`hc server status`, `hc ls`, `hc run --bg --name <name> --cwd "<path>" ...`, `hc send`, `hc keys`, `hc wait`, `hc read`, `hc get`, `hc kill`, `hc rm`), verify retained `coreId`/`coreVersion`/`pid`/`created_ms`/`directoryId` identity before and after readback, pass `codex --no-daemon` when launching Codex inside `hc`, and never run `hc server stop` or `restart` against an operator's live core.
   - **Dual execution profiles (`herdr-windows-run.mjs` in `release-train-supervisor`):** Select `regular` or `test` explicitly:
     - **`regular` (Driver/implementer multiplexer):** Binds to an operator-approved linked Git worktree + retained terminal identity, preserves approved host agent profiles, pipes `promptFile` contents directly to stdin on tools-disabled `plain` routes (e.g., `claude --tools ""`), enforces attempt-bound handover & bounded timeouts, and tears down only the owned terminal (`hc kill` + `hc rm`). Live-verified on `hc.exe 0.1.23` for `claude` and `codex --no-daemon`.
     - **`test` (strict isolation):** Uses a dedicated `HC_SESSION`, scratch checkout, isolated `OPENSPEC_DELIVERY_RECORDS_ROOT`/`CACHE_ROOT`, and isolated empty agent homes (never reading/copying personal credentials), guaranteeing owned-terminal + scratch cleanup on pass, failure, timeout, or partial launch. Live-verified on `hc.exe 0.1.23` for non-credentialed isolation/timeout/teardown probes; authenticated LLM turns in `test` mode remain unqualified until a dedicated test-only credential home is provisioned.
   - **PowerShell quoting & environment rules:** Use `$env:VAR = '...'` (never POSIX `set -a; source` or inline `VAR=val cmd`), single-quote 1-line triggers (`<= 650` chars, spelling caps as `10 USD` / `30 USD` so `$` stays literal), use Windows OpenSSH Agent pipe (`\\.\pipe\openssh-ssh-agent`) and `$env:TEMP` / owner-private local state paths instead of `${TMPDIR:-/tmp}`, and keep stdout/stderr separated when parsing JSON under non-interactive `pwsh` (guarding Starship `TERM=dumb` banners).
   - **Legacy Windows standalone (`herdr.exe` `0.9.5`):** Remains read-only/fail-closed on Windows (`server_not_running` against a `herdr-core`-only session); never silently switch adapters or spawn untracked panes on discovery mismatch.

## Capabilities

| Capability | Support |
| :--- | :--- |
| Role | Pane & agent host (POSIX `herdr 0.9.5+`; native Windows `pwsh` Herdr Core `hc.exe 0.1.23`) |
| Reactive timer | Fast-wakeup `herdr agent wait --timeout` / `hc wait` (paired with Supervisor timeout floor) |
| Pane control | Native `herdr tab`/`pane`/`agent` (POSIX) and `hc run`/`send`/`keys`/`read`/`kill`/`rm` (Windows Core) |

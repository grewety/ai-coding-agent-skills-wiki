---
title: Orca Adapter
type: runbook
updated: 2026-12-13
---

# Orca Adapter

Workspace, orchestration, and terminal adapter for [Orca](https://orca.dev) (`orca` / `orca-ide` / `orca-dev`).

## 1. Resolve the Executable & Version-Matched Guides

Resolve `ORCA` once per session and reuse that exact executable:

1. If `ORCA_CLI_COMMAND` is set (managed WSL sessions), use its value.
2. Else if `ORCA_DEV_REPO_ROOT` is set, use `orca-dev`.
3. Else on Linux/WSL outside an Orca-managed terminal, use `orca-ide` (never run bare `orca` there—it resolves to the GNOME screen reader). On WSL2, if the `orca-ide` PowerShell bridge stalls, invoke Windows `orca.exe` directly over WSL2 interop as the fast path (and launch the Windows Orca GUI app detached if `runtime_unavailable` is returned).
4. Otherwise, use `orca`.

Before issuing commands, load the running binary's version-matched reference:

```text
ORCA skills get orchestration
ORCA skills get orca-cli
```

Prefer `--json` on CLI calls. On native Windows inside workspace-sandboxed harnesses (such as [Antigravity](antigravity.md)), `ORCA --help` and `ORCA skills get ...` stay sandboxed, while runtime-connecting commands (`status`, `repo`, `worktree`, `terminal`, `orchestration`) require unsandboxed execution to reach `%APPDATA%\orca\orca-runtime.json` (otherwise they fail with `runtime_unavailable`).

## 2. Mode A — Native `orca orchestration` Supervised Workers (Supervisor Inside Orca)

When the Supervisor session itself runs inside Orca, use Orca's coordinator/worker mailbox instead of timer polling or terminal scraping:

1. **Create a Run & start the Driver worker (DEFAULT — suppresses Driver operator notifications):**
   - **Operator notification boundary:** Drivers are managed by the Supervisor and MUST NEVER fire desktop/sidebar notifications to the operator. Always prefer `ORCA orchestration worker-start` (passing `--from <supervisor_handle>` when `ORCA_TERMINAL_HANDLE` is absent from the tool shell) over standalone `ORCA terminal create` or `ORCA agent launch` for Drivers, because Orca treats standalone `terminal create` / `agent launch` tabs as human-owned sessions and notifies the operator on every turn stop, whereas supervised `worker-start` Dispatches route completions silently to the Supervisor coordinator. Reserve operator notifications (and `ORCA worktree set --worktree current --unread`) strictly for the **Supervisor** when pausing on a real governance **Decision Card** (clearing with `--read` once resolved).
   - **Same-project fast path (Orca 1.4.251+):** `ORCA orchestration worker-start` creates an implicit run and omits `--repo` when targeting the current repository:
     ```text
     ORCA orchestration worker-start --from <supervisor_handle> --spec "<self-contained phase brief + allowed scope + handover path>" --worktree current --name <change_id> --agent codex --keep-open
     ```
   - **Explicit multi-task or cross-repo run:**
     ```text
     ORCA orchestration run-create --from <supervisor_handle> --objective "<change_id>"
     ORCA orchestration task-create --from <supervisor_handle> --spec "<short <= 500-char pointer to phase brief file on disk>"
     ORCA orchestration worker-start --from <supervisor_handle> --task <task_id> --worktree path:<change_worktree> --name <change_id> --agent codex --model gpt-6.3-astra --effort medium --keep-open
     ```
   - **Short `--spec` / `--body` rule (Windows/Codex TUI):** Never pass multi-KB `--spec-file` bodies directly into `worker-start` or `orchestration send` — Codex TUI collapses large pastes into `[Pasted Content N chars]` and can swallow the submit Enter (`outcome_unknown` in `draft`). Always write the detailed phase brief to `$RECORDS_ROOT/changes/<change_id>/phase-brief.md` first and pass a short (`<= 500`-char) 1-line `--spec` / `--body` pointing to that file path. If a pasted draft stalls, inspect via `ORCA terminal read --terminal <handle> --screen` and send a bare `ORCA terminal send --terminal <handle> --enter`.
   - On Windows PowerShell (`pwsh`), quote group addresses (`--to "@all"`) and prefer explicit `--task-id` / `--dispatch-id` flags over raw `--payload` JSON. To release a settled worker, run `ORCA orchestration worker-stop --dispatch <dispatch_id>` (no `--run` flag).
   - **Parallel launches in PowerShell (`pwsh`) on Windows.** `Start-Process -ArgumentList @(...)` joins elements with spaces without re-quoting them. A multiword `--task-title` or `--spec` can split into separate tokens and trigger `invalid_argument`. For each `ORCA orchestration worker-start`, pass one `-ArgumentList` string with embedded double quotes around values containing spaces. The file passed to `--spec-file <path>` must contain only one pointer line (`<= 500` characters). Keep the multi-KB phase brief in the separate file that line points to.

     For an existing `path:<change_worktree>`, omit `--name` and other worktree creation flags. To create a child worktree and keep the worker open, use `--worktree new-child --name <change_id> --keep-open`. In either case, `--task-title <space-free-slug>` labels the Task row.
     ```powershell
     Start-Process -FilePath $ORCA -WindowStyle Hidden -ArgumentList 'orchestration worker-start --from <supervisor_handle> --spec-file "dispatch notes/pointer.txt" --task-title adapter-review --worktree "path:<change_worktree>" --agent codex'
     ```
2. **End your turn immediately—never poll:**
   - Do **not** run watch scripts calling `ORCA orchestration check` (a script's plain `check` consumes unread coordinator mail so Orca cannot wake you).
   - Orca automatically wakes the Supervisor on:
     - `question` (`ask` from the Driver) → answer in-policy questions via `ORCA orchestration reply --id <message_id> --body "<answer>"`, or emit a numbered Decision Card at a real governance gate.
     - `worker_done` → Driver completed the authorized phase.
     - `escalation` (`stopReason`) → Driver stopped without `worker_done` (inspect before retrying; silence or `unverifiable` liveness never proves exit on its own).
3. **Relay follow-up phase grants (`approve-and-run`, `finish`, `retry`):**
   - Write `$RECORDS_ROOT/<change_id>/supervisor-decision.json` atomically first, then send via mailbox (never steer a supervised worker through raw terminal input):
     ```text
     ORCA orchestration send --to dispatch:<dispatch_id> --subject "<phase>" --body "<explicit grant + supervisor-decision.json path>"
     ```

## 3. Mode B — `orca-cli` Terminal Fast-Wait + Timeout Floor (External Supervisor or Raw CLI)

When an external Supervisor (such as [Antigravity](antigravity.md) or [Grok Build](grok.md)) cannot use Mode A `worker-start` and must drive a raw CLI terminal without `dispatch:<id>`, **always** disable the Driver CLI's own TUI notifications on launch (for example `codex -c tui.notifications=false ...`) and never mark Driver workspaces `--unread`; only the Supervisor emits operator notifications when presenting a Decision Card:

1. **Submit with turn-start proof:**
   - Write `$RECORDS_ROOT/<change_id>/supervisor-decision.json` atomically, then send the `<= 650`-char 1-line grant/trigger:
     ```text
     ORCA terminal send --terminal <handle> --text "<trigger>" --enter --wait-submit 10 --json
     ```
   - Confirm `turn_started` (refuses with `agent_prompt_blocked` if an approval/trust menu is active; on ambiguous transport failure, retry only with `--retry-request <requestId>` from the failed JSON envelope's `requestId` / `mutation.requestId`, never a blind duplicate send).
2. **Fast-wakeup status wait + mandatory timeout floor:**
   - **Supported TUI agents (`claude`, `codex`, `gemini`, `omp`, `pi`, `grok`):** Run a background `ORCA terminal wait --terminal <handle> --for tui-idle --timeout-ms <180000..360000> --json` (or `ORCA worktree ps --agent-wait --json`; if `agentWait` is `null`, fall back cleanly to `terminal wait` + Supervisor timeout floor) paired with the Supervisor's `180–360s` timeout floor. Always pass `--timeout-ms`.
   - **Unsupported plain-terminal CLIs:** Skip `--for tui-idle` and use `ORCA terminal wait --terminal <handle> --for exit --timeout-ms <180000..360000> --json` or the Supervisor's `180–360s` timeout floor directly.
3. **Inspect & verify on wakeup:**
   - Read `$RECORDS_ROOT/<change_id>/driver-handover.json` first; fall back to `ORCA terminal read --terminal <handle> --screen --json` (use `--screen` for live TUI frames, `--cursor` for paged log history) and always cross-check `node scripts/wiki.mjs reconcile`.

## 4. Successor-Session Rotation in a New Visible Pane

When rotating a Wave-Train Supervisor inside Orca (on `>= 65%` context usage, post-compaction, or between waves per [Supervisor Dispatch §9](../supervisor-dispatch.md#9-agent-agnostic-successor-session-rotation)):

1. Write the durable handover and deterministic `--emit-rotation` prompt atomically outside Git to `$RECORDS_ROOT/waves/<wave>/handover.md` and `$RECORDS_ROOT/waves/<wave>/rotation-prompt.md` (while `logs/wave-recaps/` and `projects/<name>/briefs/` are committed in Git), then generate the single-line `<= 500`-char pointer (`node scripts/wiki.mjs wave-plan --project <name> --emit-rotation --pointer --handover-file "$RECORDS_ROOT/waves/<wave>/handover.md" --rotation-file "$RECORDS_ROOT/waves/<wave>/rotation-prompt.md" ...`).
2. **Open a NEW visible pane** in the wiki primary checkout and launch a fresh 0%-context Supervisor session (never `--resume`, `--continue`, `/compact`, or hidden background sessions):
   - **Preferred visible split/tab launch:** `ORCA terminal split --terminal <current_handle> --json` (or `ORCA terminal create --worktree current --title "Supervisor W<N>" --focus --json`), label split panes with `ORCA terminal set-pane-title --terminal <new_handle> --title "Supervisor W<N>"`, start the foreground agent CLI inside that new visible pane (permanent default for this delivery wiki: `agy --model gemini-4-hydrogen-high --effort high`; under zero-touch / Wave-Train mode, **ALWAYS** launch the Supervisor in its live-verified YOLO mode: `agy --dangerously-skip-permissions --model gemini-4-hydrogen-high --effort high`, `codex --dangerously-bypass-approvals-and-sandbox`, `claude --dangerously-skip-permissions`, `grok --always-approve`, or—once reactive wakeup is qualified—`hermes -p <profile> chat --yolo --accept-hooks`; fail closed for unverified clients such as `pi`, `opencode`, `gemini`, or `kilo`), and submit the `<= 500`-char pointer (via `-i` / positional prompt on launch or `ORCA terminal send --terminal <new_handle> --text "<pointer>" --enter --wait-submit 10 --json`).
   - **Alternative direct agent launch:** `ORCA agent launch --agent <agent> --worktree current --surface terminal --prompt "<--emit-rotation --pointer output <= 500 chars>" --json` (on ambiguous transport timeout, retry only with `--retry-launch <operationId>`, never a blind duplicate launch), then ensure UI focus with `ORCA terminal switch`.
3. Verify live visibility, active turn start, and prompt ingestion via `ORCA terminal read --terminal <new_handle> --screen --json` (guarding against TUI paste-draft stalls with a bare `--enter` if needed) **before** closing any old pane or retiring the predecessor.
4. **Close old Supervisor panes by default & retire cleanly:** Once the successor is confirmed running inside the new visible pane, focus it (`ORCA terminal switch --terminal <new_handle> --json`), close any older stale Supervisor panes in the wiki workspace via `ORCA terminal close --terminal <old_handle> --json` (filtering to wiki-workspace panes carrying an `agentIdentity` or `Supervisor` title so unrelated shells and active Driver panes are never touched), record the retiring predecessor handle so the newly started successor closes it during startup reconciliation (keeping at most one Supervisor pane open), and exit the predecessor cleanly.

## Capabilities

| Capability | Support |
| :--- | :--- |
| Role | Supervisor coordinator (`orca orchestration`) & worktree/terminal host (`orca-cli`) |
| Reactive timer | Native `orca orchestration` mailbox push wakeups; `ORCA terminal wait --for tui-idle --timeout-ms` fast path + Supervisor timeout floor |
| Pane control | Native `ORCA worktree` / `ORCA agent` / `ORCA terminal` / `ORCA orchestration` CLI *(WSL2, macOS, and native Windows `1.4.251` Mode A push wakeups + Mode B verified)* |

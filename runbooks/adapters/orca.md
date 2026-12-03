---
title: Orca Adapter
type: runbook
updated: 2026-12-03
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

1. **Create a Run & start the Driver worker:**
   - **Same-project fast path (Orca 1.4.251+):** `ORCA orchestration worker-start` creates an implicit run and omits `--repo` when targeting the current repository:
     ```text
     ORCA orchestration worker-start --spec "<self-contained phase brief + allowed scope + handover path>" --worktree current --name <change_id> --agent codex --keep-open
     ```
   - **Explicit multi-task or cross-repo run:**
     ```text
     ORCA orchestration run-create --objective "<change_id>"
     ORCA orchestration task-create --spec "<self-contained phase brief + allowed scope + handover path>"
     ORCA orchestration worker-start --task <task_id> --worktree new-top-level --repo id:<repoId> --name <change_id> --agent codex --keep-open
     ```
   - On Windows PowerShell (`pwsh`), quote group addresses (`--to "@all"`) and prefer explicit `--task-id` / `--dispatch-id` flags over raw `--payload` JSON.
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

When an external Supervisor (such as [Antigravity](antigravity.md) or [Grok Build](grok.md)) drives an Orca-managed terminal, or when the Driver is a standalone terminal session without `dispatch:<id>`:

1. **Submit with turn-start proof:**
   - Write `$RECORDS_ROOT/<change_id>/supervisor-decision.json` atomically, then send the `<= 650`-char 1-line grant/trigger:
     ```text
     ORCA terminal send --terminal <handle> --text "<trigger>" --enter --wait-submit 10 --json
     ```
   - Confirm `turn_started` (refuses with `agent_prompt_blocked` if an approval/trust menu is active; on ambiguous transport failure, retry only with `--retry-request <id>`, never a blind duplicate send).
2. **Fast-wakeup status wait + mandatory timeout floor:**
   - **Supported TUI agents (`claude`, `codex`, `gemini`, `omp`, `pi`, `grok`):** Run a background `ORCA terminal wait --terminal <handle> --for tui-idle --timeout-ms <180000..360000> --json` (or `ORCA worktree ps --agent-wait --json`) paired with the Supervisor's `180–360s` timeout floor. Always pass `--timeout-ms`.
   - **Unsupported plain-terminal CLIs:** Skip `--for tui-idle` and use `ORCA terminal wait --terminal <handle> --for exit --timeout-ms <180000..360000> --json` or the Supervisor's `180–360s` timeout floor directly.
3. **Inspect & verify on wakeup:**
   - Read `$RECORDS_ROOT/<change_id>/driver-handover.json` first; fall back to `ORCA terminal read --terminal <handle> --screen --json` (use `--screen` for live TUI frames, `--cursor` for paged log history) and always cross-check `node scripts/wiki.mjs reconcile`.

## Capabilities

| Capability | Support |
| :--- | :--- |
| Role | Supervisor coordinator (`orca orchestration`) & worktree/terminal host (`orca-cli`) |
| Reactive timer | Native `orca orchestration` mailbox push wakeups; `ORCA terminal wait --for tui-idle --timeout-ms` fast path + Supervisor timeout floor |
| Pane control | Native `ORCA worktree` / `ORCA agent` / `ORCA terminal` / `ORCA orchestration` CLI *(WSL2/macOS verified; native Windows Mode A push wakeups and Mode B pending live qualification)* |

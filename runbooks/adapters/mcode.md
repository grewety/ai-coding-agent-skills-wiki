---
title: MiniMax Code Adapter
type: runbook
updated: 2026-12-22
---

# MiniMax Code Adapter (`mcode`)

Read-only independent / second-opinion reviewer runbook for MiniMax Code (`mcode`, verified on `0.8.9`). Use **`mcode` only when explicitly requested by the operator** (or as an operator-authorized cross-family second opinion); it is **not** a Supervisor and is **not** currently wired into `scripts/run-readonly-review.mjs` or `scripts/review-candidate.mjs` (`host.json`).

## Critical Safety & Transport Rules

1. **Never pass `--permission off` for reviews.** In `mcode`, `--permission off` maps to `permissionMode: "off"`, which **disables permission checks and allows all local tool calls** (equivalent to `bypassPermissions`). `--permission ask` is rejected in headless `mcode exec`.
2. **Never use `mcode exec review` for candidate or PR reviews.** `mcode exec review` hardcodes `reviewRequest: { scope: "local_changes" }` (uncommitted workspace edits only) rather than committed `base..head` revisions or sealed packet copies.
3. **Never rely on `--config` alone against the default profile in `--mode standard`.** Passing `--config <readonly.yaml>` does not disable the profile's `mcp.json` (even if `mcp.enabled: false` is set in YAML); the default `~/.minimax/mcp.json` still loads configured MCP servers (such as `chrome-devtools`, whose tools can accept `filePath` writes or run `evaluate_script`), alongside `get_goal`, `update_goal`, `tool_search`, `mcp_invoke`, and `task_*`.
4. **Do not relocate `HOME` / `USERPROFILE` / `MINIMAX_DATA_DIR` for Token Plan OAuth.** Copying `auth/` into a scratch directory fails with exit code `3` (`Sign in to MiniMax to use Agent features. Run mcode login, then retry`). Keep Token Plan OAuth inside its own `--profile <name>` directory (`~/.minimax-<name>`), or authenticate explicitly with `MINIMAX_API_KEY`.
5. **Windows `--input -` stdin pipe rule:** Piping stdin into `mcode.ps1` from PowerShell hangs on `--input -`. Invoke `mcode.cmd` (for example via `cmd /c`) or `node.exe <release>/node_modules/@minimax-ai/code/cli.js` directly with `shell: false`.
6. **No `git` CLI inspection without `bash`:** Because `bash` is excluded in read-only mode, supply committed `base..head` diffs or packet bytes on stdin (`--input -`) rather than asking `mcode` to run `git diff`.

## Option A — Zero-Tool Inline Diff / Packet Review (Recommended Default)

Use `--mode lightweight` whenever the full committed `base..head` diff or review packet fits in the prompt. `lightweight` mode strips **all** filesystem, shell, and MCP tools (`0` tools available), eliminating MCP/tool-leak risk without needing a separate profile:

```sh
mcode.cmd exec \
  --cwd <review-worktree> \
  --no-ptc \
  --mode lightweight \
  --model minimax/MiniMax-M4 \
  --effort medium \
  --permission smart \
  --timeout 180s \
  --max-steps 2 \
  --output-format json \
  --output-schema <verdict-schema.json> \
  --input - < <review-prompt-with-diff.txt>
```

- Supported `MiniMax-M4` effort levels: `low`, `medium`, `high`, `xhigh`, `max`.
- `MiniMax-M4` supports strict structured output (`structuredOutputMode: "native_strict"`).

## Option B — Read-Only Workspace Inspection (Dedicated Profile Required)

When the reviewer must inspect repository files with `read`, `grep`, and `glob`, provision a **dedicated profile** once (`mcode login --profile reviewer`, creating `~/.minimax-reviewer/`) with an empty `mcp.json` (`{"mcpServers":{}}`) and a minimal read-only `config.yaml`:

```yaml
logLevel: error
memory:
  enabled: false
  v2_enabled: false
  v2:
    writeEnabled: false
    recallEnabled: false
agents:
  default:
    persona:
      enabled: false
    tools:
      - read
      - grep
      - glob
    builtinTools: []
    skills: []
    features:
      mavis: false
      delegation: false
      webSearch: false
sandbox:
  enabled: true
  filesystem:
    policy:
      mode: read_only
```

Invoke against a clean worktree (passing `--input -` via `mcode.cmd` or `node.exe` directly):

```sh
mcode.cmd exec \
  --profile reviewer \
  --config <readonly-config.yaml> \
  --cwd <clean-worktree> \
  --no-ptc \
  --mode standard \
  --model minimax/MiniMax-M4 \
  --effort medium \
  --permission smart \
  --timeout 300s \
  --max-steps 16 \
  --output-format stream-json \
  --input - < <review-prompt.txt>
```

Always check the clean worktree before and after execution (`git status --porcelain` empty and `git rev-parse HEAD` unchanged) for **both** Option A and Option B. Under Option B, `sandbox.filesystem.policy.mode: read_only` blocks writes rather than preventing out-of-scope reads by `read`, `grep`, or `glob`; post-run `stream-json` `tool_call` inspection detects disclosure rather than preventing it, so prefer Option A whenever the diff/packet fits inline.

## Output Formats

- `--output-format json`: emits a single `ExecResult` JSON object (`schemaVersion: 1`, `type: "exec.result"`, `sessionId`, `status: "succeeded"`, `output`, `model`, `usage`).
- `--output-format stream-json`: emits JSONL events (`exec.started`, `session.started`, `turn.started`, `item.*`, `turn.completed`, `exec.completed`).

## Capabilities

| Capability | Support |
| :--- | :--- |
| Role | Operator-requested read-only / second-opinion reviewer (`mcode exec`) |
| Reactive timer | None (synchronous `mcode exec` run with `--timeout`) |
| Pane control | External / headless (`mcode.cmd` or `node cli.js`, never `mcode.ps1` with `--input -`) |

---
title: Antigravity Adapter
type: runbook
updated: 2026-12-13
---

# Antigravity Adapter

Arm the proven one-shot `schedule` timeout floor in the same turn as every launch or unblock, and pair it with a background native status waiter when [Herdr](herdr.md) or [Orca](orca.md) supports the Driver (for `@` file targeting, `/compact`, `/btw`, `/effort`, and static `--print` speed/token rules, see [[references/agent-cli-token-and-speed-best-practices]]):

- **Timeout floor (`schedule`):**
  - Proposal, freeze, one-packet review, or PR checks: `180–240` seconds.
  - Multi-packet review, implementation, or a PR fix: `300–360` seconds.
- **Fast-wakeup accelerator (when supported):**
  - When `herdr agent get <pane_id>` confirms a supported foreground Driver in [Herdr](herdr.md) (or the Driver runs in a supported TUI terminal in [Orca](orca.md)), also launch `herdr agent wait <pane_id> --timeout <180000..360000>` (or `ORCA terminal wait --terminal <handle> --for tui-idle --timeout-ms <180000..360000> --json`) as a background `run_command` task (`WaitMsBeforeAsync: 1000`) and set `TimerCondition: "any"` on `schedule`.
  - If the Driver settles or blocks early, the background waiter exits in `< 1s`, wakes Antigravity immediately, and auto-cancels the remaining `schedule` timer. If the Driver is an unsupported plain-terminal CLI or screen detection misses a transition, the `180–360s` `schedule` floor fires reliably with zero regression.

On wakeup, read `$RECORDS_ROOT/<change_id>/driver-handover.json` first via `read_file` per [Supervisor Dispatch](../supervisor-dispatch.md#6-driver-handover-file-contract). Fall back to [Herdr](herdr.md) (`herdr pane read` / `herdr agent explain`) or [Orca](orca.md) (`ORCA terminal read --screen --json`) when the handover file is absent, malformed, or stale, then re-arm or stop. When relaying an operator decision, write `supervisor-decision.json` atomically before sending the 1-line trigger. A local security scan of `main` uses the host's Aikido path scan before a security finding is escalated.

Whenever a Supervisor `run_command` spills past `WaitMsBeforeAsync` into the background, arm a paired high-priority `schedule` watchdog with `TimerCondition: "any"` in the same turn before ending it. Set `NotificationTimeoutSeconds` for expected-to-terminate background commands; delegate multi-second tests and profiling to the Driver when practical.

## Memory Scope and Isolation

Antigravity (`agy`) stores Artifacts, `scratch/`, and `transcript.jsonl` under `<appDataDir>/brain/<conversation-id>/`; this is strictly single-conversation and invisible to later `agy` sessions and other harnesses. Durable customization uses `/learn` with human artifact approval into Workspace scope (`<repo>/AGENTS.md`, `GEMINI.md`, `.agents/{rules,skills}/`) or Global scope (`~/.gemini/GEMINI.md`, `~/.gemini/config/{rules,skills}/`).

`~/.gemini/config/mcp_config.json` is global across all `agy` workspaces: never mount a flat un-isolated memory server there. Put per-repo Hindsight Single-Bank endpoints (`<hindsight-origin>/mcp/<repo-slug>/`) in a gitignored workspace plugin (`.agents/plugins/local-memory/mcp_config.json`), tools-only with no per-turn auto-capture hooks. Reserve the Multi-Bank root `<hindsight-origin>/mcp/` with `X-Bank-Id: wiki-shared` for the operational wiki workspace. Concrete URLs, `HINDSIGHT_API_KEY`, and plugin configuration belong in gitignored host-local config or `_meta/local.md`; never ingest `_meta/local.md` into any memory bank. Apply the role exclusions in [[runbooks/adapters/README]].

## AGY Driver

Use **`agy --model gemini-4-neon-high --effort high`** as the primary alternative to `codex` / `astra` coding Drivers. Launch in the change worktree with the required writable directories, for example `agy --model gemini-4-neon-high --effort high --mode auto --add-dir <records-dir> --add-dir <repo-dir> -i`. Monitor `driver-handover.json` with the Supervisor's `180–360s` `schedule` timeout floor; `herdr agent wait` prompt idle alone is not completion because AGY background tasks can outlive a turn.

For cross-provider independence, pair an `agy` Driver (`google`) with a `grok` reviewer (`xai`) configured with `proofLevel: "receipt-only"`, `packetConcurrency: 3`, and `maxBudgetUsd: 1.0`. With `costControl: "external-bound-required"`, the ledger retains `maxBudgetUsd × packets`; size the packet count within the project's `30 USD` automatic cap.

### Non-interactive cross-family review

`agy -p` (`--print`) consumes the next token as the prompt. `agy -p --model ...` takes `--model` as prompt text and exits with code 1. Put all options before `-p "<prompt>"`.

```text
agy --model <model> --disable-slash-commands --settings "<read-only-settings.json>" --add-dir "<review-dir>" --output-format json -p "Review the supplied diff. Report findings only. Do not edit files or run commands."
```

With `--disable-slash-commands`, `--mode plan` has no effect. Use a read-only settings file that includes `"deny": ["command(*)"]` to block commands and explicitly require read-only review in the prompt.

## Windows Sandbox & Commit Ergonomics

On native Windows (`win32`), Antigravity's standard sandbox confines writes to the active workspace and blocks `.git/index.lock` writes, sibling-repository Git reads (such as `node scripts/wiki.mjs reconcile` against `$REPO_ROOT`), and external runtime sockets (`%APPDATA%\orca\orca-runtime.json`, `%APPDATA%\herdr\herdr.sock`).

- Keep read-only vault checks (`node scripts/wiki-check.mjs --strict`, `node scripts/wiki.mjs view`, `git status`, `git diff`) inside the sandbox; run only the single mutating or cross-root command outside the sandbox in a clean, prefix-matchable shape (`git add -- ...`, `git commit -F <scratch-file>`).
- Verify `git config user.name` and `git config user.email` inside the sandbox before starting a commit sequence so missing author identity never interrupts mid-batch.
- Avoid over-splitting cohesive brief-only wiki updates into many tiny approval-gated batches, and never let a parallel agent write untracked files into the same wiki checkout during commits (`.githooks/pre-commit` scans all untracked vault files). For parallel runtime testing (e.g., Orca + Herdr on Windows), use separate local clones and isolated `OPENSPEC_DELIVERY_RECORDS_ROOT` / `OPENSPEC_DELIVERY_CACHE_ROOT` directories.

## Successor-Session Rotation (Foreground Pane First)

At each clean Wave-Train boundary per [Supervisor Dispatch §9](../supervisor-dispatch.md#9-agent-agnostic-successor-session-rotation), rotate cleanly to a **visible foreground session** so the operator can always monitor progress and answer Decision Cards directly (never inject `/compact` or keystrokes into the retiring session):

1. Check session size and compaction state via `node scripts/session-rotation.mjs check --transcript <transcript.jsonl> --json` (rotates proactively at `>= 65%` context utilization, on compaction, or at each wave boundary), then generate the deterministic handover payload via `node scripts/wiki.mjs wave-plan --project <name> --emit-rotation --pointer --handover-file <path> --rotation-file <path> --deadline <iso-utc> --waves-remaining <n> --pause-file <path>` (or run `node scripts/session-rotation.mjs rotate ...` end-to-end) and verify clean primary checkouts plus absent pause file.
2. **When running inside Orca or Herdr (REQUIRED foreground path):** Launch the successor `agy` CLI inside a **new visible foreground pane** (for example `orca terminal create --title "Wave N+1 Supervisor" --focus` or a foreground `herdr` pane) running interactive `agy --model gemini-4-hydrogen-high --effort high` in the wiki workspace (the permanent Supervisor default for this delivery wiki), verify the TUI is ready and ingests the `<= 500`-char `--pointer` handover prompt, focus the new pane, **close any old/retired Supervisor Orca/Herdr panes by default** (both stale predecessor panes on verified launch and the retiring predecessor pane on successor boot, preserving unrelated operator shells and active Driver panes), and only then retire the predecessor pane. **Zero-touch / Wave-Train YOLO rule:** whenever zero-touch / Wave-Train mode is enabled, **ALWAYS start `agy` in YOLO mode with `--dangerously-skip-permissions`** (for example `agy --dangerously-skip-permissions --model gemini-4-hydrogen-high --effort high -i "<pointer>"`) so cross-repo `git`, `gh`, `orca`, and verification commands execute unattended without interactive tool-approval prompts. **Do NOT use hidden background `ConversationService/CreateConversation` when Orca or Herdr is active** — background conversations are invisible in Orca/Herdr (hiding Decision Cards from the operator) and inherit the predecessor's `ORCA_TERMINAL_ID`.
3. **Headless / non-pane fallback only (`ConversationService`):** Only when no Orca/Herdr foreground host exists (and explicitly authorized for headless operation), call `POST http://$ANTIGRAVITY_LS_ADDRESS/product.v1.ConversationService/CreateConversation` (`Content-Type: application/json`, `Connect-Protocol-Version: 1`, `x-antigravity-csrf-token: $ANTIGRAVITY_CSRF_TOKEN`), verify `GetConversation` reports `state.runState === "RUN_STATE_RUNNING"`, and retire cleanly.

## Capabilities

| Capability | Support |
| :--- | :--- |
| Role | Supervisor / Driver (`agy` CLI) |
| Reactive timer | Native one-shot `schedule` (`TimerCondition: "any"` floor + background Herdr/Orca status fast-wait) |
| Pane control | Via [Herdr](herdr.md) or [Orca](orca.md) |

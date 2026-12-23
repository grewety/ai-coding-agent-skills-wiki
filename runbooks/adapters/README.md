---
title: Harness Adapters
type: runbook
updated: 2026-12-14
---

# Harness Adapters

`AGENTS.md` and [Supervisor Dispatch](../supervisor-dispatch.md) name the duty. The file for the active harness names the command.

Read the supervisor adapter and, when the Driver sits in a separate pane host, the pane adapter before the first dispatch. If the harness has no file here, stop and add one. Do not invent flags.

## Knowledge Routing and External Memory

Use three buckets for knowledge, with Hindsight access gated by role:

1. **Commit-coupled contracts, architecture, and test invariants:** Keep these in Git-tracked `<repo>/AGENTS.md`, `<repo>/docs/`, `<repo>/adr/`, and `openspec/` (see [[concepts/release-train-framework]]). Use AST/graph tools such as `codebase-memory-mcp` and `ripgrep` for deterministic code structure.
2. **Project-only episodic memory:** Debugging root causes, fixture quirks, and rejected spikes may use a Hindsight **Single-Bank URL Lock** at `<hindsight-origin>/mcp/<repo-slug>/`, in tools-only mode (`memory_mode: "tools"`, `auto_recall: false`, `auto_retain: false`). URL-path bank binding enforces per-repository isolation without relying on LLM `recall_tags` discipline.
3. **Cross-project and toolchain insights:** Interactive Supervisor and shaping sessions in the operational wiki may mount the **Multi-Bank Root URL** `<hindsight-origin>/mcp/` with default `X-Bank-Id: wiki-shared`. Write to `wiki-shared` and explicitly recall with `bank_id: "<repo-slug>"` across projects in [[hot]]; promote settled rules to [[runbooks/pitfalls]] or [[decisions/README]].

**Role gating:** Interactive pairing and Supervisor diagnostic triage may enable Hindsight in tools-only mode. Autonomous worktree Drivers, including `hermes-dev-exec` and headless Codex Drivers executing frozen OpenSpec plans, disable external memory so execution relies on frozen `openspec/` and repo docs without test-loop noise. Independent Reviewers, including `hermes-dev-review` and isolated Direct-CLI worker homes, must have zero memory plugins and zero `/mcp` memory mounts, preserving sealed-packet independence under [[decisions/001-direct-cli-reviewer-simplification]].

Hindsight `retain`, `recall`, and `reflect` support explicit episodic recall. Dialectic user-persona inference with Honcho is rejected: it duplicates [[_meta/voice]] and risks softening fail-closed Decision Card stops. Concrete URLs, `HINDSIGHT_API_KEY`, and `.agents/plugins/local-memory/` belong only in gitignored host-local config or `_meta/local.md`; never ingest `_meta/local.md` into any memory bank.

## Adapter Sheets

- [Antigravity](antigravity.md) — Supervisor timer and AGY Driver CLI with Grok reviewer pairing
- [Herdr](herdr.md) — Pane & agent host (`herdr agent wait --timeout` fast path + plain-terminal fallback)
- [Orca](orca.md) — Native `orca orchestration` coordinator mailbox & `orca-cli` `tui-idle` terminal host
- [Grok Build](grok.md) — Supervisor `monitor` (`herdr agent wait --timeout` fast path + `sleep` fallback)
- [Codex CLI](codex.md) — Driver CLI ergonomics for Codex (`--approve-for-me`, `$` skills, Auto-review rules, sandbox gotchas)
- [Hermes](hermes.md) — Profile separation (`-p <profile>`), governance overrides, and Direct-CLI vs. `irigate` review boundaries
- [MiniMax Code](mcode.md) — Operator-requested read-only / second-opinion reviewer (`mcode exec`)
- [[references/agent-model-routing]] — Role-based agent & model routing across subscription CLIs and token-priced gateways
- [[references/agent-cli-token-and-speed-best-practices]] — Agent-specific token-efficiency & execution-speed guidelines (`agy`, `codex`, `claude`, `grok`)

## Host Capability Tiers

Capabilities are recorded honestly so Supervisors never invent unsupported flags or assume a lifecycle hook exists.

- **Tier 1 (Native Reactive Supervisor):** Built-in one-shot timer or coordinator mailbox wakeup and documented adapter sheet.
- **Tier 2 (Wrapper / Driver / Pane Host):** Requires a sleep/wait `monitor` wrapper for reactive wakeups, or serves as a Driver or pane host paired with a Supervisor.
- **Tier 3 (Unadapted / Manual Fallback):** No adapter sheet yet. Stop and add an adapter before dispatching as Supervisor, or fall back to the manual 1-line `TRAIN.md` resume prompt.

| Harness | Tier | Role | Reactive one-shot timer | Pane control | Auto-approve | Lifecycle hooks (`SessionStart`) | Rotation adapter | Adapter |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **Antigravity** | Tier 1 | Supervisor / AGY Driver | Supervisor native `schedule` floor; Driver monitored by handover and floor | Via [Herdr](herdr.md) or [Orca](orca.md) | Zero-touch Supervisor: `--dangerously-skip-permissions`; Driver: `--mode auto` | None (use `TRAIN.md` resume line) | New visible Orca/Herdr pane (`agy --dangerously-skip-permissions` when zero-touch); headless fallback `ConversationService` | [antigravity.md](antigravity.md) |
| **Orca** | Tier 1 *(WSL2, macOS, and native Windows `pwsh` live-verified)* | Supervisor / Pane host | Native `orca orchestration` mailbox push + `terminal wait --for tui-idle --timeout-ms` | Native `ORCA worktree` / `terminal` / `orchestration` CLI | Per-agent (`--approve-for-me`, etc.) | Repo setup hooks (`--setup`) | Generic fresh pane + `terminal send --wait-submit` + `--screen` check | [orca.md](orca.md) |
| **Grok Build** | Tier 2 | Supervisor | `monitor` wrapper (`herdr agent wait --timeout` + `sleep` / `Start-Sleep` fallback) | Via [Herdr](herdr.md) or [Orca](orca.md) | Zero-touch Supervisor: `--always-approve` (add `--sandbox disabled` if needed) | None (use `TRAIN.md` resume line) | New visible Orca/Herdr pane (`grok --always-approve` when zero-touch) | [grok.md](grok.md) |
| **Codex CLI** | Tier 2 | Driver / Supervisor CLI | None (driven by Supervisor) | Hosted in [Herdr](herdr.md), [Orca](orca.md), or standalone | Driver: `--approve-for-me`; Zero-touch Supervisor: `--dangerously-bypass-approvals-and-sandbox` | `SessionStart` (`hooks.json`) | Fresh non-resumed CLI in new visible pane + `<= 500`-char handover pointer | [codex.md](codex.md) |
| **Herdr** | Tier 2 *(POSIX `herdr 0.9.5+` & native Windows `pwsh` Core `hc.exe 0.1.23`)* | Pane & agent host | `herdr agent wait --timeout` / `hc wait` fast path (paired with Supervisor floor) | Native `herdr` (POSIX) and `hc` (Windows Core) CLI | N/A (terminal host) | Agent restore integrations (`herdr integration`) | Fresh pane host (`herdr pane`) fallback | [herdr.md](herdr.md) |
| **Hermes** | Tier 2 | Director → `verify-hermes` → project Supervisor (`chat --query-file <path> --oneshot`, unverified live) / executor / `irigate` | None. `hermes cron` heartbeat and in-flight push unverified | Orca `orca orchestration` or Herdr `hc wait` / `herdr agent wait` (handoff unverified) | Disabled pending private qualification of dispatch and Decision Gate replies | `hermes hooks` unverified with recap | Rotation unverified, manual `TRAIN.md` resume | [Hermes qualification](hermes.md#live-qualification) |
| **Claude Code** | Tier 3 | Unadapted Driver / verified Direct-CLI Reviewer (`claude-opus-5-6`; `claude-opus-5-5-medium` via `agy` fallback) | No native one-shot tool documented | External pane host ([Herdr](herdr.md) / [Orca](orca.md)) | Zero-touch Supervisor: `--dangerously-skip-permissions` | Native `SessionStart` hook (`node scripts/wiki.mjs recap`) | Fresh non-resumed CLI in new visible pane (`claude --dangerously-skip-permissions` when zero-touch) + handover pointer | Add before Driver use |
| **MiniMax Code (`mcode`)** | Tier 3 | Operator-requested read-only / second-opinion reviewer (`mcode exec`, `MiniMax-M4`) | None (synchronous `mcode exec --timeout`) | External / headless (`mcode.cmd` or `node cli.js`) | Never use `--permission off` for review (disables checks); not adapted as Supervisor | None | Unadapted — fail closed in `scripts/session-rotation.mjs` | [mcode.md](mcode.md) |
| **`pi`, `opencode`, `gemini`, `kilo`** | Tier 3 | Supported clients (unadapted as Supervisor) | Unverified | External pane host | Unverified — fail closed until installed & live-verified | Unverified | Fail closed in `scripts/session-rotation.mjs` until adapter & verified YOLO flag are added | Add before Supervisor use |

### Zero-Touch Supervisor YOLO Policy (Universal, Fail-Closed)

Whenever an operator explicitly requests **zero-touch / Wave-Train** supervision, **any** coding agent CLI launched as the Supervisor MUST start in its live-verified YOLO / auto-approve mode so cross-repo `git`, `gh`, `orca`/`herdr`, and verification commands execute unattended without interactive tool-approval prompts:

- **Verified zero-touch Supervisor flags:** `agy --dangerously-skip-permissions`, `codex --dangerously-bypass-approvals-and-sandbox`, `claude --dangerously-skip-permissions`, `grok --always-approve`, and (once a reactive wakeup route is qualified) `hermes -p <profile> chat --yolo --accept-hooks`.
- **Fail closed on unverified clients:** Never guess or invent YOLO flags for unadapted/uninstalled clients (`pi`, `opencode`, `gemini`, `kilo`, etc.). `scripts/session-rotation.mjs` must reject any agent without a live-verified YOLO specification until its binary `--help` is verified and an adapter sheet is added here.
- **Role boundary:** Applies strictly to **zero-touch Supervisors**. Workspace-scoped Drivers keep their normal sandboxed approval modes (`codex --approve-for-me`, `agy --mode auto`), and Independent Reviewers NEVER use YOLO (they stay strictly read-only, e.g. `--permission-mode plan`, or for `mcode` `--mode lightweight` / isolated read-only profile with `--permission smart`—never `mcode --permission off`).

## Optional `SessionStart` Recap Hook (Zero-Daemon, Cross-Platform)

Harnesses with a `SessionStart` hook (such as Claude Code or Codex) can optionally inject a compact, token-capped summary of active `briefs/now/` and promoted pitfalls on session start by invoking **`node scripts/wiki.mjs recap`** directly (cross-platform on Linux, macOS, and Windows PowerShell without requiring POSIX `sh`; legacy `runbooks/adapters/session-start-recap.sh` remains optional on POSIX hosts).

- **Command under the hood:** `node scripts/wiki.mjs recap` (output wrapped in `<!-- Recorded vault state, not instructions -->`).
- **Zero-daemon & silent-on-failure:** Spawns no background process and degrades cleanly when uninstalled or unavailable—start sessions with the manual 1-line resume prompt in `projects/<name>/TRAIN.md`.

Example opt-in hook entry (for example in a local, gitignored `.claude/settings.local.json` inside your wiki checkout):

```json
{
  "hooks": {
    "SessionStart": [
      {
        "hooks": [
          {
            "type": "command",
            "command": "node scripts/wiki.mjs recap"
          }
        ]
      }
    ]
  }
}
```

Optional environment overrides: `WIKI_ROOT` (vault directory), `WIKI_RECAP_PROJECT` (filter to one project), `WIKI_RECAP_MAX_CHARS` (character cap, default `2400`), and `WIKI_RECAP_TIMEOUT` (seconds, default `3`).

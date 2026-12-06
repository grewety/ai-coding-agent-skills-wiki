---
title: Change Brief — Agent-Agnostic Supervisor Session Rotation & Per-Agent Adapters
type: brief
project: wiki
slug: agent-agnostic-supervisor-rotation
change_id: agent-agnostic-supervisor-rotation-01m966txyyehcs2fndnx0fcfqx
github_issue: null
lane: shipped
status: shipped
priority: 40
depends_on: none
scope_paths: runbooks/supervisor-dispatch.md, runbooks/adapters/README.md, runbooks/adapters/antigravity.md, runbooks/adapters/orca.md, runbooks/adapters/codex.md, scripts/wiki.mjs, scripts/wiki-wave.mjs, scripts/wiki.test.mjs
updated: 2026-12-06
shipped_date: 2026-12-06
shipped_commit: a38d54b
receipt_sha256: none
summary: "Add agent-agnostic successor rotation protocol, adapter rotation sections, and wave-plan --emit-rotation pointer helper; verified live at Wave 9->10 rotation"
---

# Change Brief: Agent-Agnostic Supervisor Session Rotation & Per-Agent Adapters

## Goal

Replace manual `/compact` prompts between bounded Wave-Train waves with an **agent-agnostic successor-session rotation contract** (launch a fresh 0%-context Supervisor session with the wave-handover prompt, verify startup, and close/retire the old session), while supporting **per-agent optimized rotation adapters** when a specific coding agent offers a cleaner native API.

## Scope

- Define the agent-agnostic successor-rotation protocol in `runbooks/supervisor-dispatch.md` and `runbooks/adapters/README.md`:
  - Pre-rotation gate: clean primary checkouts, committed wave handover (`wave-plan --emit-handover`), pause-file check, and bounded remaining-wave/wall-clock carry-forward.
  - Generic harness fallback (`runbooks/adapters/orca.md` / terminal multiplexer): spawn a fresh Supervisor pane/session running the configured coding-agent CLI with the handover prompt, verify liveness/turn start before exiting, then cleanly close/retire the predecessor session.
- Document and wire optional per-agent optimized rotation strategies in `runbooks/adapters/`:
  - **Antigravity (`runbooks/adapters/antigravity.md`):** Use local `ConversationService/CreateConversation` (same `$ANTIGRAVITY_PROJECT_ID`, inherited model, handover prompt) and optional `UpdateConversation` (`archived: true`) on the retiring conversation instead of terminal keystroke injection.
  - **Codex / Claude Code / other CLIs (`runbooks/adapters/codex.md`, future `claude-code.md`):** Launch a fresh CLI session with the handover prompt via the active harness (`orca` / `herdr`) and verify initial prompt ingestion (guarding against startup paste races) before retiring the predecessor pane.
- Optionally add a `wiki.mjs` handover-prompt helper so every adapter consumes the exact same deterministic handover payload.

## Hard Invariants

- Never attempt to spoof or self-inject user-only interactive slash commands (such as `/compact`) into a running agent's own TUI.
- Predecessor session MUST NOT exit or retire until successor session launch is verified (or else halt and notify the operator).
- Bounded Wave-Train limits (`waves_remaining`, `max_wall_hours`, pause-file path, and active operator holds/authorizations) MUST be passed verbatim and decremented monotonically—never reset on rotation.
- Zero machine-local paths or credentials in tracked files; host bindings stay in `_meta/local.md`.

## Non-Goals

- Modifying upstream coding-agent CLIs or adding unsupported internal hooks.
- Auto-approving governance gates across rotation boundaries.

## Done Looks Like

- `runbooks/supervisor-dispatch.md` and `runbooks/adapters/` specify the agent-agnostic rotation contract plus per-agent optimized paths (`antigravity`, `orca`, `codex`).
- At least one live bounded Wave-Train boundary rotates cleanly to a 0%-context successor session without manual `/compact`, preserving wave budget and clean primary checkouts.
- `node scripts/wiki-check.mjs --strict` passes cleanly.

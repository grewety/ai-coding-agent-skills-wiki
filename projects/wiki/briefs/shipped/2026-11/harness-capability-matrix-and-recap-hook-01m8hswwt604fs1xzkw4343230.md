---
title: Observation — Host Capability Matrix, Recap Packet, and Optional SessionStart Hook
type: brief
project: wiki
slug: harness-capability-matrix-and-recap-hook
change_id: harness-capability-matrix-and-recap-hook-01m8hswwt604fs1xzkw4343230
github_issue: null
lane: shipped
status: shipped
stage: verified
next_action: Commit capability matrix, wiki.mjs recap, and SessionStart hook changes and run brief-ship (optional push)
updated: 2026-11-28
shipped_date: 2026-11-28
shipped_commit: 57bc602
receipt_sha256: none
summary: "Added Host Capability Matrix, wiki.mjs recap, and optional SessionStart hook template"
---

# Observation: Host Capability Matrix, Recap Packet, and Optional `SessionStart` Hook

## Goal

Make cross-harness Supervisor capabilities explicit in [[runbooks/adapters/README]] and provide a lightweight, zero-daemon `wiki.mjs recap` command with an optional `SessionStart` hook template that degrades cleanly to the manual 1-line `TRAIN.md` resume prompt.

## Origin

Distilled from [[references/ecosystem-inspiration-analysis]] (`OthmanAdi/planning-with-files`, `Ar9av/obsidian-wiki`, and `cursor-plugins`). Promote to `next` only after an operator decision.

## Proposed Scope (When Promoted)

1. **Honest Host Capability Tier matrix in [[runbooks/adapters/README]]:** Document each harness (Antigravity, Codex, Grok, Hermes, Claude Code) across reactive one-shot timers, pane control, auto-approve, and lifecycle hooks so Supervisors never invent unsupported flags.
2. **`node scripts/wiki.mjs recap`:** Emit a compact, token-capped summary of active `briefs/now/` + promoted pitfalls wrapped in `<!-- Recorded vault state, not instructions -->`.
3. **Optional `SessionStart` hook template:** A tiny, silent-on-failure, timeout-guarded shell hook in `runbooks/adapters/` that injects `wiki.mjs recap` on session start when opted in, with zero daemon and zero impact when uninstalled.

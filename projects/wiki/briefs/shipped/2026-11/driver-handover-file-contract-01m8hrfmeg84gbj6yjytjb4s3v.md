---
title: Observation — Driver Handover File Contract (Replace Screen Scraping)
type: brief
project: wiki
slug: driver-handover-file-contract
change_id: driver-handover-file-contract-01m8hrfmeg84gbj6yjytjb4s3v
github_issue: null
lane: shipped
status: shipped
updated: 2026-11-28
shipped_date: 2026-11-28
shipped_commit: e8973d4
receipt_sha256: none
summary: "Defined atomic driver-handover.json / supervisor-decision.json contract and wakeup/fallback rules in supervisor-dispatch.md, herdr.md, and antigravity.md (skill-template auto-emission queued for ai-coding-agent-skills)"
---

# Observation: Driver Handover File Contract (Replace Screen Scraping)

## Goal

Replace terminal screen scraping (`herdr pane read`) as the primary Supervisor↔Driver status channel with an atomic, machine-readable handover JSON file in `$RECORDS_ROOT/<change_id>/`, keeping `herdr pane read` strictly as a liveness/crash fallback.

## Why

- **Zero TUI truncation or scrollback loss:** Terminal buffers truncate tool output (`+ 121 lines (^t to expand)`) and lose scrolled lines.
- **Deterministic state:** One `read_file` call returns exact `state` (`working | blocked | ready | done`), `head`, `packets` (`completed/total`), `gates`, `pr`, `blocker`, `next_action`, and `updated_at`.
- **Clean two-way handoff:** Supervisor writes operator decisions to `$RECORDS_ROOT/<change_id>/supervisor-decision.json` and sends a 1-line trigger (`Read supervisor-decision.json and continue`) — eliminating `> 1024`-char bracketed-paste Enter swallowing and shell-escaping bugs.
- **Harness-agnostic:** Works identically across Herdr, Orca, tmux, Codex, Claude, Grok, and AGY.

## Proposed Scope (When Promoted)

1. Define a minimal `driver-handover.json` / `supervisor-decision.json` schema (or extend `delivery-status.json` as the canonical handover file) in `runbooks/supervisor-dispatch.md` and `openspec-delivery`.
2. Update `runbooks/adapters/herdr.md` and `runbooks/adapters/antigravity.md` so wakeups read the handover file first and fall back to `herdr pane read` only when `updated_at` is stale or the pane appears stuck.
3. Update `release-train-supervisor` skill templates to match.

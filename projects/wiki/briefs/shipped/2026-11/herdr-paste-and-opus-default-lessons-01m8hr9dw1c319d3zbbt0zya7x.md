---
title: "Observation — Herdr Paste-Mode Enter & Reviewer Config Defaults from #92"
type: brief
project: wiki
slug: herdr-paste-and-opus-default-lessons
change_id: herdr-paste-and-opus-default-lessons-01m8hr9dw1c319d3zbbt0zya7x
github_issue: null
lane: shipped
status: shipped
updated: 2026-11-28
shipped_date: 2026-11-28
shipped_commit: 2ec85b6
receipt_sha256: none
summary: "Promoted Herdr <900-char paste/Enter check and strict zero-preamble reviewer config default into runbooks/pitfalls.md (#10-#11)"
---

# Observation: Herdr Paste-Mode Enter & Reviewer Config Defaults from `#92`

## Observed During `#92`

1. **Herdr `send-text` paste-mode Enter swallowing:** Sending a prompt `> 1024` characters via `herdr pane send-text` into a running Codex TUI triggered bracketed-paste mode (`[Pasted Content 1024 chars]`), which swallowed the single `herdr pane send-keys <pane> enter` without submitting. Confirming `• Working` via `herdr pane read` caught it immediately, and a second `enter` submitted it.
2. **Sonnet 4.6 preamble `Verdict:` drift vs Opus 4.6 compliance:** Under `claude-p2.json` (Sonnet 4.6), packet 5/5 failed `receipt-invalid` because Sonnet wrote a `Verdict:` line in prose before `BEGIN_REVIEW_RECEIPT` despite reporting 0 findings. Switching to `claude-opus-p2.json` (Opus 4.6) settled all 5/5 packets cleanly on the first try in ~6 minutes.

## Proposed Runbook / Pitfall Promotions (Requires Operator Decision)

- Add a pitfall to `runbooks/adapters/herdr.md` / `runbooks/pitfalls.md`: keep `herdr pane send-text` payloads concise (`< 900` chars) or verify `• Working` via `herdr pane read` and send a follow-up `enter` if `[Pasted Content ...]` appears.
- Prefer `claude-opus-p2.json` (or `grok-receipt-only.json` once `#92` ships) for multi-packet Direct-CLI reviews until `review-admission.mjs` ignores preamble `Verdict:` lines before `BEGIN_REVIEW_RECEIPT`.

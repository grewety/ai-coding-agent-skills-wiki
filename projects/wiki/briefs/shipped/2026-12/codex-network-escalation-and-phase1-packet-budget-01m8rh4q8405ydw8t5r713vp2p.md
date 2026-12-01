---
title: Observation — Escalate Codex Sandbox for Direct-CLI Reviews and Size Phase 1 Grants for Worst-Case Reservation
type: brief
project: wiki
slug: codex-network-escalation-and-phase1-packet-budget
change_id: codex-network-escalation-and-phase1-packet-budget-01m8rh4q8405ydw8t5r713vp2p
github_issue: null
lane: shipped
status: shipped
scope_paths: runbooks/pitfalls.md, runbooks/adapters/codex.md
updated: 2026-12-01
shipped_date: 2026-12-01
shipped_commit: abc4ec7
receipt_sha256: none
summary: "Promoted Codex network escalation & 10 USD Phase 1 budget to pitfalls #26 and adapters/codex"
---

# Observation: Escalate Codex Sandbox for Direct-CLI Reviews & Size Phase 1 Grants for Worst-Case Reservation

## Context (Wave 2 `#132` & `#133` Telemetry)

1. **Network-Blocked Sandbox `client-failed` (`0` Bytes / `$0`):** On `#133` (`approach-01`), invoking `review-candidate.mjs` inside `codex-linux-sandbox` without requesting network escalation caused `claude` to exit `1` after ~3 minutes with `0` bytes captured (`client-failed`). Requesting network escalation via Codex Auto-review resolved it immediately.
2. **Phase 1 Worst-Case Packet Reservation (`3 * $2.50 = $7.50`):** On `#132`, dispatching Phase 1 with a `5 USD` / `3`-packet grant paused before launching because `claude-opus-p2.json` pins `maxBudgetUsd: 2.5` per packet (`3` packets require `7.50 USD` worst-case reservation). Raising Phase 1 grants to `10 USD` (`max_packets: 3`) within the standing project cap avoided reservation pauses.

## Rule to Codify

- Instruct Codex `--approve-for-me` Drivers to invoke `review-candidate.mjs` with network escalation outside `codex-linux-sandbox`, and size Phase 1 approach-review grants to cover worst-case per-packet reservation (`10 USD` for `max_packets: 3` at `2.50 USD`/packet).

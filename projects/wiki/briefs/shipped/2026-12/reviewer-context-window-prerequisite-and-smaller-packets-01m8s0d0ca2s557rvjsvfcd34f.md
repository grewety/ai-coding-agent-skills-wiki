---
title: Observation — Declare >= 128k Reviewer Context-Window Prerequisite and Configurable Smaller Packet Caps
type: brief
project: wiki
slug: reviewer-context-window-prerequisite-and-smaller-packets
change_id: reviewer-context-window-prerequisite-and-smaller-packets-01m8s0d0ca2s557rvjsvfcd34f
github_issue: null
lane: shipped
status: shipped
scope_paths: runbooks/pitfalls.md, runbooks/supervisor-dispatch.md
updated: 2026-12-01
shipped_date: 2026-12-01
shipped_commit: abc4ec7
receipt_sha256: none
summary: "Promoted >=128k reviewer context-window prerequisite to pitfalls #28 and supervisor-dispatch"
---

# Observation: Declare `>= 128k` Reviewer Context-Window Prerequisite & Configurable Smaller Packet Caps

## Context (Wave 2 `#133` Grok 4.7 Inline Packet Telemetry)

- `review-inputs.mjs` currently packs up to ~`65 KB` of diff + whole files into a single review packet. On `#133`'s `a6cdc81` delta review, Grok 4.7 (`1.0.97`) reached `90k+` prompt tokens across 10 `read_file` turns at `reasoningEffort: "medium"` (timing out at `600s`), and truncated the packet at `reasoningEffort: "low"` (`264` bytes, no `BEGIN_REVIEW_RECEIPT`).
- Requiring a `>= 128k`-token effective context window implicitly narrows usable reviewer models unless packet sizing is also configurable or declared up front during agent/model selection.

## Rule to Codify

- Declare `>= 128k` effective context window as an explicit prerequisite when selecting Direct-CLI reviewer models for standard `65 KB` packets, and consider exposing a smaller configurable packet cap (`maxPacketBytes` / `diffBytes`) in `autonomous-implementation-review` so smaller-context or slower-reasoning models complete reliably within `600s`.

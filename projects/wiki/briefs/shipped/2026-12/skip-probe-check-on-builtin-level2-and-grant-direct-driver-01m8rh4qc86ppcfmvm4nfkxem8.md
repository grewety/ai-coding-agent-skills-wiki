---
title: Observation — Skip --probe-check on Built-In Level-2 Configs and Pre-Grant Direct-Driver Edits
type: brief
project: wiki
slug: skip-probe-check-on-builtin-level2-and-grant-direct-driver
change_id: skip-probe-check-on-builtin-level2-and-grant-direct-driver-01m8rh4qc86ppcfmvm4nfkxem8
github_issue: null
lane: shipped
status: shipped
scope_paths: runbooks/pitfalls.md, runbooks/supervisor-dispatch.md
updated: 2026-12-01
shipped_date: 2026-12-01
shipped_commit: abc4ec7
receipt_sha256: none
summary: "Promoted skip --probe-check on built-in Level-2 & Direct-Driver grant to pitfalls #27 and supervisor-dispatch"
---

# Observation: Skip `--probe-check` on Built-In Level-2 Configs & Pre-Grant Direct-Driver Edits

## Context (Wave 2 `#132` & `#133` Telemetry)

1. **Built-In Level-2 Configs vs. `--probe-check`:** On `#133`, the Driver ran `--probe-check` against production `claude-opus-p2.json` (`maxBudgetUsd: 2.5`, `timeoutMs: 600000`), which rejected the production pin because `--probe-check` validates bounded probe configs (`30s` / `$0.01`). Built-in qualified Level-2 configs run `review-candidate.mjs --prepare` / `--check` directly without `--probe-check`.
2. **Pre-Grant Direct-Driver Edits on Pre-`#132` Parents:** On `#132`, Phase 2 paused after `approve and run` on the legacy `"orchestrator does not edit worker code"` rule until explicit Direct-Driver (`schemaVersion: 2`) edit authorization was relayed. Including that 1-clause authorization in `#133`'s Phase 2 trigger eliminated the pause completely.

## Rule to Codify

- Do not run `--probe-check` against built-in qualified Level-2 production reviewer configs, and include explicit Direct-Driver (`schemaVersion: 2`) edit authorization in Phase 2 `approve and run` triggers on any repo parent that predates Direct-Driver consolidation.

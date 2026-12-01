---
title: Observation — Keep gate-capture.mjs Commands Repo-Relative for Schema-2 Receipts
type: brief
project: wiki
slug: keep-gate-capture-commands-repo-relative
change_id: keep-gate-capture-commands-repo-relative-01m8r1wb20faqtpv3hvzfxj4mt
github_issue: null
lane: shipped
status: shipped
scope_paths: runbooks/pitfalls.md, runbooks/supervisor-dispatch.md
updated: 2026-12-01
shipped_date: 2026-12-01
shipped_commit: 3cafc12
receipt_sha256: none
summary: "Promoted repo-relative gate-capture commands and multi-group max_packets: 10 pre-bundling into pitfalls #24 and supervisor-dispatch"
---

# Observation: Keep `gate-capture.mjs` Commands Repo-Relative for Schema-2 Receipts

## Context (`#127` PR `#128` Phase 3 Telemetry & `#126` Multi-Group Packet Cap)

1. **`gate-capture.mjs` Verbatim Replay in Tracked `receipt.json`:**
   - `schemaVersion: 2` `evidence/receipt.json` replays the exact `gates` command arrays bound during the Phase 2 candidate review. On `#127`, passing absolute local cache/profile paths (`opengrep-cli` / `skills_guard.py`) inside `gate-capture.mjs` instead of running them as separate retained sidecar checks required a `2.60 USD` Phase 3 evidence refresh against path-free repo-relative gate commands (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`) so `receipt.json` stayed 100% free of private host paths.
2. **Multi-Group Phase 2 Packet Ceiling (`9` Packets Within Unchanged `20 USD` Cap):**
   - Two-group changes (`#126`) need `4` packets for Task Group 1 plus `4` packets for Task Group 2 (`8` packets total within `< 8 USD`). Pre-bundling `max_packets: 10` within the unchanged `20 USD` Phase 2 / `30 USD` project cap avoids a mid-Phase-2 packet-count pause.

## Rule to Codify

- Pass only repository-relative gate commands (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`) into `gate-capture.mjs`, while running local SAST (`opengrep-cli`) and `skills-guard` baseline comparisons as separate retained sidecar checks under `$RECORDS_ROOT/<change_id>/`. Pre-bundle `max_packets: 10` within the standing `20 USD` / `30 USD` caps for multi-group Phase 2 dispatches.

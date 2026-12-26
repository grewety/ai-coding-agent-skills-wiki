---
title: Wave 13 Recap — ai-coding-agent-skills
type: wave-recap
project: ai-coding-agent-skills
wave: 13
date: 2026-12-26
shipped_change_ids:
  - herdr-core-interactive-agents-and-rotation-01maqfq7ekznx29hsm5r3rwqgb
updated: 2026-12-26
---

# Wave 13 Recap — `ai-coding-agent-skills`

## Shipped
- **Support interactive Herdr Core (`hc`) agent launches and session rotation (`#1039`)** — `herdr-core-interactive-agents-and-rotation-01maqfq7ekznx29hsm5r3rwqgb`
  - Implementation PR `#1040` merged at `2ae81f77b61ddc20307a81f7fdec822061119aeb` (`11` passed, `2` skipped, `0` failing across Ubuntu, macOS, and Windows).
  - Post-merge `Publish skills` (`51927602585`) deployed GitHub Pages (`verify-pages-parity.mjs`: `253/253` files matched, `0` failures).
  - Archive PR `#1041` merged at `6ed6c894f825b1c43851debc34c2c3a8a4fb3a59` (issue `#1039` closed; PR `#1040` closed; `openspec validate --all --strict` `28/28`, `validate:openspec --require-issue` `ok: true`).
  - Cross-family review: Claude Opus 5.6 R1 (`F1`–`F6`) + Gemini Neon High R1 (`N1`–`N3`) -> bounded Codex fix `7e660f76` -> Claude Opus 5.6 R2 **`Verdict: No findings`** (`0` denials).
  - `opengrep-cli` SAST: `114` rules on modified scripts, `0` findings.
  - Versions shipped: `wiki-delivery-sync` & `@grewety/delivery-wiki` `1.38.0`, `release-train-supervisor` `1.29.0`, `delivery-operations` `1.46.0`. Local skills updated for `claude-code`, `codex`, and `agy`; managed wiki runtime upgraded cleanly from `1.37.2` to `1.38.0` (`01aef31`, `79/79` wiki tests passing).

## Retrospective

### 1. What determined the critical path?

Phase 1 (20m, 3 charter-v1 cycles) + Phase 2 implementation (25m) + Opus R1 (4m27s) + Neon R1 (7m22s) + Codex fix turn (12m11s) + Opus R2 (3m26s) + PR #1040 CI (5m27s) + Publish skills & archive PR #1041 (3m22s). Linux ext4 worktree kept local test/build gates fast; Opus R1 + Neon R1 cross-family review caught 9 real defects before PR creation.

### 2. Which round trips were preventable?

Three preventable roundtrips occurred: (1) Phase 1 Driver stopped on OpenSpec 2.4.2 legacy-artifacts asks: true prompt until Supervisor confirmed the tracked .windsurf/workflows exception; (2) tests/delivery-operations.test.mjs (~183 KB) exceeded review-candidate.mjs's 131,072-byte whole-file export cap, forcing manual Opus R1/R2 + Neon R1 fallback; (3) /tmp/.git marker forced a TMPDIR=/var/tmp test rerun.

### 3. How efficiently did we use tokens?

Direct read-only Claude Opus 5.6 R1 ($2.49) + Gemini Neon High R1 against snapshot diff + Opus 5.6 R2 ($1.23) converged in one bounded Codex fix turn (176k tokens) with zero permission denials and zero CI fix roundtrips. Wave 12 predecessor t14 was closed on startup; current session stayed focused.

### 4. What unexpected problems did we encounter?

Three host/schema footguns surfaced: (1) hc get <t> --json omits top-level agent (using foreground.name, status.app, argv) and reports agy as status.app: antigravity, while hc run --json reports first_message.sent; (2) non-login hc run agy launches omit nvm bin from PATH on WSL2 so bare openspec resolves to the Windows shim; (3) wave-recap requires friction_log + valid state: completed|halted and scope_specs on shipped briefs.

### 5. Which limits are approaching?

skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation.mjs reached 49,422/50,000 bytes (578 bytes remaining) and 1,061/900 lines; tests/delivery-operations.test.mjs (~183 KB) exceeds the 131,072-byte whole-file export cap; runbooks/pitfalls.md remains at 7/15 active [external] rules.

### 6. Which interruptions were unnecessary?

Zero mid-phase operator interrupts; single 1-Touch Decision Card A used strictly for Wave 2 finish publication authority per carry-over hold.

### 7. How should the plan change?

Shipped #1039 (#1040/#1041), upgraded managed wiki runtime to 1.38.0 (79/79 wiki tests passing), committed wave-recap/workflow later briefs (871c6e5, 4863efa), and minted session-rotation-and-delivery-test-split in briefs/later/ to resolve the 49,422/50,000-byte session-rotation.mjs headroom alert and 183 KB test export cap.

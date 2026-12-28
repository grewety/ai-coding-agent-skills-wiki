---
title: Change Brief — Cross-harness native JSONL usage and tool-call telemetry
type: brief
project: ai-coding-agent-skills
slug: cross-harness-native-usage-telemetry
change_id: cross-harness-native-usage-telemetry-01maye6m0n79x1srdm6hpbb6s8
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/1177
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/harness-usage.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-recap-proof.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, tests/harness-usage.mjs, tests/delivery-operations-supervisor.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, skills/delivery-operations/AGENTS.md, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md
scope_specs: none
lane: now
status: active
stage: proposing
priority: 7
depends_on: none
prs: []
next_action: Running Phase 1 planning in linked worktree
worktree_head: 5a6b478d6cf7113b9ed7340dcc831b110d74a0d8
updated: 2026-12-28
---

# Change Brief: Cross-harness native JSONL usage and tool-call telemetry

## Goal

Add a deterministic, cross-harness native usage extractor (`harness-usage.mjs`) to `release-train-supervisor` inspired by [[warp-evaluation]] (`crates/warp_harness_usage`):
- Extract normalized cumulative token usage (`input`, `output`, `cacheRead`, `cacheWrite`, `reasoning`, `totalTokens`) and tool-call counts directly from native `claude`, `codex`, `agy`, and `pi` session JSONL logs.
- Report honest coverage diagnostics (`Usable` vs. `Unavailable`, `Fresh` vs. `Resumed`, `tokens_partial`, `tools_partial`, and structured reason codes) into Wave-Train stage records and `wave-recap` Measured ROI instead of silent zeros or vendor-locked server APIs.

## Problem Context (Sanitized)

- Today `wave-train-runner.mjs` and `wave-recap` track wall time, exit codes, and optional `codex-app-server` telemetry, leaving blind spots for Claude Code, Codex CLI direct mode, Antigravity (`agy`), and Pi sessions when measuring rework ROI and effort-escalation cost.
- Treating missing or truncated local session logs as `0 tokens` distorts cost/ROI comparisons across models and effort tiers.

## Scope

1. **Cross-harness JSONL usage extractor (`skills/delivery-operations/release-train-supervisor/scripts/harness-usage.mjs`):**
   - Implement pure Node ESM parsers for native session JSONL formats across `claude`, `codex`, `agy`, and `pi` (plus subagent log rollups where present), grouping disjoint usage by `(provider, model)` with bounded read/line safety limits.
   - Return an explicit tagged outcome:
     - `status: "usable"` with `{ sessionOrigin: "fresh" | "resumed", attribution: [...], toolCalls, coverage: { tokensPartial, toolsPartial, limitExceeded, reasons } }`, or
     - `status: "unavailable"` with structured `diagnostics` (`missing`, `unreadable`, `unsupported_schema`, `empty`) — never fabricating `0` token totals when logs are missing or unreadable.
2. **Wave-recap Measured ROI integration (`skills/delivery-operations/release-train-supervisor/scripts/wave-recap-proof.mjs`):**
   - Attach sanitized per-stage usage summaries (omitting raw prompts, file paths, and secrets) to wave evidence and `wave-recap` ROI proof summaries so effort-tier escalation (`low` vs `medium` vs `high`) and model comparisons have real token and tool-call numbers.
3. **Offline fixture tests & packaging sync:**
   - Add deterministic unit tests in `tests/harness-usage.test.mjs` covering synthetic JSONL fixtures for `claude`, `codex`, `agy`, and `pi`, resumed vs. fresh sessions, malformed/partial lines (`tokensPartial: true`), missing files (`unavailable`), and `wave-recap-proof.mjs` integration.
   - Synchronize `release-train-supervisor` and bundle version metadata.

## Hard Invariants

- Read-only against local harness session directories; never modify, truncate, or upload native CLI logs.
- Fail open with `status: "unavailable"` and reason codes when a harness log is absent or changes schema—never fail a wave solely because optional usage logs could not be parsed.
- Scrub all machine-local paths and prompt text before recording telemetry into wave summaries.

## Non-Goals

- Requiring `codex-app-server` or external billing APIs.
- Touching `wave-train-watchdog.mjs` (scoped separately in the post-Wave-D hardening brief).

## Done Looks Like

- `harness-usage.mjs` extracts normalized `(provider, model)` token and tool-call counts with explicit `usable`/`unavailable` and partial-coverage diagnostics across `claude`, `codex`, `agy`, and `pi` fixtures and surfaces them in `wave-recap-proof.mjs`.
- All unit, packaging, and `check-candidate.mjs` checks pass cleanly.

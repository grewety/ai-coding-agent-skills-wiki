---
title: "Change Brief — Default CLI for multi-slot Herdr Core wave launch and batch decision grants"
type: brief
project: ai-coding-agent-skills
slug: herdr-core-wave-launch-and-batch-grant-cli
change_id: herdr-core-wave-launch-and-batch-grant-cli-01mb47es0fgkdh6214t0jsqrk9
github_issue: null
track: loop-improvement
priority: 13
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/driver-prompt.mjs, skills/delivery-operations/release-train-supervisor/scripts/herdr-windows-run.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, openspec/specs/herdr-supervision/spec.md, tests/, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/
scope_specs: herdr-supervision
lane: later
status: brief
stage: brief
prs: []
next_action: Scope exact files (respecting release-train-supervisor 50/50 file cap) and dual-model brief review before promotion to next/
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Default CLI for multi-slot Herdr Core wave launch and batch decision grants

> **Measured Wave 57 Trigger (`Q3` scratch-script audit):** Auditing `~/.gemini/antigravity-cli/brain/*/scratch/*.mjs` from 2026-12-30 found **7 ad-hoc `.mjs` launch/grant scripts** (`launch-wave-1.mjs`, `launch-wave-2.mjs`, `launch-wave1.mjs`, `launch-keebart-w2.mjs`, `launch-katafoxi-w2.mjs`, `launch-katafoxi-w3.mjs`, `issue-grants.mjs`) written across downstream delivery-wiki Supervisors to provision N linked worktrees, write per-slot instruction/decision files, resolve `herdr.space` via `hc get`, launch `hc run --bg --no-parent --no-notify` Drivers, and deliver batch 1-line `hc send` triggers.

## Goal

Extend `release-train-supervisor` CLI tooling (`driver-prompt.mjs` / existing Herdr Core runner without adding net-new files past the `50/50` package cap) to provide one deterministic command for:
1. Provisioning N disjoint worktrees from a verified `wave-plan --json` selection, writing per-slot private instruction/decision files under `$RECORDS_ROOT/<change_id>/`, resolving `herdr.space` (and `ovis.workspace` when present) via `hc get "$HC_TERMINAL_ID" --json`, and spawning N `hc run --bg --no-parent --no-notify` Drivers with verified pane identity readback.
2. Issuing per-change atomic `supervisor-decision.json` grants + `<= 650`-char 1-line triggers across one or multiple active slots cleanly in a single invocation.

## Scope

- Extend existing `release-train-supervisor` scripts (0 net-new files in `skills/delivery-operations/release-train-supervisor/`, keeping `<= 50` files and `<= 50,000` bytes per script) with `--wave-launch` and `--batch-grant` modes supporting `--dry-run` and `--json`.
- Enforce all Herdr Core safety invariants (`--no-parent --no-notify`, `-c tui.notifications=false`, `herdr.space` inheritance, owner-private records root, never mixing grants across changes).
- Add unit tests with mocked `hc` / worktree lifecycle calls and update `openspec/specs/herdr-supervision/spec.md` + mechanical companions per root `AGENTS.md`.

## Hard Invariants

- Never share or broadcast one grant payload across multiple changes: every `supervisor-decision.json` and 1-line trigger remains strictly bound to a single `<change_id>` and target terminal handle.
- Never omit `--no-parent --no-notify` or `herdr.space` labels on Driver launches, and never touch unrelated operator terminals.
- Respect `release-train-supervisor <= 50` files and `<= 50,000` bytes per script.

## Non-Goals

- Replacing the unattended `wave-train-runner.mjs tick` engine or modifying legacy POSIX standalone `herdr`.

## Done Looks Like

- Multi-slot Herdr Core wave launches and per-slot decision grants execute via one framework CLI command across all delivery-wikis with zero ad-hoc scratch launch/grant `.mjs` scripts, verified by unit tests and full 3-OS CI.

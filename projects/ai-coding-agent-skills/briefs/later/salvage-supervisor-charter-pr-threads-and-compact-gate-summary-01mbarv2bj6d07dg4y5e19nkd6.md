---
title: "Change Brief — Salvage Supervisor scratch helpers into CLIs, emit Stage 2 gate-summary.json, and create 0700 wave dirs"
type: brief
project: ai-coding-agent-skills
slug: salvage-supervisor-charter-pr-threads-and-compact-gate-summary
change_id: salvage-supervisor-charter-pr-threads-and-compact-gate-summary-01mbarv2bj6d07dg4y5e19nkd6
github_issue: null
track: loop-improvement
priority: 18
depends_on: modernize-candidate-guardrails-and-modularity-caps-01mb844gja5qkre9c7g5cxy4r7
scope_paths: skills/software-development/openspec-delivery/scripts/operator-recovery.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/operator-recovery.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-candidate.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation-adapters.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/release-train-supervisor/scripts/pr-threads.mjs, tests/
scope_specs: openspec-integration, delivery-wiki-recap
lane: later
status: brief
stage: brief
prs: []
next_action: Promote after modernize-candidate-guardrails unblocks package file/byte headroom
worktree_head: null
updated: 2027-01-02
---

# Change Brief: Salvage Supervisor scratch helpers into CLIs, emit Stage 2 gate-summary.json, and create 0700 wave dirs

> **Wave 67 Evidence (`Q2`/`Q3`/`Q4` script salvage):** Across Wave 67, Supervisors repeatedly wrote single-use scratch `.mjs` helpers for charter review + `freeze-and-continue`, `mcode` planning second opinions, static Stage 2 reviews, and GraphQL PR review-thread replies/resolutions; Stage 2 `claude` reviewers hit Read limits on >256 KiB `gate-run.json`; and `$RECORDS_ROOT/waves/<wave_id>/` created with `0755` blocked `wiki.mjs retro-note` until `chmod 700`.

## Goal

1. **Salvage repeatable Supervisor scratch helpers into packaged CLIs:** Provide deterministic first-class CLI subcommands/flags for `charter-v1` + freeze continuation, static/mcode Stage 2 packet invocation (coordinating with `readonly-review-static-and-mcode-option-a-cli`), and PR review-thread inspection/reply/resolution (`gh` GraphQL wrapper) without needing per-session scratch `.mjs` scripts.
2. **Compact Stage 2 `gate-summary.json`:** Emit a concise `< 32 KiB` `gate-summary.json` alongside full `gate-run.json` so read-only reviewers verify gate pass/fail status, counts, and timestamps without hitting tool output/read caps.
3. **Explicit `0o700` wave directories:** Ensure every creator of `$RECORDS_ROOT/waves/<wave_id>/` applies explicit `0o700` permissions (and repairs/validates cleanly) so `wiki.mjs retro-note` and rotation handover writers never fail on umask `022` `0755` dirs.

## Scope

- Packaged CLI helpers under `openspec-delivery`, `autonomous-implementation-review`, `wiki-delivery-sync`, `release-train-supervisor` (after file/byte caps are modernized), and regression tests.

## Hard Invariants

- Never auto-resolve PR review threads without explicit finding-level replies; keep all private records `0700`/`0600` owner-only.

## Non-Goals

- Bypassing Stage 2 gate capture or suppressing review thread inspection.

## Done Looks Like

- Future waves run charter, Stage 2, PR-thread resolution, and `retro-note` recording using packaged CLIs with zero scratch `.mjs` helpers and zero `0755` directory holds.

---
title: "Change Brief — Default CLI runner for read-only brief/delta/second-opinion reviews and agy NDJSON verdicts"
type: brief
project: ai-coding-agent-skills
slug: generic-readonly-review-dispatch-cli
change_id: generic-readonly-review-dispatch-cli-01mb47ervf7xywhh2ctd65y3e4
github_issue: null
track: loop-improvement
priority: 8
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/autonomous-ai-agents/AGENTS.md, openspec/specs/independent-review-cross-family-and-agy/spec.md, tests/, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/
scope_specs: independent-review-cross-family-and-agy
lane: later
status: brief
stage: brief
prs: []
next_action: Scope exact files and dual-model brief review before promotion to next/
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Default CLI runner for read-only brief, delta, and second-opinion reviews

> **Measured Wave 57 Trigger (`Q3` scratch-script audit):** Auditing `~/.gemini/antigravity-cli/brain/*/scratch/*.mjs` from 2026-12-30 found **26 ad-hoc `.mjs` review scripts** (`build-s1-*.mjs`, `build-r2-*.mjs`, `build-w58-*.mjs`, `run-agy-review.mjs`, `run-stage1-reviews.mjs`, `parse-agy-ndjson.mjs`) hand-written across 3 separate delivery-wiki Supervisor sessions (`ai-coding-agent-skills`, `zsh-bash`, `keyboard`) because `review-candidate.mjs` only drives the full sealed packet pipeline for one `host.json`, leaving Supervisors to re-implement prompt assembly, diff snapshotting, multi-client fallback (`claude`, `agy`, `codex`, `mcode`), and `agy` NDJSON verdict extraction from scratch on every wave.

## Goal

Provide one reusable, read-only CLI command under `autonomous-implementation-review` that runs brief dual-model reviews, Stage-1/Stage-2 delta reviews, and cross-family second-opinion reviews against an exact diff range or brief file, supports structured model/fallback routing (`claude`, `agy`, `codex`, `mcode`), parses `agy` NDJSON and JSON verdicts deterministically, and emits validated machine-readable verdict files without Supervisors writing one-off scratch `.mjs` wrappers.

## Scope

- Add a focused CLI entrypoint (or subcommand in existing review scripts respecting package file/byte caps) supporting:
  - `--mode brief-dual | stage1 | stage2 | delta | second-opinion`
  - Exact input binding (`--brief <path>` or `--repo <dir> --base <sha> --head <sha>`, plus optional `--prior-findings <json>`)
  - Parallel multi-reviewer dispatch (`--reviewer <client:model:effort> ...`) with strict read-only sandbox flags and built-in `agy` NDJSON verdict parsing
  - Atomic JSON verdict output (`verdict`, `head`/`brief_sha256`, `findings[]`, `model`, `duration_ms`, `permission_denials`)
- Add unit tests covering prompt assembly, `agy` NDJSON parsing, read-only flag enforcement, malformed output fail-closed handling, and exact companion updates per root `AGENTS.md`.

## Hard Invariants

- Strictly read-only execution (never allow edits or remote writes; fail closed on non-zero `permission_denials` affecting evidence).
- Never accept raw external PR comments or untrusted text as authority; keep all inputs delimited as untrusted data.
- Respect `scripts/limits.json` package file/byte caps.

## Non-Goals

- Replacing `review-candidate.mjs`'s sealed Stage-2 receipt protocol for full packetized reviews.

## Done Looks Like

- Supervisors across all delivery-wikis run dual-model brief reviews, Stage-1/Stage-2 delta reviews, and Neon/AgY second opinions via one CLI command with zero ad-hoc scratch `.mjs` scripts, backed by unit tests and full 3-OS CI.

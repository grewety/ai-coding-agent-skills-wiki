---
title: "Change Brief — Default CLI for multi-slot Herdr Core wave launch and batch decision grants"
type: brief
project: ai-coding-agent-skills
slug: herdr-core-wave-launch-and-batch-grant-cli
change_id: herdr-core-wave-launch-and-batch-grant-cli-01mbaezft8c6s6np0qebqm5cnk
github_issue: "1317"
track: loop-improvement
priority: 13
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/herdr-core-launch.mjs, skills/delivery-operations/release-train-supervisor/scripts/driver-prompt.mjs, skills/delivery-operations/release-train-supervisor/scripts/herdr-windows-run.mjs, skills/delivery-operations/release-train-supervisor/scripts/handover-write.mjs, skills/delivery-operations/release-train-supervisor/references/herdr.md, skills/delivery-operations/release-train-supervisor/references/handover.md, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, openspec/specs/herdr-supervision/spec.md, openspec/specs/release-train-driver-runtime/spec.md, openspec/specs/release-train-supervision/spec.md, tests/herdr-selection.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-supervisor-runner-boundary.test.mjs, tests/delivery-operations-supervisor-runner-recovery.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md
scope_specs: herdr-supervision, release-train-driver-runtime, release-train-supervision
lane: shipped
status: shipped
stage: pr-open
prs: "1327, 1328"
next_action: "Watch PR #1327 CI checks and merge once clean"
worktree_head: 65d5be8c74c9ce81b10c271e848274425feae8c1
updated: 2027-01-02
shipped_date: 2027-01-02
shipped_commit: e592eca129f9a57151572b6fb48a13a8ac0c2537
review_gates_required: none
receipt_sha256: none
summary: Add Herdr Core --wave-launch wave dispatch and --batch-grant atomic decision relay CLIs
---

# Change Brief: Default CLI for multi-slot Herdr Core wave launch and batch decision grants

> **Supersedes** `herdr-core-wave-launch-and-batch-grant-cli-01mb47es0fgkdh6214t0jsqrk9` (Decision Card A1, 2027-01-02) with a fresh 20-packet budget rebased onto `main` (`b4744667`) after the prior ID hit `packets: 20/20` while settling `charter-v1` R11 fixes (`F1`–`F17`). Seeded R11 planning artifacts are preserved at `$RECORDS_ROOT/changes/herdr-core-wave-launch-and-batch-grant-cli-01mbaezft8c6s6np0qebqm5cnk/seeded-r11-planning/`.
> **Measured Wave 57 Trigger (`Q3` scratch-script audit):** Auditing `~/.gemini/antigravity-cli/brain/*/scratch/*.mjs` from 2026-12-30 found **7 ad-hoc `.mjs` launch/grant scripts** (`launch-wave-1.mjs`, `launch-wave-2.mjs`, `launch-wave1.mjs`, `launch-keebart-w2.mjs`, `launch-katafoxi-w2.mjs`, `launch-katafoxi-w3.mjs`, `issue-grants.mjs`) written across downstream delivery-wiki Supervisors to provision N linked worktrees, write per-slot instruction/decision files, resolve `herdr.space` via `hc get`, launch `hc run --bg --no-parent --no-notify` Drivers, and deliver batch 1-line `hc send` triggers.

## Goal

Extend `herdr-core-launch.mjs` (primary CLI entry point, reusing `driver-prompt.mjs`, `herdr-windows-run.mjs`, and `handover-write.mjs` with zero net-new files past `50/50`) to provide deterministic `--wave-launch` and `--batch-grant` modes (with side-effect-free `--dry-run` and redacted `--json`):
1. **Preflighted N-slot `--wave-launch`:** Require approved project/wave selection, verified checkout/base revision, current brief identities, disjoint scopes (`overlap-check` against all active `Now` Drivers + `parallel_companions`), applicable leases/claims, readiness, and separate phase authority BEFORE mutating; provision N linked worktrees cleanly, store private briefs under `$RECORDS_ROOT/changes/<change_id>/`, verify Core identity + caller space (`herdr.space`, inheriting `ovis.workspace` only when space matches), assign unique attempt UUIDs, spawn `hc run --bg --no-parent --no-notify` (`codex --no-daemon -c tui.notifications=false`, qualified `claude`/`agy`), and verify live terminal identity, placement, agent, `cwd`, and `first_message.sent`, holding uncertain slots without automatic replay.
2. **Scoped `--batch-grant`:** Publish independently authorized `supervisor-decision.json` files atomically under `$RECORDS_ROOT/<change_id>/` (validating `change_id`, `decision_id`, `action`, freshness, checkpoint, freeze-ready `planCommit`/`planDigest` or finish-ready candidate as applicable, with separate private terminal-binding evidence), recheck the bound live session before each literal send, enforce existing `500`-char pointer / `650`-char decision ceiling, and emit monitoring verification requirements in the same turn.

## Scope

- Update `herdr-core-launch.mjs` (plus `driver-prompt.mjs`, `herdr-windows-run.mjs`, `handover-write.mjs` as needed), `references/{herdr,handover,wave-train}.md` (preserving `references/herdr.md` `2` `sh` fences and zero `hc stop`), `SKILL.md`, `skills/delivery-operations/AGENTS.md`, specs (`herdr-supervision`, `release-train-driver-runtime`, and `release-train-supervision` `< 45,000 B`), unit tests with mocked `hc`/worktree calls, and mechanical companions.

## Hard Invariants

- Never derive authority from a decision file, trigger, or advisory `wave-plan`; never share or broadcast one grant payload across multiple changes.
- Preserve both record layouts (`$RECORDS_ROOT/changes/<change_id>/` for briefs and `$RECORDS_ROOT/<change_id>/` for `supervisor-decision.json`) and never touch unrelated operator terminals or clean up partial failures silently.
- Zero net-new files in `release-train-supervisor` (`50/50`), scripts `<= 50,000 B` (and `<= 900` lines advisory), specs `< 45,000 B`, and all existing supervisor tests preserved.

## Non-Goals

- Replacing `wave-train-runner.mjs tick` or modifying legacy POSIX standalone `herdr`.

## Done Looks Like

- N-slot Herdr Core wave launch, single/multi-slot atomic decision publication, cross-change rejection, stale-identity rejection, pure `--dry-run`, partial-failure hold/reconciliation, and 3-OS mocked regression tests pass CI cleanly (with live host qualification tracked separately).

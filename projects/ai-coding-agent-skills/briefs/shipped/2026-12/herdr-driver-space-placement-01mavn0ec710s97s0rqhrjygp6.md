---
title: Change Brief — Preserve caller herdr.space label on Herdr Core Driver launches
type: brief
project: ai-coding-agent-skills
slug: herdr-driver-space-placement
change_id: herdr-driver-space-placement-01mavn0ec710s97s0rqhrjygp6
github_issue: "1088"
scope_paths: skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/herdr.md, skills/delivery-operations/release-train-supervisor/scripts/herdr-core-launch.mjs, docs/delivery-operations.md, README.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/environment-preparation.md, docs/claude-installation.md, docs/openspec-workflow.md, tests/delivery-operations-supervisor.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: herdr-supervision, release-train-supervision
lane: shipped
status: shipped
stage: shipped
prs: "1089, 1090"
next_action: Shipped in PR 1089 and archived in PR 1090
worktree_head: 0199d1d09499d02b97d02b0b9766dda7934070a2
updated: 2026-12-27
track: loop-improvement
priority: 8
depends_on: none
shipped_date: 2026-12-27
shipped_commit: 0199d1d09499d02b97d02b0b9766dda7934070a2
review_gates_required: none
receipt_sha256: none
summary: "Added herdr-core-launch.mjs with verified caller herdr.space placement, optional matching ovis.workspace carry-through, Core attachment checks, safe Windows hc.exe lookup, uncertain-launch handling, and readback verification"
---

# Change Brief: Preserve caller herdr.space label on Herdr Core Driver launches

## Goal

Ensure every Supervisor-launched Herdr Core Driver (`hc run --bg --no-parent --no-notify`) across POSIX and Windows deterministically resolves the caller's `herdr.space` (and matching `ovis.workspace` when present) from `hc get "$HC_TERMINAL_ID" --json` and passes `--label "herdr.space=<space_id>"` so supervised Drivers appear inside the owning vault/project Herdr space instead of falling into `Other terminals`.

## Scope

- Add a cross-platform, deterministic helper (or promote the existing space-resolution logic used by `session-rotation-adapters.mjs` and `herdr-windows-run.mjs`) for POSIX/Windows Herdr Core Driver launches that resolves the caller's `herdr.space` + optional `ovis.workspace` labels via `hc get`, constructs the exact `hc run --bg --no-parent --no-notify --label "herdr.space=..."` argv vector, and verifies `labels["herdr.space"]` on readback.
- Surface `--label "herdr.space=<space_id>"` (and the helper route) directly inside `skills/delivery-operations/release-train-supervisor/references/herdr.md` (`## Quiet Driver launches`) as well as `docs/delivery-operations.md` so ad-hoc Driver launches never omit space placement.
- Add unit tests covering caller space resolution, optional `ovis.workspace` carry-through, fail-closed behavior on malformed/unverified caller space, and readback verification of `labels["herdr.space"]`.
- Synchronize `release-train-supervisor` and `delivery-operations` patch versions across mechanical companions while keeping `skills/delivery-operations/AGENTS.md` untouched (`24,568 / 24,576` B) and specs well below `45,000` B.

## Hard Invariants

- Never break `--no-parent --no-notify` silent-Driver isolation or Codex `-c tui.notifications=false` suppression.
- Never hardcode terminal addresses or space IDs; resolve from verified `hc get` readback or explicit operator `--space` override only.
- Keep `skills/delivery-operations/AGENTS.md` untouched (`24,568 / 24,576` B) and preserve all existing OpenSpec/CI/security gates.

## Non-Goals

- Changing Herdr Core itself (`hc` CLI behavior when `--no-parent` is passed).
- Rewriting standalone POSIX `herdr` tab/workspace flows or Orca orchestration workers.

## Done Looks Like

- A single documented, tested Herdr Core Driver launch path (and `Quiet Driver launches` snippet) resolves and applies `--label "herdr.space=<space_id>"` on both POSIX and Windows and verifies placement on `hc get <handle> --json` readback so supervised Drivers never appear under `Other terminals`.

---
title: Change Brief — Clarify max-wall-hours input and align driver_browser_e2e sandbox defaults
type: brief
project: ai-coding-agent-skills
slug: wave-train-hours-hint-and-driver-localhost-e2e-boundary
change_id: wave-train-hours-hint-and-driver-localhost-e2e-boundary-01mb7znjs7qf31ghe8t8j7nezh
github_issue: null
scope_specs: release-train-supervision, herdr-supervision
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/decision-gate-bridge.mjs, skills/delivery-operations/release-train-supervisor/scripts/herdr-core-launch.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/delivery-operations/release-train-supervisor/references/wave-train.md, tests/
lane: later
status: brief
stage: brief
priority: 23
depends_on: herdr-core-wave-launch-and-batch-grant-cli-01mbaezft8c6s6np0qebqm5cnk
prs: []
next_action: Confirm planning authority
worktree_head: null
updated: 2027-01-01
summary: "Improve wave-train.mjs max-wall-hours error/suffix handling and reconcile review-config driver_browser_e2e against herdr-core-launch sandbox boundaries so Drivers do not hit localhost E2E retries."
---

# Change Brief: Clarify max-wall-hours input and align driver_browser_e2e sandbox defaults

## Observed Wave Feedback (2027-01-01)

1. **`wave-train.mjs` `max-wall-hours=5h` usability (`decision-gate-bridge.mjs:73`):**
   - Passing `max-wall-hours=5h` (matching prompt shorthand like `time-budget=5h` or `<h>` in `SKILL.md`'s `argument-hint`) throws bare `Invalid max-wall-hours` because `decimalMilliseconds(String(hours))` requires a unitless number (`max-wall-hours=5`).
2. **Driver localhost sandbox mismatch with `driver_browser_e2e: true` (`katafoxi-keymap-editor-extended` Wave 1):**
   - Even when adopter `review-config.json` / `PROJECT.md` indicates Driver-run Playwright E2E, `herdr-core-launch.mjs -- codex` launches `codex --no-daemon -c tui.notifications=false` in default `workspace-write` sandbox without loopback TCP binding. Drivers first fail Playwright localhost startup and retry/escalate around localhost, conflicting with `driver-safeguards.md#driver-verification-boundary` (`Keep Playwright E2E on Supervisor host tier` unless explicitly browser-capable).

## Goal

1. **Actionable `max-wall-hours` parsing/diagnostics (`decision-gate-bridge.mjs`, `SKILL.md`, `references/wave-train.md`):**
   - Decide explicitly (via design/spec) between accepting unambiguous `<n>h` hour strings OR keeping strict numeric parsing while returning `"Invalid max-wall-hours (expected plain number of hours, e.g. max-wall-hours=5)"` and updating `SKILL.md` examples (`max-wall-hours=<hours-number>`).
2. **Align Driver E2E policy with `herdr-core-launch.mjs` capability (`driver-safeguards.md`, `herdr-core-launch.mjs`):**
   - Clarify and preflight `driver_browser_e2e` vs launched Driver sandbox capability before wave dispatch: if `herdr-core-launch.mjs` launches sandboxed Drivers without localhost binding, omit localhost Playwright commands from Driver briefs and assign Playwright E2E/WCAG strictly to the Supervisor host tier automatically.

## Scope

- `skills/delivery-operations/release-train-supervisor/scripts/decision-gate-bridge.mjs`, `herdr-core-launch.mjs`, `SKILL.md`, `references/driver-safeguards.md`, `references/wave-train.md`
- Tests under `tests/` covering `parseWaveTrainRequest` diagnostics/parsing and brief/verification-tier selection without weakening `workspace-write` boundaries.

## Hard Invariants

- Never add YOLO / `--dangerously-bypass-approvals-and-sandbox` to `herdr-core-launch.mjs` Driver defaults.
- Preserve strict bounds checks (`> 0`, finite wall milliseconds, no unvalidated CLI flags).

## Non-Goals

- Adding new CLI verbs to `wave-train` or widening Codex sandbox privileges globally.

## Done Looks Like

- `wave-train` either parses/clearly diagnoses `max-wall-hours` formatting without cryptic failures, Supervisor preflight prevents sandboxed Drivers from receiving blocked localhost Playwright commands, and tests pass.

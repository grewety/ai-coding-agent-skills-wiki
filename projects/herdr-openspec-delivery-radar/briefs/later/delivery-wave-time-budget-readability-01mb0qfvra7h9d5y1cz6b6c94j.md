---
title: "Change Brief — Project rows: readable wave, time left and budget"
type: brief
project: herdr-openspec-delivery-radar
slug: delivery-wave-time-budget-readability
change_id: delivery-wave-time-budget-readability-01mb0qfvra7h9d5y1cz6b6c94j
github_issue: null
scope_paths: mods/delivery-radar/delivery-train-view.js, mods/delivery-radar/delivery-view.js, mods/delivery-radar/check-inbox.cjs, RECIPE.md, RECIPE.zh-CN.md
scope_specs: none
lane: later
status: brief
stage: brief
priority: 30
depends_on: delivery-settings-dialog-01mb0qfpn2nw9fbxay2j9xzc1q
prs: none
next_action: Confirm planning authority
worktree_head: null
updated: 2026-12-29
---

# Change Brief: Project rows: readable wave, time left and budget

## Goal

Let an operator see each project's Wave-Train state, current wave, remaining waves, wall-time countdown, and rolling spend/run budget at a glance in the sidebar — replacing the dense stack of abbreviated `W3 · 1/10w · 4m05s` and `—` lines with labelled, scannable metrics.

*Designed by Claude Opus 5.6 High from Windows `herdr-app` screenshots and repository inspection.*

## Scope

- `mods/delivery-radar/delivery-train-view.js`
- `mods/delivery-radar/delivery-view.js` (`drawWiki`, `supervisorButton`, and header trailing-slot summary content only)
- `mods/delivery-radar/check-inbox.cjs` (project row, train states, budget formats, signal warnings, and folded summary tests)
- `RECIPE.md` and `RECIPE.zh-CN.md` (lanes, Train, Budget, and Focus Supervisor sections)

## Design Specification (Opus 5.6 High)

1. **Wiki header row (`drawWiki`):** `h_flex().h(28).px(8).gap(6).items_center().rounded(6)` with `hover` `t.hover`, `folder-git-2.svg` (`14px`, `t.dim`), wiki name (`t.foreground`, `font_medium`), `"Intake <n>"` (`t.muted`, or `t.accent` when `> 0`), `"<n> issue(s)"` in `t.blocked` instead of `"⚠"` when diagnostics exist, and `12px` chevron on the right while preserving the detailed tooltip.
2. **Project card layout & Line 1 (Name + State):** `v_flex().px(8).py(8).gap(6).rounded(6)` preserving existing click/hover/focus behavior. Line 1: project name (`14px`, `flex_1().min_w(0).truncate()`) paired with right-aligned `font_medium` train state (`"Running"` in `t.working` + `statusMark`, `"Held"` in `t.blocked`, `"Crashed"` in `t.ansi1`, `"Ready"`/`"Ended"`/`"Idle"`/`"Unverified"` in `t.muted`, keeping `train.reason` in tooltip, and appending `"Paused"` in `t.blocked` when `train.paused === true`).
3. **Line 2 (Labeled train metrics):** Three equal cells via `h_flex().gap(8)` / `v_flex().flex_1().min_w(0)` with `11px` `t.dim` captions and `12px` `t.foreground` values: `"Wave"` (`"3"`), `"Waves left"` (`"1 of 10"`, colored `t.blocked` only when `deliveryWaveWarning(train)` is true), and `"Time left"` (`"4m05s"`, tooltip showing wall-time limit ISO deadline or `"The train reported no wall-time limit."` without warning-coloring percentage). When `train` is `null`, show `"No train data · <reason>"` and omit the state word.
4. **Line 3 (Budget & signals):** Caption `"Budget"` followed by wrapping `t.muted` summary (`"Daily $0.00 · no cap"` / `"Weekly $8.25 of $10.00"`), leading with `"Paused"` in `t.blocked` when `budget.paused` is true (omit `"Budget active"`). Render alert signals one per line (`t.blocked` for warnings, `t.ansi1` for pauses, e.g., `"Weekly spend at 82.5% of cap ($8.25 of $10.00)"`, `"Daily runs paused: 5 of 4 (125%)"`). When `budget` is `null`, show `"No budget data · <reason>"`.
5. **Line 4 (Lanes, compact Intake & Focus Supervisor):** `"Now 1 · Next 2 · Later — · Parked 0"` (`11px`, `t.muted`, per-lane reasons in tooltip) with right-aligned `"Intake <n>"` (Incoming/Pending/Held/Notes breakdown in tooltip), followed by `button(t, rowId + "-supervisor", { text: "Focus Supervisor", size: "micro", disabled: !action })` with `stop()` preserving reason tooltips even when disabled.
6. **Collapsed panel header summary:** When `#delivery-wikis` is folded, summarize known train states in the trailing slot (e.g., `"2 running · 1 held"`), or wiki count when none are running/held, without displaying live ticking countdowns while collapsed.

## Hard Invariants

- Unknown values (`null`) never coerce to zero (`"4+"` and `"—"` keep exact semantics).
- `"Wave 3"` and `"1 of 10"` stay separate rather than falsely implying wave number out of max waves.
- `parseFleet`, polling intervals, `deliveryCountdown` rounding, `deliveryWaveWarning`, countdown visibility/fold guards, Supervisor matching/ambiguity rules, and read-only boundary remain unchanged.
- `"no cap"` clarifies USD cap only (tooltip notes a run cap may still apply).

## Non-Goals

- Do not add mutable pause/resume/budget write controls in the sidebar.

## Done Looks Like

- At default `300px` sidebar width, typical projects show state, wave, waves left, time left, and budget cleanly without horizontal clipping; unconfigured/partial metrics stay compact (`<= 4` short lines + button) with gap reasons.
- Tests cover all 7 train states, paused+running, null metrics, zero values, capped vs uncapped budgets, both signal levels, and folded header summary, while existing countdown/Supervisor tests pass.
- Both `RECIPE` files document `Wave`, `Waves left`, `Time left`, and `Budget` using the exact UI terms.
- Both `node --test mods/delivery-radar/check-inbox.cjs` and `herdr-app check mods/delivery-radar` pass.

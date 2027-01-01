---
title: "Change Brief — Per-project cards, inline diagnostics, Overview alerts and dual-tab preview"
type: brief
project: herdr-openspec-delivery-radar
slug: radar-project-cards-and-inline-issues
change_id: radar-project-cards-and-inline-issues-01mb72ec21nss7k8hhfzbkwe8h
github_issue: null
scope_paths: mods/delivery-radar/delivery-settings.js, mods/delivery-radar/delivery-model.js, mods/delivery-radar/delivery-train-view.js, mods/delivery-radar/delivery-board.js, mods/delivery-radar/cockpit.js, mods/delivery-radar/check-delivery.cjs, mods/delivery-radar/check-cockpit.cjs, preview.png, README.md, README.zh-CN.md, RECIPE.md, RECIPE.zh-CN.md
scope_specs: none
lane: shipped
status: shipped
stage: finish-ready
priority: 10
depends_on: none
prs: "12"
next_action: "Stage 2 R2 clean (Claude Opus 5.6 approve, 0 findings; Gemini Neon R1 + opengrep SAST clean) at 2be1c84. Awaiting operator publication Decision Card."
worktree_head: 2be1c84301e534026d7ea293ce264008fba6458d
updated: 2027-01-01
shipped_date: 2027-01-01
shipped_commit: 304b40b8a1e6b60e464373502e3a9a18a2104dca
review_gates_required: none
receipt_sha256: none
summary: "Shipped bordered Brief-First project cards, quiet B1 spend footers, fail-closed cleanError host mapping, inline diagnostics, Overview issue cues, and dual-tab preview (PR #12)."
---

# Change Brief: Per-project cards, inline diagnostics, Overview alerts and dual-tab preview

## Goal

Implement the operator-approved Cockpit UI refinement across both **Overview** (`Trains`) and **Delivery** (`forgegod/herdr-openspec-delivery-radar`):

1. **Distinct per-project cards & identity (`delivery-board.js`, `delivery-train-view.js`):** Render every project in both `Delivery` and `Overview` (`Trains`) as an enclosed bordered card (`.px(7).py(7).gap(4).rounded(6).border(1)` with `alpha(t.foreground, "0a")` fill, `.hover(alpha(t.foreground, "12"))`, `.active(t.selected)`, and `alpha(t.ansi1, "66")` border for `crashed` trains) plus a deterministic `14px` `projectMark("mods/delivery-radar", { name: deliveryLabel(project) }, 14, t, ps)` monogram matching `Overview` Spaces.
2. **Written-out inline diagnostics & remediations (`delivery-model.js`, `delivery-board.js`, `delivery-settings.js`):** Surface all actionable issues and explanations directly in plain text without hover/tooltips:
   - Host errors (`cleanError(state.error)` ANSI/control-char sanitized & wrapped) and `missingCli` callout cards (`Open settings` button attached).
   - Unmatched vault diagnostics (`unmatchedLabel(d)` + wrapped `deliveryAdvice(d)`).
   - Expanded two-line `h(40)` wiki headers (`Line 1`: icon + `wikiName` + chevron; `Line 2`: `<N> projects · Intake <label> · ⚠ <M> issues`), with wiki-level inline notes + grouped `> 3` idle summary (`"N projects (...) · Idle · records missing..."`).
   - Project-card inline callouts (`deliveryCallout` via `div().flex().gap(5)` — never unverified `items_start` or hover `.border_color`) immediately below `trainTitle`, plus disabled/ambiguous `Focus Supervisor` inline text (`"Multiple live Supervisors match this project"` in `t.blocked`, unlinked in `t.dim`), while folding a wiki collapses body cards cleanly while keeping header `⚠ N issues` visible (`F1`).
   - Suppress benign `idleRecordsMissing` from amber issue badges via `actionableIssue(d, owner) = deliveryIssue(d) && !idleRecordsMissing(d, owner)` (preserving `deliveryIssue()` and `deliveryIntake()` tooltip parity).
3. **Overview issue cues (`cockpit.js`, `delivery-board.js`, `delivery-train-view.js`):** Add `⚠ N` indicator to `#cockpit-delivery` tab and `#cockpit-trains` heading (`cockpit-trains-issues`), plus a `16px` compact issue line directly below `trainTitle` inside compact `Trains` cards (`view.trainsH = 24 + heights.reduce((s, h) => s + h + 4, 0)`).
4. **Tests, dual-tab `preview.png` & bilingual docs (`check-delivery.cjs`, `check-cockpit.cjs`, `preview.png`, `README*.md`, `RECIPE*.md`):** Update tests for `h(40)` wiki headers, leading monograms, idle badge suppression, `trainsH`, and inline diagnostic coverage; regenerate `preview.png` as a side-by-side `Overview` + `Delivery` composite and update English/Chinese docs.

### Brief-First hierarchy and B1 spend footer

- On Delivery, put Briefs immediately below the title and any actionable alert. Show Now, Next, Later and Parked as count tiles. Tint active Now and Next, distinguish unknown counts from zero, and size pipeline segments in proportion to known positive counts. Omit an empty bar. Show nonzero and unknown Intake buckets as chips and collapse four known zeroes to `Intake 0`.
- Follow Briefs with one compact Wave summary and a slim 3px progress bar when the train has wave data or an active lifecycle state. Omit empty idle telemetry.
- Show at most one 11px Spend line when budget data exists. Keep healthy Day and Week amounts muted, and emphasize only warnings or pauses. Omit the line when data is absent. Remove dollar gauges, stacked windows, repeated signals and placeholder copy. Preserve inline actionable budget diagnostics.
- In Overview, follow the title and optional issue cue with a 16px Now, Next, Later and Intake row. Combine optional Wave and trailing spend in a single row. Include every visible row in the card height. The issues link and unlinked cards open Delivery.

## Scope

- Product implementation & tests in `mods/delivery-radar/{delivery-settings.js,delivery-model.js,delivery-train-view.js,delivery-board.js,cockpit.js,check-delivery.cjs,check-cockpit.cjs}`.
- Visual preview `preview.png` (side-by-side dual-tab composite) and `README.md`, `README.zh-CN.md`, `RECIPE.md`, `RECIPE.zh-CN.md`.
- External OpenSpec planning in `--store herdr-openspec-delivery-radar-openspec` (`skip_specs: true`). Keep `t3-inbox-ergonomics-design-review-01mb1an7nyxfw2jp9r80n32ace` in `later/` untouched.

## Hard Invariants

- Preserve external-store zero-footprint rule: ZERO `openspec/` or control-plane files inside the `forgegod/herdr-openspec-delivery-radar` product checkout/worktree.
- Zero hover-only failures: every `actionableIssue`, host error, unmatched vault, and ambiguous/disabled Supervisor explanation renders inline without `.truncate()` on Delivery callout copy.
- `projectMark` uses `{ name: deliveryLabel(project) }` with NO `id` or `folder` (`0` background `exec` calls); `#delivery-board` keeps flat children (`gap(6)`, trailing `.h(8)` spacer, zero `pt`/`pb`); zero new `stop()` focus handles for non-interactive callouts; zero uncurated strings/paths/tokens/raw ANSI stderr leaked in UI or tooltips.
- Both `node --test mods/delivery-radar/check-inbox.cjs` and `herdr-app check mods/delivery-radar` pass cleanly.

## Non-Goals

- Modifying `list-view.js`, `row-view.js`, `focus.js`, `button.js`, `color.js`, or `main.js`, removing `t3-inbox-ergonomics-design-review-01mb1an7nyxfw2jp9r80n32ace` from `later/`, or weakening `deliveryLabel` / `recordHint` sanitization.

## Done Looks Like

- Verify card order, proportional counts, unknown and empty lanes, Intake summaries, Wave visibility, spend states and compact heights in both tabs. The dual-tab preview shows Briefs ahead of Wave and spend.

- Projects in both `Overview` (`Trains`) and `Delivery` render as clear bordered monogrammed cards with `0` visual bleed; all issues & remediations read plainly inline on dark and light Herdr themes at `300px` width (zoom `1` and `1.1`).
- `node --test mods/delivery-radar/check-inbox.cjs` and `herdr-app check mods/delivery-radar` pass; dual-tab `preview.png` and bilingual docs are updated and verified.

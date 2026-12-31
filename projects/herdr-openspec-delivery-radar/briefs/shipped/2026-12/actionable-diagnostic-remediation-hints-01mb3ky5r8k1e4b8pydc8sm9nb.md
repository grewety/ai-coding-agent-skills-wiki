---
title: Change Brief — Actionable remediation hints for Delivery Radar status diagnostics
type: brief
project: herdr-openspec-delivery-radar
slug: actionable-diagnostic-remediation-hints
change_id: actionable-diagnostic-remediation-hints-01mb3ky5r8k1e4b8pydc8sm9nb
github_issue: null
priority: 45
depends_on: none
scope_paths: mods/delivery-radar/delivery-model.js, mods/delivery-radar/delivery-train-view.js, mods/delivery-radar/delivery-board.js, mods/delivery-radar/check-delivery.cjs, mods/delivery-radar/check-inbox.cjs
scope_specs: none
lane: shipped
status: shipped
stage: pr-open
prs: "11"
next_action: "Watch PR #11 CI checks and merge"
worktree_head: f7aca69aad2c201990cb4a7e60334e688532dce9
updated: 2026-12-31
shipped_date: 2026-12-31
shipped_commit: 5732a87518de75b878dc874b6f1a0c4bffcd4891
review_gates_required: none
receipt_sha256: none
summary: "Mapped fleet-status diagnostic reasons to actionable remediation guidance with safe relative hints and secondary codes (PR #11)"
---

# Change Brief: Actionable remediation hints for Delivery Radar status diagnostics

> Operator feedback (2026-12-30): Delivery Radar currently renders terse internal `fleet-status` diagnostic strings verbatim (e.g., `ai-coding-agent-skills · train · Unsafe record permissions`), which do not explain what failed or what action fixes the issue.

## Goal

Translate `fleet-status` diagnostic reasons in **Delivery Radar** (`delivery-model.js`, `delivery-train-view.js`, `delivery-board.js`) into plain-language, actionable remediation advice explaining *what* failed and *how* to fix it (while preserving any safe relative path/hint emitted by `wiki-fleet-status` and keeping raw diagnostic codes available as concise secondary context).

## Scope

- Map known `fleet-status` diagnostic reasons (including `"Unsafe record permissions"`, `"Unreadable evidence"`, `"Redirected directory"`, `"Unsafe evidence path"`, `"ENOENT"`, `"Unavailable bindings"`, `"Invalid grant"`, `"Unknown bus target"`, `"Conflicting runner lock"`, `"Wave state without grant"`, etc.) in `mods/delivery-radar/delivery-model.js` to clear user-facing remediation text—for example:
  - `"Unsafe record permissions"` -> `"Permissions on private records/handover files are too permissive; restrict directories to 0700 and files to 0600 (owner-only)."` (appending any safe relative path/detail if provided by `fleet-status`).
  - `"Unavailable bindings"` -> `"Local project binding missing in _meta/local.md; add or verify the checkout binding in this wiki."`
  - `"Invalid grant"` / `"Grant project mismatch"` -> `"Wave-Train grant.json is invalid or targets another project; inspect or regenerate grant.json."`
- Display the actionable guidance clearly in `delivery-board.js` / `delivery-train-view.js` tooltips and issue summaries without overflowing compact sidebar lines.
- Add deterministic unit assertions in `mods/delivery-radar/check-delivery.cjs` (covered by `node --test mods/delivery-radar/check-inbox.cjs`).

## Hard Invariants

- Never render machine-local secrets, credentials, or raw unredacted private paths beyond safe relative identifiers.
- Preserve existing non-issue filters (such as `handover-without-grant`, `Other bus target`, and idle empty-now `ENOENT`) and `herdr-t3-inbox` / `delivery-radar` layout contracts.

## Non-Goals

- Auto-mutating filesystem permissions or running shell fixes from the Delivery Radar UI.

## Done Looks Like

- Every `⚠ N issue(s)` tooltip and `Unverified` train explanation in Delivery Radar tells the operator what check failed and what concrete fix to apply, with passing `check-delivery.cjs` / `check-inbox.cjs` tests.

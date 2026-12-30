---
title: "Change Brief — Deduplicate wiki header tooltips and handle uninitialized records_root noise in Delivery Radar"
type: brief
project: herdr-openspec-delivery-radar
slug: radar-tooltip-dedup-and-idle-records-clarity
change_id: radar-tooltip-dedup-and-idle-records-clarity-01mb2xtzc22ztx4ztrvsr9v6ax
github_issue: null
scope_paths: mods/delivery-radar/delivery-board.js, mods/delivery-radar/delivery-model.js, mods/delivery-radar/check-delivery.cjs, mods/delivery-radar/check-inbox.cjs
scope_specs: none
lane: shipped
status: shipped
stage: pr-open
priority: 25
depends_on: none
prs: "10"
next_action: "Merged PR #10; shipping brief"
worktree_head: 79cfc8740921aafdaddbc2980dc437adc5e10376
updated: 2026-12-30
shipped_date: 2026-12-30
shipped_commit: 881825c4977967cc7c0938259875529401727e21
review_gates_required: none
receipt_sha256: none
summary: "Deduplicated wiki header tooltips, grouped repeated diagnostics, and clarified idle records_root ENOENT (PR #10)"
---

# Change Brief: Deduplicate Wiki Header Tooltips and Handle Uninitialized `records_root` Noise in Delivery Radar

## Goal

Fix the header tooltip duplication, multi-project tooltip overflow, and uninitialized-records clarity issues observed live in `herdr-app` on Windows when viewing multi-project delivery wikis (such as a 9-project downstream wiki where 8 idle projects lack a created `$RECORDS_ROOT/<project>` directory):

1. **Deduplicate `wiki.alias` and `wiki.vault` in `drawWiki` (`mods/delivery-radar/delivery-board.js:35`):**
   - `delivery-wiki fleet-status --root ...` returns the canonical vault path as both `wiki.alias` and `wiki.vault`. `drawWiki` currently emits `[wiki.alias, wiki.vault, total.tooltip].join("\n")`, printing the identical path twice on the first two lines of every wiki header tooltip. Emit `wiki.alias` only when it differs from `wiki.vault`.
2. **Compact / group repeated per-project intake & diagnostic lines in `deliveryIntake` (`mods/delivery-radar/delivery-model.js`):**
   - On vaults with many projects (e.g., 9 projects), emitting one full `project · incoming —, pending —, held —, pending_notes —` line per project **plus** one `project · field · reason` line per identical diagnostic creates an oversized tooltip that clips off the bottom of the `herdr-app` window.
   - Compact or group identical repeated diagnostics (e.g., `<N> projects · records_root · ENOENT` or capped summary with named projects when `> 3` share the exact `(field, reason)` pair) and keep per-project intake summaries concise so all distinct warning/error causes remain visible inside the viewport.
3. **Clarify idle uninitialized `records_root` (`ENOENT`) vs. real custody/corruption diagnostics:**
   - Distinguish idle projects with `now: 0` and uninitialized default `$RECORDS_ROOT/<project>` (`records_root: ENOENT`) clearly in tooltips/status without silencing genuine custody breaches (`Unsafe record permissions`), symlinks, corrupt JSON, or missing explicitly-configured paths. (Note: evaluate whether `wiki-fleet-status.mjs` should also tag/omit uninitialized default `records_root` on `now: 0` idle projects in a paired `ai-coding-agent-skills` change, while keeping `delivery-radar` backward-compatible with `1.42.4` `fleet-status`.)
4. **Deployment note (`herdr-app` Windows mod sync):**
   - Ensure the Windows `herdr-app` mod installation (`%USERPROFILE%\.config\herdr-app\mods\delivery-radar`) is synced past PR #9 (`47067567`) alongside this fix and verified live on a multi-project vault in `herdr-app`.

## Scope

- `mods/delivery-radar/delivery-board.js`: deduplicate `[wiki.alias, wiki.vault]` in `drawWiki` header tooltip.
- `mods/delivery-radar/delivery-model.js`: group/compact repeated `(field, reason)` diagnostic lines and multi-project `deliveryIntake` tooltip rows so 9+ project vaults fit cleanly without clipping distinct alerts.
- `mods/delivery-radar/check-delivery.cjs` (and `check-inbox.cjs` if needed): add regression tests for `wiki.alias === wiki.vault` header tooltip deduplication, multi-project (9-project) grouped diagnostics, and preservation of distinct custody/corruption failures.

## Hard Invariants

- Never suppress genuine custody/permission/symlink/corrupt diagnostics (`Unsafe record permissions`, `Redirected directory`, `Grant project mismatch`, `EACCES`, invalid JSON) or unmatched host diagnostics.
- Preserve `delivery-wiki fleet-status --json` read-only schema v1 contract and backward compatibility.

## Non-Goals

- Changing `fleet-status` CLI flags or `delivery-wiki` schema v1 fields inside `herdr-openspec-delivery-radar`.

## Done Looks Like

- Wiki header tooltips show the vault path once when `wiki.alias === wiki.vault`.
- Multi-project (9+ project) tooltips stay compact and readable inside `herdr-app` without overflowing off-screen or repeating identical lines verbatim.
- `node --test mods/delivery-radar/check-inbox.cjs` passes on Linux and Windows CI, and `herdr-app check mods/delivery-radar` + live `herdr-app` screenshot verification pass on Windows desktop.

---
title: Change Brief — Windows/WSL2 compatibility and mod identity for herdr-openspec-delivery-radar
type: brief
project: herdr-openspec-delivery-radar
slug: windows-compat-and-mod-identity
change_id: windows-compat-and-mod-identity-01mayvnwk4avwt7pzm9ksp40hf
github_issue: null
scope_paths: mods/t3-inbox/, keys.json, README.md, RECIPE.md, .github/workflows/
scope_specs: none
lane: shipped
status: shipped
stage: shipped
shipped_date: 2026-12-28
priority: 1
depends_on: none
prs: "1"
shipped_commit: 43ff1142
review_gates_required: none
receipt_sha256: none
summary: Moved mod to delivery-radar with Windows/WSL2/POSIX icon lookup, ctrl-shift-s/cmd-shift-s shortcuts, checking() lifecycle guards, bilingual docs, and SHA-pinned Ubuntu+Windows CI (PR 1)
next_action: none
worktree_head: 43ff114288879e1abc7f01928f6aa2bb16777472
updated: 2026-12-28
---

# Change Brief: Windows/WSL2 compatibility and mod identity for `herdr-openspec-delivery-radar`

## Goal

Establish `forgegod/herdr-openspec-delivery-radar` (Apache-2.0 fork of `JinJieBeWater/herdr-t3-inbox`) as a clean, cross-platform `herdr-app` mod targeting `herdr-core` (`hc`) on **Windows + WSL2, Linux, and macOS**, fixing the verified Windows compatibility caveats discovered during baseline verification on `herdr-app 0.1.21` while preserving Apache-2.0 attribution and easy upstream sync.

## Problem Context (Sanitized)

- Baseline verification of `JinJieBeWater/herdr-t3-inbox` against `herdr-app 0.1.21` on Windows + WSL2 confirmed 100% GPUI-kit / `herdr` runtime API compatibility (`171/171` active tests in `check-inbox.cjs` pass, zero host `.error` files), plus two concrete Windows caveats:
  1. `keys.json` ships macOS-only `"cmd-shift-s": "t3-inbox.settle"` without Windows/Linux `"ctrl-shift-s"` guidance or platform-aware documentation.
  2. `mods/t3-inbox/project.js` shells out to `exec("sh", ["-c", ...])` and `base64` to probe repository favicons. While this succeeds for WSL2 Linux spaces, native Windows spaces without `sh`/`base64` on `PATH` repeatedly spawn failing subprocesses before silently falling back to the monogram/folder icon.
- The forked repository also needs clean mod naming, README/RECIPE updates, and automated cross-platform CI running `node --test` so upstream `JinJieBeWater/herdr-t3-inbox` changes remain cleanly mergeable and `herdr-mod` packaging stays intact.

## Scope

1. **Cross-platform project favicon lookup (`project.js`):**
   - Replace `sh` / `base64` shell-outs with pure cross-platform `readTextFile` / `fs/promises` probing when local (falling back cleanly to T3's monogram/folder icon on remote machines where shell tools are unavailable, cached per machine so failing spawns never repeat).
   - Works identically on Windows (`C:\...`), WSL2, Linux, and macOS with zero OS-specific shell dependencies.
   - Add unit tests in `check-inbox.cjs` covering native Windows path normalization (`C:\...`), missing-shell fallback without repeated retries, and WSL2/macOS/Linux path lookup.
2. **Cross-platform keybinding & Windows/WSL2 install documentation (`keys.json`, `README.md`, `RECIPE.md`):**
   - Document platform-appropriate shortcuts (`ctrl-shift-s` on Windows/Linux, `cmd-shift-s` on macOS) and keep `tip.js` shortcut rendering accurate on Windows (`Ctrl+Shift+S`).
   - Document Windows + WSL2 installation into `~/.config/herdr-app/mods/` and `herdr-app check` verification.
   - Preserve Apache-2.0 license, upstream credit to `JinJieBeWater/herdr-t3-inbox`, and `RECIPE.md` / `preview.png` structure required by `herdr.dev/mods`.
3. **Mod identity, clean `herdr-app check`, & repository hygiene:**
   - Guard background `cx.timer.every(...)` / async tasks inside `init()` with `if (!checking())` so `herdr-app check` exits cleanly without stranded-task warnings.
   - Decide and apply a consistent mod folder/command prefix (either keeping clean namespace separation from stock `t3-inbox` as `mods/delivery-radar/` with `delivery-radar.settle` or documented opt-in migration) so users can run it alongside or in place of stock `t3-inbox` without clobbering upstream files.
   - Add a lightweight GitHub Actions CI workflow running `node --test` on Linux and Windows.

## Hard Invariants

- Keep all OpenSpec planning artifacts strictly in the external OpenSpec store (`herdr-openspec-delivery-radar-openspec`) — never commit `openspec/` into `forgegod/herdr-openspec-delivery-radar`.
- Preserve 100% compatibility with `herdr-app` GPUI-kit runtime rules (no Node-only APIs outside `herdr`, `gpui-kit`, `gpui-base`, `fs/promises`, `buffer`, `crypto`; no `setTimeout`/`setInterval`; guard side effects with `checking()`).
- Never commit machine-local absolute paths, usernames, or private vault bindings.
- Keep `node --test` passing with zero failures across Linux and Windows.

## Non-Goals

- Building a legacy standalone `herdr 0.9.x` (`herdr-plugin.toml`) plugin.
- Adding OpenSpec delivery-wiki registry or Wave-Train budget UI (covered in subsequent briefs).

## Done Looks Like

- The mod installs cleanly on Windows + WSL2, Linux, and macOS with zero failing `sh` subprocess spam on native Windows spaces, clear `ctrl-shift-s` / `cmd-shift-s` keybinding support, passing `node --test` CI on Linux + Windows, and passing `herdr-app check`.

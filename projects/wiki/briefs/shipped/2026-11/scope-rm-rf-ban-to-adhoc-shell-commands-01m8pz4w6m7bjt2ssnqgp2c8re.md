---
title: Observation — Phrase rm -rf ban as ad-hoc shell rm -r/rm -rf so Node fs.rmSync fixtures are not blocked
type: brief
project: wiki
slug: scope-rm-rf-ban-to-adhoc-shell-commands
change_id: scope-rm-rf-ban-to-adhoc-shell-commands-01m8pz4w6m7bjt2ssnqgp2c8re
github_issue: null
lane: shipped
status: shipped
updated: 2026-11-30
shipped_date: 2026-11-30
shipped_commit: 48a89aa
receipt_sha256: none
summary: "Promoted ad-hoc shell rm -r/rm -rf phrasing into pitfalls #16 and codex adapter #8"
---

# Observation: Phrase `rm -rf` Ban as Ad-Hoc Shell `rm -r` / `rm -rf` Only

## What Happened

During `#116` (`[[macos-native-skill-qualification-01m8fg1yy53ph8jweg2vj8zns5]]`), phrasing Pitfall `#16` in the `Driver`'s frozen `Goal Contract` as `"Never ... run recursive deletion"` caused the `Driver` to halt before running `npm test`, `npm run build`, and `npm run install:local` because the target repository's own Node.js scripts and unit tests legitimately call `fs.rmSync(..., { recursive: true })` on owned temporary/staging subdirectories, costing an extra re-freeze cycle (`+0.14 USD`, `~8m`).

## Suggested Rule

In `runbooks/pitfalls.md` (`#16`) and all `Driver` instruction templates, state explicitly: **"Never invoke ad-hoc shell `rm -r` or `rm -rf` commands; repository scripts (`npm test`, `npm run build --out`, `install:local`) cleaning their own internal `fs.rmSync` staging directories inside disposable roots remain permitted."**

---
title: Wave 25 Recap — ai-coding-agent-skills
type: wave-recap
project: ai-coding-agent-skills
wave: wave-25
date: 2026-12-27
shipped:
  - herdr-driver-space-placement-01mavn0ec710s97s0rqhrjygp6
---

# Wave 25 Recap (`ai-coding-agent-skills`)

- **Shipped:** `herdr-driver-space-placement-01mavn0ec710s97s0rqhrjygp6` (#1088, PR #1089 -> `ca4b804d`, archive PR #1090 -> `0199d1d0`). Added `herdr-core-launch.mjs`, shared space-resolution & verification across POSIX and Windows, bumped `release-train-supervisor` `1.31.6` and `delivery-operations` `1.49.11`, kept `skills/delivery-operations/AGENTS.md` untouched.
- **Reviews & SAST:** `charter-v1` (Opus 5.6: 4 findings folded), Code Review R1 (Opus 5.6 + Gemini 4 Neon High: 8 findings fixed in `fd329ca2`), Code Review R2 (Opus 5.6: **PASS, 0 findings**), `opengrep-1.32.0` **0 findings / 0 errors**.
- **CI:** All 11 PR #1089 checks and all 3 archive PR #1090 checks passed.
- **Local Meta & Closed-Loop Alignment:** Updated gitignored `_meta/local.md` across all 4 delivery wikis (`ai-coding-agent-skills-wiki`, `hermes-delivery-wiki`, `zsh-bash-delivery-wiki`, and `keyboard-delivery-wiki` via chat to `t2s`) and minted `closed-loop-feedback-intake-01mavqhpmvz13ytww8ftxt6vnt` (`track: loop-improvement`, `priority: 9`) in `briefs/next/` for wave-26.
- **7-Question Retrospective:**
  1. *Speed & Critical Path:* Total wave ~37m; Driver execution (5m draft + 7m impl + 4.5m R1 fix) and PR #1089 CI (~5.5m) dominated.
  2. *Roundtrips & Preventable Rework:* Initial Driver prompt didn't explicitly authorize `charter-v1` review, causing a clean 1-turn pause; pre-running or embedding `charter-v1` grant up front avoids the extra roundtrip.
  3. *Token/Context/Rotation Efficiency:* Clean single-Supervisor session, dual-model R1 caught 8 real issues in one bounded fix turn; rotating fresh for wave-26.
  4. *Unexpected Footguns:* Unquoted `#1089` inside YAML `next_action` broke `brief-ship` frontmatter parser; `hc ls` showed `t2s` outer shell cwd as home while `foreground.cwd` was `keyboard-delivery-wiki` (`hc get` revealed the live agent).
  5. *Headroom & Cap Pressure:* `release-train-supervision` spec is above the 38,250 B warning marker (still < 45,000 B hard cap); `pitfalls.md` at 7/15 active rules.
  6. *Unnecessary Human Interruptions:* Zero unnecessary Decision Cards.
  7. *Plan Overhaul:* Next wave (`wave-26`) executes `closed-loop-feedback-intake-01mavqhpmvz13ytww8ftxt6vnt` (priority 9).

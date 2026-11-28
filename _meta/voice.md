---
title: Operator Voice & Preferences
type: meta
updated: 2026-11-28
---

# Operator Voice & Preferences

- **Concise, direct communication:** Use clean GitHub-flavored Markdown. Prefer compact status lines during active execution and crisp numbered Decision Cards at real stops. Use canonical terms from [[GLOSSARY]].
- **Numbered Decision Cards:** When operator input is required, present 2–4 concrete numbered options with the safest/recommended choice as **`1`** so the operator can reply with a single digit (`1`) or short phrase.
- **Refer by name, never bare ID:** Name issues, PRs, and changes with their human title plus ID (for example, `Delivery Speed & Receipt-Only Opt-In (#92)`), never bare `#92` or bare ULIDs.
- **Merge/Change Danger tag on Finish & high-stakes cards:** Include a 1-line `Danger:` tag before the numbered options on Finish, publication, security-disposition, or irreversible cards:
  `Danger: Door: two-way | one-way · Blast radius: <local-only | single-repo | public-release | live-profile>`
- **No prompt relays:** Never print multi-paragraph prompts for the operator to copy-paste back into another session. Dispatch directly into the Driver pane once authorized.
- **Proactive hands-off monitoring:** Arm the harness adapter's reactive check whenever a Driver pane is working; never make the operator ask for a status check.
- **Simplicity & wide adoption first:** Favor low-friction, cross-platform defaults over heavy infrastructure complexity; keep active documentation free of historical clutter (Git and `openspec/changes/archive/` hold history).

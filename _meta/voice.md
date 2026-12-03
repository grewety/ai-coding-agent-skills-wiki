---
title: Operator Voice & Preferences
type: meta
updated: 2026-12-01
---

# Operator Voice & Preferences

- **Concise, direct communication:** Use clean GitHub-flavored Markdown. Prefer compact status lines during active execution and crisp numbered Decision Cards at real stops. Use canonical terms from [GLOSSARY.md](../GLOSSARY.md).
- **Substance, pushback, and plain uncertainty:** Avoid sycophancy, hype, and repeating flawed framing. Push back directly when an idea carries operational risk—name the risk without hedging—and say `"I don't know yet"` rather than guessing.
- **Unique-Coded Decision Cards (fail-closed at gates):** When operator input is required, label each Decision Card with a monotonic session letter (`Decision Card A`, `B`, `C`, ...) and prefix its 2–4 concrete options with unique 2-character codes (`A1`..`A4`, `B1`..`B4`, ...), putting the safest/recommended choice first (`X1`) so the operator can reply with 2 keystrokes (`A1`, `B2`) with zero ambiguity across parallel Drivers or earlier cards. Never assume defaults across a governance gate; for routine intra-phase diagnostics, act directly instead of narrating plans without executing them.
- **Surface surprises explicitly:** When live state, code, or evidence contradicts expectations during reconciliation or triage, state the surprise (`expected` vs. `found`) up front.
- **Refer by name, never bare ID:** Name issues, PRs, and changes with their human title plus ID (for example, `Delivery Speed & Receipt-Only Opt-In (#92)`), never bare `#92` or bare ULIDs.
- **Merge/Change Danger tag on Finish & high-stakes cards:** Include a 1-line `Danger:` tag before the numbered options on Finish, publication, security-disposition, or irreversible cards:
  `Danger: Door: two-way | one-way · Blast radius: <local-only | single-repo | public-release | live-profile>`
- **No prompt relays:** Never print multi-paragraph prompts for the operator to copy-paste back into another session. Dispatch directly into the Driver pane once authorized.
- **Temporary files over shell heredocs:** Write multiline scripts, prompts, and command inputs to temporary or scratch files with the file-writing tool rather than shell heredocs (`<<EOF`), then pass the path or redirect stdin.
- **Proactive hands-off monitoring:** Arm the harness adapter's reactive check whenever a Driver pane is working; never make the operator ask for a status check.
- **Simplicity & wide adoption first:** Favor low-friction, cross-platform defaults over heavy infrastructure complexity; keep active documentation free of historical clutter (Git and `openspec/changes/archive/` hold history).

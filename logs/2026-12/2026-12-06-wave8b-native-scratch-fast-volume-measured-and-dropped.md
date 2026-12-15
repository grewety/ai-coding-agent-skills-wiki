---
title: Wave 8B Measured Drop — Faster Scratch Volume for Native Fixture Runs
type: log-entry
date: 2026-12-06
project: ai-coding-agent-skills
summary: 'Hosted windows-latest (run 47699083107, job 146238808419) rejected RUNNER_TEMP (D:\a\_temp) at drive root depth 0 with untrusted owner, and macos-latest shares a single APFS physical store; closed PR #252 and Issue #249 honestly without merging.'
---

# Wave 8B Measured Drop — Faster Scratch Volume for Native Fixture Runs

- **Dropped brief ID:** `native-scratch-fast-volume-01m95cdbahqp9ea1s0vxqzy3q2` (Issue #249 closed `not planned`, PR #252 closed without merging, worktree & branch deleted).
- **Hosted `windows-latest` (`windows-2025-vs2026`, `run 47699083107`, `job 146238808419`, candidate `8e94db2`):**
  - Diagnostic log: `Native fixture scratch rejected RUNNER_TEMP: drive root at depth 0: untrusted owner`
  - Fallback log: `Native fixture scratch: private temporary fallback`
  - Wall time on Wave 8A (`5cfed04`) baseline under fallback: `14m34s` job (`814.4 s` `npm test`, matching `c09d218` fallback `14m21s` / `814.5 s` — already **−44%** vs pre-Wave 6 `25m52s`).
- **Hosted `macos-latest` (`macos-26-arm64`, `run 47693684371` & `run 47699083107`):**
  - `RUNNER_TEMP` and `/private/var/folders` share the single APFS physical store (`Native fixture scratch: private temporary fallback`); wall time `6m4s` – `10m59s` (`353.3 s` `npm test` on `686c6bb`).
- **Conclusion:** Azure's ephemeral `D:` volume on `windows-2025-vs2026` carries an untrusted owner SID at the drive root, so `D:\a\_temp` cannot qualify without relaxing owner-private ancestor security invariants. Neither hosted OS exposes a qualifying alternate scratch volume; per Task 2.1 and operator authorization (`J1`), PR #252 and Issue #249 were closed cleanly rather than merging dead fallback-only code.

---
title: Wave 6B Measured Drop — Windows Defender Process Exclusions on Hosted windows-latest
type: log-entry
date: 2026-12-06
project: ai-coding-agent-skills
summary: 'Hosted windows-latest Run 1 (run 47658025807) proved RealTimeProtectionEnabled=False and pre-existing C:\ and D:\ exclusions; closed PR #239 and Issue #238 without merging per early-stop rule.'
---

# Wave 6B Measured Drop — Windows Defender Process Exclusions on Hosted `windows-latest`

- **Superseded/Dropped brief ID:** `windows-defender-process-exclusions-01m95cdb2me0nt916edxptjkr5` (Issue #238 closed `not planned`, PR #239 closed without merging, worktree & branch deleted).
- **Measured Run 1 (`run 47658025807`, `job 146108897384`, candidate `2c179bd`):**
  - `DEFENDER_IMAGE`: `{"AMRunningMode":"Normal","RealTimeProtectionEnabled":false,"ExclusionPath":["C:\\","D:\\"],"ExclusionProcess":[]}`
  - `DEFENDER_STATUS`: `RealTimeProtectionEnabled=False, AMRunningMode=Normal`
  - `DEFENDER_EXPERIMENT_SKIPPED`: `Defender real-time protection is inactive`
  - `windows-latest` wall time: `1250.0 s` job (`20m50s`) / `1209.7 s` `npm test` harness (`1000` tests, `900` pass, `0` fail) — well above the `<= 964.8 s` / `<= 940.2 s` keep threshold.
  - Five slowest tests: `Task-Guided PR-fix receipt and forged-gate controls` (`290.7 s`), `sealed Goal-First PR-fix lineage` (`232.0 s`), `Task-Guided PR-fix readiness` (`193.0 s`), `Task-Guided results admit a sealed isolated review` (`179.5 s`), `clean rebase retains original independent review` (`157.9 s`).
- **Conclusion:** Hosted GitHub Actions `windows-latest` runners already disable real-time Defender protection and exclude `C:\` and `D:\` at the image level. Defender scanning is not a contributor to Windows CI wall time; no workflow mutation is warranted. Unblocked [[ci-docs-and-archive-fast-path-01m95pv34eg36ch8dkx71zttwt]] (`depends_on: none`).

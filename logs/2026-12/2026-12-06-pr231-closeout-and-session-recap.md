---
title: "PR #231/#236 Closeout and Session Recap"
type: log-entry
date: 2026-12-06
project: ai-coding-agent-skills
summary: "Landed PR #231 and closure PR #236 (closes #227), cleaned primary checkouts, audited pitfalls (7/15 pure external), and captured 3 speed/reliability improvement briefs ahead of Wave 6 CI test acceleration."
---

# PR #231/#236 Closeout and Session Recap

## Delivered

- **PR #231 (`fix(ci): make native fixture scheduling explicit and overridable`):**
  - Final verified head `68aa9327443e24786e896ea8b0429957faa8bfa4` green across all 3 OSes (`run 47646672682`: Ubuntu `104.0 s` / `87.6 s`, macOS `1349.0 s` / `1332.8 s`, Windows `1106.0 s` / `1076.9 s`, `verify` `3 s`) and Aikido (`scan 286741951`, `0` review threads).
  - Independent live read-only `claude-opus-5-5` exact-candidate review (`6f1378de-dcc5-426b-b941-f3f5ad6c04d2`): literal `Verdict: No findings`, `Findings: []`, `Coverage limitations: []`.
  - Squash-merged as `4d9d4cb6c03f8f0e54657803b500d35af36499c6` (`2026-12-06T12:27:57Z`); dedicated WSL worktree retired cleanly.
- **Closure / Archive PR #236 (`chore(openspec): archive native-test-runner-concurrency-01m94yp3g6kc3q2mdc2ytbz775 (closes #227)`):**
  - Promoted `openspec/specs/native-test-scheduling/spec.md`, checked off Task `2.1`, archived to `openspec/changes/archive/2026-12-06-native-test-runner-concurrency-01m94yp3g6kc3q2mdc2ytbz775/`.
  - Passed `run 47649552011` (`verify` green across Ubuntu `2m39s`, macOS `11m47s`, Windows `22m50s`) and Aikido (`scan 286768091`, `0` threads).
  - Squash-merged as `fad6d97cacfe280ff81c286cd58e8e46b4a8d196` (`2026-12-06T12:54:46Z`); Issue #227 closed (`2026-12-06T12:54:47Z`); brief shipped to [[native-test-runner-concurrency-01m9533wfzbg818cq6wemhw5v7]].
- **Primary checkout hygiene:** Fast-forwarded product `main` to `fad6d97`, isolated the 4 `ci-runner-pilot` files in linked worktree `wip/ci-runner-pilot`, pruned 12 merged local branches, and synced the wiki primary checkout.

## Speed & Reliability Improvements Captured as Engineering Briefs

- [[ci-docs-and-archive-fast-path-01m95pv34eg36ch8dkx71zttwt]] — fail-closed GitHub Actions fast path for OpenSpec archive and docs-only PRs (~25 min -> ~1 min while keeping full 3-OS matrix on all code/workflow changes and every `main` push).
- [[readonly-review-cli-and-archive-automation-01m95pv375eh3s2hk2pnp7bf2e]] — deterministic read-only Direct-CLI exact-candidate review runner (stdin piping, WSL `--git-dir`, single-command allowlists) and automated `openspec archive` frontmatter / `--skip-specs` handling.
- [[brief-ship-restage-and-wip-worktree-reconcile-01m95pv39szm2gpzs4m1xgs10t]] — restage updated briefs after `git mv` in `brief-ship`/`brief-move` and distinguish non-brief `wip/*` worktrees in `reconcile`.

## Pitfalls Audit

- `runbooks/pitfalls.md`: **7/15 active rules**, all pure `[external]`, zero open `[fix:]` rules; no new prose rules added (`friction -> brief -> code` followed).

## Next Wave Direction (Operator-Locked)

- Wave 6 focuses exclusively on accelerating tests in GitHub Actions (`native-fixture-subprocess-reduction-01m95cdb6t8ttsp441r0rb5cpm` + `windows-defender-process-exclusions-01m95cdb2me0nt916edxptjkr5`, followed by `native-scratch-fast-volume` and `ci-docs-and-archive-fast-path`).
- Any non-acceleration brief may be prepared locally without pushing, and MUST hold push/PR publication until GitHub Actions test acceleration lands.

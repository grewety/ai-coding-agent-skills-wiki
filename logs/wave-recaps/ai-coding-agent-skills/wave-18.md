# Wave wave-18

## Retrospective

### 1. What determined the critical path?

Wave 18 executed two parallel next briefs: wave-headroom-near-miss-01maqtbb00nbjvgsmtsjbtqa97 (#1060, PRs #1062/#1064) and git-maintenance-flake-and-cli-dist-sync-01mas32sc5bqtd1nebb90476z0 (#1061, PRs #1063/#1065). Both cleared charter-v1, paired Opus 5.6 + Neon reviews, 0-result OpenGrep scans, 255/255 live Pages parity, archive reviews, and brief-ship. #1061 rebased cleanly onto #1060 + #1064 before final gate and merge.

### 2. Which round trips were preventable?

Two preventable roundtrips occurred: (1) #1061 initial test fixtures tripped custom git config allowlists on simpleConfig() helpers and required a follow-up exclusion commit; (2) host XDG state/cache directories created with 0775 permissions under WSL2 umask failed protected-finish.test.mjs until corrected to 0700 on the host before re-running the 43-suite Goal Contract gate (1440 passed, 0 failed, 18 skipped).

### 3. How efficiently did we use tokens?

Ran both Drivers in isolated parallel worktrees with paired Opus 5.6 + AgY Neon R1 and incremental Opus R2 only on exact fix commits, retired panes and worktrees immediately after each merge/archive, and tracked external peer intake cleanly into later/ without disrupting active lanes.

### 4. What unexpected problems did we encounter?

Four concrete issues observed: (1) host XDG state/cache 0775 permissions blocked protected-finish.test.mjs until chmod 700; (2) external Hermes Hub installation of upstream OpenSpec skills mid-wave caused openspec update --dry-run --json to emit pending globalSkills changes, blocking post-wave doctor readiness checks; (3) closeout.md, cli-efficiency.md, and tests/documentation.test.mjs still prescribe the legacy --no-link-node-modules workaround even though #1061 enabled --link-node-modules for archive worktrees; (4) check-candidate.mjs openspec_metadata check hit its 20000 ms timeout under concurrent WSL2 load.

### 5. Which limits are approaching?

#1060 eliminated the delivery-wiki (44,977 -> 32,866 B) and release-train-supervision (44,950 -> 33,579 B) spec byte-cap headroom alerts, cutting standing check-candidate warnings from 7 to 4 (openspec-delivery 47/60 files, wiki-delivery-sync 48/60 files, contained-independent-review 41,851 B, openspec-integration 38,778 B). delivery-operations/AGENTS.md chain stands at 24,568 / 24,576 B warn threshold. runbooks/pitfalls.md stays at 7/15 [external] rules.

### 6. Which interruptions were unnecessary?

Zero human interruptions during Wave 18 execution through #1060/#1061 shipping, live Pages parity, archive, local skill update, and wiki 1.39.4 upgrade. Only external host globalSkills drift at Wave 18/19 boundary triggers a required readiness stop.

### 7. How should the plan change?

Queued wave-drift-a2a3c1cb42d68dfac9c8-01maqtbb00x0tkmx42vwa5ptss (unblocked by #1060), evaluated peer-reported agy-inline-review-and-archive-link-rewrite-01mat1ab7v5ksj2mmmr4dzbm7f for promotion alongside wave-cli-error friction cleanup (stale --no-link-node-modules doc/test removal and doctor XDG 0700 / check-candidate timeout hardening), and documented external Hermes Hub openspec skill conflict for operator resolution before Wave 19.

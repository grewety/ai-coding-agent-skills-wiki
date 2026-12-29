# Wave wave-53

## Retrospective

### 1. What determined the critical path?

Cross-project Wave 53 executed 4 parallel Drivers on native Linux ext4 with zero DrvFs stalls: Radar PR #8 (cockpit-rail-palette-and-fork-docs) passed Ubuntu+Windows CI in <= 29s; PR #1225 (#1221) Verify docs passed in 37s; PR #1224 (#1222) peak Windows shard 7/12 took 9m01s (541s); PR #1226 (#1223) peak Windows shard 9/12 took 9m06s (546s, Ubuntu passed early, macOS/Windows shards ran 3m45s-9m06s); batched Wave-53 OpenSpec archive PR #1227 Verify docs passed in 45s and main Verify skills (60ddd1e2) passed. Next critical-path focus: shipping fleet-status diagnostics clarity + Wave-Train parallel runner redesign.

### 2. Which round trips were preventable?

Three bounded loops: (1) PR #1226 (#1223) failed 1/2306 tests on Ubuntu (tests/check-candidate.test.mjs:2535) because unnecessary prose additions to AGENTS.md and skills/delivery-operations/AGENTS.md pushed cumulative instruction byte_caps past 24,576 B (fixed in 2f23cdc0 by reverting those 2 unnecessary prose lines); (2) #1223 Stage-2 Opus+Neon R1 flagged 3 Low defects (missing --global-config-root on step 4 preflight, systemd word-0 $ escaping, interrupted createStarters rollback test), fixed before push; (3) Radar PR #8 R1 Opus+Neon caught missing unconditional .on_hover(glow(view, id)) on rail cells + hover popup test gap, fixed before push.

### 3. How efficiently did we use tokens?

Running native Linux ext4 checkouts eliminated pwsh.exe/DrvFs roundtrips; parallel Opus 5.6 + Neon second-opinion reviews converged in 1-2 rounds; batching #1221/#1222/#1223 into single archive PR #1227 saved 2 CI runs. Noting bare npm resolved to Windows nvm4w npm in WSL2 and stalled on install:local; calling node directly avoided hangs.

### 4. What unexpected problems did we encounter?

1) Bare `npm` in this WSL2 shell resolved to Windows nvm4w npm and stalled on install:local, whereas calling `node scripts/...` directly ran cleanly; 2) skills/delivery-operations/AGENTS.md sits at 24,574/24,576 B (2 B under cumulative byte_caps warn threshold) so any addition to root AGENTS.md breaks tests/check-candidate.test.mjs:2535; 3) Proposal Goal Contract scope rejects `/**` globs in wiki-overlap.mjs.

### 5. Which limits are approaching?

All 4 updated specs stay well below 38,250 B (contained-independent-review 33,632 B, delivery-preflight-automation 13,614 B, openspec-integration 33,219 B, release-train-pipeline 32,097 B) and README.md is 14,762 B (< 15,200 B). Package file-count warnings remain at wiki-delivery-sync 55/60, openspec-delivery 49/60, release-train-supervisor 46/50; skills/delivery-operations/AGENTS.md cumulative chain is 24,574/24,576 B (only 2 B margin).

### 6. Which interruptions were unnecessary?

Zero human interruptions across all 4 changes, archive PR #1227, and local skill installation.

### 7. How should the plan change?

Added projects/wiki/briefs/{now,next,later,parked,contributed}/.gitkeep; minted Wave-54 fleet-status diagnostics briefs (fleet-status-optional-state-diagnostics-01mb1e9286822z3zjw5k4wxaej + radar-optional-bus-and-diagnostics-clarity-01mb1e92djmm1g3bcja8dqkq2q) in next/ alongside parallel-reconcile-wave-train-runner-redesign; will cut over ai-coding-agent-skills-delivery-wiki from symlink to canonical directory after Wave-53 push/CI green; runbooks/pitfalls.md remains at 7 [external] rules.

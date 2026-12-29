# Wave wave-49

## Retrospective

### 1. What determined the critical path?

Wave-49 ran rebalance-win-shard-1-pipeline-policy-01mb08tmb0bqpsgga209235vks (#1196) sequentially: Phase 1 + 3 charter-v1 rounds (~11m), Phase 2 implementation (~10m), Opus R1 + Neon R1 + bounded R1 test-hardening fix (~9m), PR #1197 CI (~8.5m), and Archive PR #1198 (~1.5m). On PR #1197 run 52476807688, Blacksmith windows-2025 critical-path peak dropped from 786s (baseline run 52464123191) to 519s (-267s / -34%), with shard 1/12 dropping from 786s to 416s (-370s / -47%). Five slowest Windows suites in run 52476807688: delivery-operations-supervisor-runner-boundary.test.mjs (491,602 ms, shard 7/12 519s), runner-recovery (480,470 ms, 5/12 509s), supervisor (446,584 ms, 4/12 477s), lifecycle (437,861 ms, 9/12 493s), and runner-preclaim (395,900 ms, 6/12 422s); macOS shards finished in 250s (1/2) and 334s (2/2).

### 2. Which round trips were preventable?

Phase 1 required 3 charter-v1 rounds because (1) the initial plan omitted the Design Decision 4 must-not-change/must-recompute invariant table and used the outdated pages-parity shard-1 pairing from issue #1196, and (2) the initial 480s policy estimate came from streamed log timestamps rather than job 162299932798 TAP duration_ms (513,324 ms across 15 cases). Extracting exact TEST_SHARD_TIMINGS_MS and TAP duration_ms up front would have saved 2 charter-v1 rounds. Stage-2 Opus R1 + Neon R1 both approved on the first snapshot and concurred on 2 Low test-validation hardening fixes in tests/test-shard.test.mjs, resolved in one bounded fix turn.

### 3. How efficiently did we use tokens?

Wave-49 Supervisor t8m retired Wave-48 pane t8k on boot while keeping t6n untouched, extracted shard 2/3/10 TEST_SHARD_TIMINGS_MS directly for the Phase 2 Driver, kept all edits within scope_paths, ran Opus 5.6 + Neon Medium against the frozen 724b97fb..52b1a47d diff, and avoided unnecessary R2 code review because the R1 fix touched only tests/test-shard.test.mjs. Current session remains well below 65% context with zero compaction and will rotate cleanly to Wave-50 after CI.

### 4. What unexpected problems did we encounter?

(1) node scripts/wiki.mjs reconcile --online failed on WSL2 Ubuntu gh 2.45.0 because scripts/wiki-overlap.mjs:154 passes --slurp to gh api --paginate (unknown flag in gh 2.45.0); (2) invoking hc.exe from WSL2 hangs on Unix socket HC_TERMINAL_SOCKET (must use Linux ~/.local/bin/hc); (3) WSL2 wiki mutations require Windows node.exe with WSLENV=VAULT_STATE and VAULT_STATE set; (4) reproduced Wave-47 wave-cli-error-01mazhhg00xkm2e523mtbmbh8q live: ~/.local/bin/codex symlinks into ~/.codex/packages/standalone/..., tripping review-direct-worktree.mjs:144.

### 5. Which limits are approaching?

check-candidate.mjs passed with 0 failures (ok: true, failures: []). Active headroomAlerts: openspec-delivery 49/60 files, release-train-supervisor 46/50 files, wiki-delivery-sync 55/60 files, contained-independent-review/spec.md 41,851/38,250 B, openspec-integration/spec.md 38,778/38,250 B. runbooks/pitfalls.md stays minimal at 7/15 active [external] rules.

### 6. Which interruptions were unnecessary?

Zero Decision Cards were emitted in Wave-49; Phase 1 freeze, approve-and-run, Stage-2 Opus + Neon reviews, bounded Low-finding fix, PR #1197 CI + timings capture, merge, Archive PR #1198, and brief-ship executed autonomously under Zero-Touch Wave-Train authority.

### 7. How should the plan change?

Shipped rebalance-win-shard-1-pipeline-policy-01mb08tmb0bqpsgga209235vks (#1196, PRs #1197/#1198). Promote verified unfixed brief wave-cli-error-01mazhhg00xkm2e523mtbmbh8q (review-direct-worktree.mjs:144 overlap with ~/.codex/packages symlink) from later/ to next/ with reproduced root cause, file friction brief for gh 2.45.0 --slurp compatibility in wiki-overlap.mjs, verify wiki main CI, and rotate cleanly to Wave-50.

# Wave wave-46

## Retrospective

### 1. What determined the critical path?

Wave-46 ran 2 disjoint cross-project changes concurrently: (1) herdr-openspec-delivery-radar/wave-train-budget-and-wave-controls-01mayvnwk48yncrty4p4700spt (P4, external store e08f449/016aca2, PR #4 merged fd39f3417c571006b977442cf403bf5e66f51367, main CI 52434106023 success in 21s); (2) ai-coding-agent-skills/watchdog-event-cursor-and-zero-secret-discovery-01maye6m0ns8nzpyqzzxvh9sc7 (#1185, PR #1186 merged f3ab7613a4deb6ac2e341eb07c704818292aef20 + Archive PR #1187 merged 0f1f05c9495e932df52759a469457184cba116b4). Critical path was #1185 PR #1186 CI: initial run 52437910402 failed Windows shard 6/12 at 22m29s in live-drain (60s fixed drain deadline vs 900 NTFS fsyncs on 301 events); fixed in dbb26694/3dd00126 -> run 52442292922 passed all 17 checks with Windows 6/12 at 904s (15m04s), 9/12 at 563s (9m23s), 7/12 at 518s (8m38s), 1/12 at 451s (7m31s) vs 199s-393s elsewhere.

### 2. Which round trips were preventable?

Three preventable roundtrips occurred: (1) agy --settings rejected top-level 'deny' until permissions.deny from scripts/readonly-review-env.mjs was used; (2) bare 'npm run build' in WSL2 resolved to Windows npm on DrvFs and stalled on interop until cancelled and replaced with 'node scripts/build-distribution.mjs'; (3) PR #1186 run 52437910402 timed out in Windows shard 6/12 due to 3x per-event NTFS fsyncs hitting a 60s fixed drain cap and placing all 20 new subtests in one serial preclaim block.

### 3. How efficiently did we use tokens?

Wave-46 Supervisor t88 retired Wave-45 pane t7s on boot while preserving t6n and t6k, executed both changes through Claude Opus 5.6 + Gemini 4 Neon Medium Stage-2 reviews, fixed all Low findings before merge, and ran local skills update (9 packages each across claude-code, codex, agy).

### 4. What unexpected problems did we encounter?

(1) 301 progress events x 3 atomic NTFS fsyncs exceeded 60s on Windows CI until drain() switched to a progress-resetting 60s window under a 300s cap; (2) WSL2 PATH lacked Linux npm so bare npm invoked Windows npm.cmd on DrvFs; (3) wiki-vault-lock.mjs blocks WSL2 brief-move/brief-ship on DrvFs-mounted Windows vaults, requiring manual git mv + edit_file + wiki-check --strict.

### 5. Which limits are approaching?

check-candidate.mjs on 0f1f05c9 passed with 0 failures (failures: []). release-train-supervisor stays at 45/50 files (SKILL.md 18,488 B, 240 lines), openspec/specs/release-train-supervision/spec.md stays at 38,245/38,250 B (skip_specs: true), and the 4 pre-existing headroomAlerts remain unchanged. runbooks/pitfalls.md stays at 7/15 active rules.

### 6. Which interruptions were unnecessary?

Zero Decision Cards were emitted in Wave-46; all frozen plans, Stage-2 reviews, Low-finding fixes, PR merges, archives, and skill updates ran autonomously under Zero-Touch Wave-Train authority.

### 7. How should the plan change?

Promote rebalance-windows-runner-test-shards-01mazrtpbr3sdn2zwye87d58z8 (P8, now unblocked after #1185) and wave-cli-error-01mawz4s00qwtxr4t2smdcnz37 (P6) to briefs/next/ updated with Wave-46 Windows shard 6/12 (904s) and 9/12 (563s) timings alongside 7/12 (518s), keeping global-pipeline-policy-and-templates-01maymkvjewth6ak0v2q88q00b ready in later/ before rotating to Wave-47.

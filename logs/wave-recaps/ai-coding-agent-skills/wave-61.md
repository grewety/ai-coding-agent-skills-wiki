# Wave wave-61

## Retrospective

### 1. What determined the critical path?

Wave 61 shipped #1277 (PR #1278 2091d4fc) and #1276 (PR #1279 17d51b2d, batch-archived via PR #1282 484b188e). On PR #1279 run 52969270117, Windows 1/12 hit 302s because wave-train-runner-tick-settlement.test.mjs ran 4 sequential runTick() calls (279.8s). Splitting settlement into 2 concurrent isolated() halves cut 1/12 to 203s, and rebalancing windowsHeavySeeds from all 95 measured spans in run 52972684484 brought run 52976339231 Windows shards down to 170s-262s (Ubuntu 172s, macOS 219s/274s, verify 300s blocking check passed).

### 2. Which round trips were preventable?

(1) PR #1279 run 52969270117 hit 12/12 Windows PID-reuse flake at tests/delivery-operations-wave-train.mjs:1903 (fixed deterministically via deadPid() across tick helpers and #1280); (2) #1279 needed one extra rebalance commit (054a8d46) to bring 8/12 (291s) and 10/12 (282s) safely under <=270s.

### 3. How efficiently did we use tokens?

Reused $0 agy Stage 2 delta review after #1276 split and shard rebalance (APPROVE, 0 findings).

### 4. What unexpected problems did we encounter?

On 1-vCPU runners, 4 sequential runTick() cases in a single non-split suite serialize to ~280s, and spawnSync(node).pid on Windows can be rapidly reused unless guarded by ESRCH deadPid().

### 5. Which limits are approaching?

Post-#1282 main check:candidate passed (ok: true) with native-test-scheduling/spec.md at 38,199 B (< 38,250 B) and ci-supply-chain/spec.md at 26,189 B.

### 6. Which interruptions were unnecessary?

Zero unnecessary Decision Cards.

### 7. How should the plan change?

Resolved the Wave 60 CI critical-path bottleneck (cut PR CI from ~11m to ~4.5m and enabled blocking 300s Blacksmith enforcement) and fixed the Git maintenance.lock race cleanly.

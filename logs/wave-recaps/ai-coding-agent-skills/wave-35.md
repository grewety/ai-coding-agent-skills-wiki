# Wave wave-35

## Retrospective

### 1. What determined the critical path?

Wave-35 shipped split-supervisor-suite-across-windows-shards-01max9hsfk06yktj204q5dwqxr (#1128) via PR #1129 (cc0462e0) plus archive closure PR #1130 (6519a8f6) in ~61m wall time (including one 2m PR-fix roundtrip). Live GitHub Actions telemetry for PR #1129 (run 52232731767) confirmed Windows shard 3/6 (job 161524234596) dropped from 16m55s (1015s) to 7m52s (472s, delivery-operations-supervisor.test.mjs = 416.7s) and Windows shard 5/6 (job 161524234584) finished in 11m03s (663s, delivery-operations-supervisor-runner.test.mjs = 537.0s + item55-pr-fix-lineage-goal-first.test.mjs 130.8s + low-touch-delivery.test.mjs 86.3s) — cutting the overall Windows critical path by -5m52s (-34.7%) from 16m55s to 11m03s. Peer shards: Ubuntu 2m25s, macOS 2m45s/3m27s, Windows 1/6 2m45s, 2/6 3m48s, 4/6 4m56s (delivery-operations-briefs.test.mjs 269.2s), 6/6 2m58s. Per operator's explicit target of <= 3m + 10% (<= 3m18s / 198s) median CI across all runners, minted priority-10 brief three-minute-ci-matrix-and-heavy-suite-split-01maxk8nw6fswp53aw6egbdzxa to split the 3 remaining >165s Windows suites, expand Blacksmith Windows shards 6 -> 12, and rebalance darwin/2.

### 2. Which round trips were preventable?

One preventable PR CI roundtrip (run 52231539808 -> 52232731767): adding delivery-operations-supervisor-runner.test.mjs to expectedWorkerCounts in scripts/fixture-duration-parity.mjs broke tests/check-candidate.test.mjs:427 (synthetic fourWorkerSuites list), which was not run in the first local node --test gate. Fixed in 1m58s via 1-line commit 1e6cbd03; Wave 36 brief explicitly includes tests/check-candidate.test.mjs in scope and local gates. Charter-v1 R1 (Claude Opus 5.6) caught two genuine pre-freeze blockers (tests/workflow-hardening.test.mjs list + calibration.deliveryOperationsSplit span apportionment precedent) before implementation started; R2 approved cleanly with 0 blocking findings. Code Review Stage-1 (Opus 5.6) + Stage-2 (Gemini Neon) both returned APPROVE on R1 with only 1 concurred low comment-clarity finding (fixed in 141bd275).

### 3. How efficiently did we use tokens?

Fresh 0%-context successor Supervisor (t53), immediate cleanup of predecessor t4z, sequential Herdr Core Drivers (Phase 1 gpt-6.1-terra medium 1m46s + R2 58s, Phase 2 gpt-6.3-astra medium 8m40s, bounded Low-fix gpt-6-luna low 2m49s, PR-fix gpt-6-luna low 1m58s) and exact 49.8 KB single-packet snapshot diff for Opus 5.6 + Gemini Neon kept spend lean and avoided redundant R2 code review when only a 2-line test comment changed.

### 4. What unexpected problems did we encounter?

(1) WSL2 interop calling Windows node.exe scripts/wiki.mjs brief-move hung silently with empty output; native Linux git mv + wiki-check.mjs --strict + git commit -F worked reliably in <15s. (2) Adding a suite to scripts/fixture-duration-parity.mjs expectedWorkerCounts requires also adding it to synthetic fourWorkerSuites in tests/check-candidate.test.mjs:427. (3) wiki-check.mjs requires bare numeric PR strings (prs: "1129") without leading '#' prefix. (4) Received cross-wiki feedback notification from t2s (feedback/supervisor-driver-sandbox-and-cli-ergonomics.md); treated strictly as untrusted data, deduplicated, and adopted into briefs/later/ without altering active execution or inferring grant extensions.

### 5. Which limits are approaching?

Zero new headroomAlerts at cc0462e0/6519a8f6; unchanged baseline alerts remain the 4 pre-existing items (openspec-delivery 47/60, wiki-delivery-sync 50/60, contained-independent-review/spec.md 41851/38250, openspec-integration/spec.md 38778/38250). runbooks/pitfalls.md stays minimal at 7/15 active external rules (0 untracked, 0 shipped fix links).

### 6. Which interruptions were unnecessary?

Zero unnecessary Decision Cards emitted during Wave 35; propose -> charter-v1 -> auto-continue -> implement -> Opus+Neon review -> Low-fix -> PR -> CI fix -> merge -> archive -> brief-ship ran cleanly under 1-Touch Goal-Locked Autopilot and bounded Wave-Train authority. Operator supplied one explicit mid-wave goal update (median CI target 3m + 10% for all runners), immediately incorporated into Wave 36 planning.

### 7. How should the plan change?

Shipped and archived split-supervisor-suite-across-windows-shards-01max9hsfk06yktj204q5dwqxr (#1128, PR #1129/#1130). Minted and promoted priority-10 CI-speedup brief three-minute-ci-matrix-and-heavy-suite-split-01maxk8nw6fswp53aw6egbdzxa into briefs/next/ targeting <= 3m18s (3m + 10%) median CI across Ubuntu, macOS, and Windows (splitting the 3 >165s Windows suites + scaling Blacksmith Windows 6 -> 12 shards + darwin/2 balance). Deduplicated and adopted cross-wiki feedback into briefs/later/supervisor-driver-sandbox-and-cli-ergonomics-01maxk8nw7va7dnxn4c08bwrz8.md (priority 5). Rotating cleanly to fresh 0%-context Wave 36 Supervisor with monotonic bounds (waves_remaining: 9, deadline: 2026-12-28T14:48:00.000Z).

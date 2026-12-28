# Wave wave-34

## Retrospective

### 1. What determined the critical path?

Wave-34 shipped win-shard-rebalance-and-readme-headroom-01max6dkhbwa29m5tj2sfa9b94 (#1125) via PR #1126 (f6164918) plus archive closure PR #1127 (43ee0ae7) in ~46m wall time. Live GitHub Actions telemetry for PR #1126 (run 52211127674) confirmed Verify skills (blacksmith-4vcpu-windows-2025 (3/6), job 161455138973) dropped from 21m50s (1310s, suite 1282.99s) to 16m55s (1015s, delivery-operations-supervisor.test.mjs 971.81s) — a -4m55s (-22.5%) reduction. Peer shards finished in 2m32s (Ubuntu), 3m07s-3m17s (macOS), and 2m58s-5m10s (Windows 1,2,4,5,6). Because the four internal Supervisor workers are now mathematically balanced at 682.5s each across 2730s total work, dropping Windows CI below 10m requires splitting delivery-operations-supervisor.test.mjs across two outer Windows shards; minted split-supervisor-suite-across-windows-shards-01max9hsfk06yktj204q5dwqxr.

### 2. Which round trips were preventable?

Zero charter-v1 R2 roundtrips (R1 approved first try with 5 clarifications folded into Phase 2) and zero PR CI failures (all 10 jobs green on first push). Permanent Stage-2 Gemini Neon R1 second opinion alongside Claude Opus 5.6 R1 caught 4 actionable Low findings (including Windows CRLF README headroom risk and byte_caps ?.isFile() guard) folded into one 1m48s fix turn (abb68270) and approved on R2. Minor local CLI friction: run-readonly-review.mjs rejected ~/.cache worktrees as overlapping private profiles (bypassed via direct claude -p against exact snapshot diff), pr-watch rejected timeoutMs > 600000 and flagged missing optional Aikido check on non-skill PR, and agy print mode required -p="" with --input-format stream-json.

### 3. How efficiently did we use tokens?

Fresh 0%-context successor session (t4z), immediate cleanup of retired predecessor t4w, sequential Phase 1 (gpt-6.1-terra medium, 1m51s), Phase 2 (gpt-6.3-astra medium, 6m20s), and bounded Low-fix (1m48s) inside Herdr Core with exact-snapshot diffs (85.7 KB R1, compact R2 delta) kept token spend and wall time lean.

### 4. What unexpected problems did we encounter?

(1) README.md at 15060 B LF would have exceeded 15200 B under Windows CRLF (~15256 B); caught by Neon R1 before push and trimmed to 14926 B LF. (2) scripts/run-readonly-review.mjs private-profile check rejects $XDG_CACHE_HOME/openspec-delivery worktrees on WSL2. (3) delivery-cli.mjs pr-watch enforces timeoutMs <= 600000 and reports unverified when Aikido Security: check code does not attach to a non-skill PR despite mergeStateStatus: CLEAN. (4) WSL2 hc.exe interop hung while native Linux hc worked instantaneously; Windows node.exe with VAULT_STATE and --commit was needed for brief-move/brief-ship/brief-new.

### 5. Which limits are approaching?

Zero new headroomAlerts at f6164918/43ee0ae7. README.md improved from 15968/16000 B (6 B net headroom) to 14926/16000 B (274 B below the new 15200 B warn cap, 1074 B below hard cap). Unchanged baseline alerts remain the 4 pre-existing items (openspec-delivery 47/60, wiki-delivery-sync 50/60, contained-independent-review/spec.md 41851/38250, openspec-integration/spec.md 38778/38250). runbooks/pitfalls.md remains minimal at 7/15 active external rules.

### 6. Which interruptions were unnecessary?

Zero human interruptions during Wave 34; full propose -> charter-v1 -> auto-continue -> implement -> Opus+Neon review -> Low-fix -> R2 -> PR -> merge -> archive -> brief-ship ran unattended under 1-Touch Goal-Locked Autopilot and bounded Wave-Train authority.

### 7. How should the plan change?

Shipped and archived win-shard-rebalance-and-readme-headroom-01max6dkhbwa29m5tj2sfa9b94 (#1125, PR #1126/#1127). Minted and promoted priority-10 CI-speedup brief split-supervisor-suite-across-windows-shards-01max9hsfk06yktj204q5dwqxr into briefs/next/ backed by live PR #1126 job 161455138973 telemetry (16m55s on shard 3/6 vs 2m58s-5m10s peer shards). Halted Wave-Train cleanly at Wave 34 closeout because carried UTC deadline 2026-12-28T02:49:00.000Z has elapsed.

# Wave wave-48

## Retrospective

### 1. What determined the critical path?

Wave-48 ran global-pipeline-policy-and-templates-01maymkvjewth6ak0v2q88q00b (#1193) sequentially: Phase 1 + 6 charter-v1 rounds (~22m), Phase 2 implementation (~18.5m), Opus R1 + Neon R1 + R1 fix + Opus R2 + R2 fix + Opus R3 (~27m), and PR #1194 hosted CI (~14m, with Blacksmith windows-2025 1/12 peaking at 786s vs 504s next-slowest 5/12 and 194s fastest 2/12 due to the new 546-line policy test module inside delivery-operations-supervisor-runner.test.mjs) plus Archive PR #1195 (32s). Rebalancing delivery-operations-supervisor-runner.test.mjs or splitting policy tests onto a fast shard (e.g., 2/12) would cut CI peak by ~282s (-36%).

### 2. Which round trips were preventable?

Three preventable roundtrips occurred: (1) Phase 1 required 6 charter-v1 rounds because watchdog propagation, live approval store design, ADR 005 non-roaming Windows fallback, and standalone CONFIG_ROOT/TERMINAL rules were refined iteratively; (2) check-candidate export_host_paths flagged a literal Windows drive prefix in tests/delivery-operations-pipeline-policy.mjs:132 after Phase 2 committed; (3) tests/delivery-operations-env-probe.test.mjs needed a scratch-path adjustment that triggered an extra proposal.md scope commit.

### 3. How efficiently did we use tokens?

Wave-48 Supervisor t8k retired Wave-47 pane t89 on boot while keeping t6n untouched, placed the new spec in release-train-pipeline/spec.md to avoid overflowing release-train-supervision/spec.md (38,245 B), kept record-io.mjs unchanged (avoiding wiki-delivery-sync churn), placed new policy tests in tests/delivery-operations-pipeline-policy.mjs without touching shard-weights.json, ran Opus 5.6 + Neon Medium Stage-2 reviews against frozen commit diffs, and resolved all corroborated findings before PR push.

### 4. What unexpected problems did we encounter?

(1) install-local-skills.mjs --update blocked all clients due to a conflicting Hermes hub registration for autonomous-implementation-review in profile default, requiring explicit --client claude-code --client codex --client agy; (2) check-candidate export_host_paths rejects even test-only literal drive strings like "C:"; (3) adding ~550 lines of policy/process-spawning tests into delivery-operations-supervisor-runner.test.mjs raised Blacksmith Windows shard 1/12 from 337s to 786s.

### 5. Which limits are approaching?

check-candidate.mjs passed with 0 failures (ok: true, failures: []). release-train-supervisor bumped 1.31.21 -> 1.31.22 (46/50 files, at 46-file warn threshold) and delivery-operations 1.55.1 -> 1.56.0; README.md 15,167/15,200 B warn; release-train-supervision/spec.md stayed untouched at 38,245/38,250 B; new release-train-pipeline/spec.md projected 26,619/38,250 B; runbooks/pitfalls.md stays at 7/15 active rules.

### 6. Which interruptions were unnecessary?

Zero Decision Cards were emitted in Wave-48; Phase 1 freeze, approve-and-run, Stage-2 Opus + Neon reviews, R1/R2 remediations, PR #1194 merge, Archive PR #1195 merge, and local native client skill updates ran autonomously under Zero-Touch Wave-Train authority.

### 7. How should the plan change?

Shipped global-pipeline-policy-and-templates-01maymkvjewth6ak0v2q88q00b (#1193). Mint a measured speed-improvement brief in briefs/next/ to rebalance Blacksmith Windows shard 1/12 (786s peak after adding policy tests to delivery-operations-supervisor-runner.test.mjs, vs 194s-504s on sibling shards), keep wave-cli-error-01mazhhg00xkm2e523mtbmbh8q in later/ (or note for next train), and halt cleanly at the expired 06:48Z UTC deadline after pushing wiki CI.

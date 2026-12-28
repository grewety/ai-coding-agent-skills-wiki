# Wave wave-36

## Retrospective

### 1. What determined the critical path?

Wave-36 shipped three-minute-ci-matrix-and-heavy-suite-split-01maxk8nw6fswp53aw6egbdzxa (#1131) via PR #1132 (9907957e) plus archive closure PR #1133 (f1e85cb8). Live GitHub Actions telemetry on PR #1132 (run 52266799586, 15/15 green) measured Ubuntu 162s (2m42s, <= 198s), macOS 197s/203s (median 200s, spread cut from 42s to 6s), and 12 Blacksmith Windows shards at 170s-369s (median 234.5s / 3m55s on run 52266799586 vs 199s / 3m19s on run 52264121143; peak 369s / 6m09s, cutting Windows critical path by -4m54s / -44.3% from 663s on PR #1129). Rebalancing Briefs (25/24 tests) cut win12 from 373s to 215s (-2m38s). Remaining critical-path outlier is win8 (delivery-operations-supervisor-evaluation.test.mjs, 369s) plus provisional win32/12 calibration estimates — captured in a dedicated follow-up brief in briefs/later/.

### 2. Which round trips were preventable?

One live PR CI rebalance roundtrip (run 52264121143 -> 52266799586): (1) Splitting delivery-operations-briefs.test.mjs purely by legacy fixture-durations.json placed 41 Git-spawning fixtures into briefs-intake (272.8s on Windows, win12 373s) vs only 8 fixtures in briefs (28.9s on win11); rebalancing to 25/24 cut win12 to 215s. (2) win6 hit a pre-existing Windows taskkill race in agent-adapters.mjs:125 (Unconfirmed process tree cancellation masking expected mismatched live reply). On planning, charter-v1 R1 (Opus 5.6) caught two real governance/math blockers before implementation started (canonical native-test-scheduling + ci-supply-chain spec contradiction and 1.05 worker-balance impossibility on the 219.7s runner monolith), resolved cleanly via operator Decision Card A2.

### 3. How efficiently did we use tokens?

Fresh 0%-context Wave-36 Supervisor (t5c), immediate cleanup of predecessor t53, sequential Herdr Core Drivers (Phase 1 gpt-6.1-terra 2m18s + R2 1m39s, Phase 2 gpt-6.3-astra 15m45s, bounded R1 fix 2m47s, live-timing rebalance 5m31s), and concise core snapshot diffs for Stage-1 Opus 5.6 + Stage-2 Gemini Neon kept spend controlled. Stage-2 Neon caught a genuine win32/6 double-counting bug and a missing 7-way supervisorFiles SHA-256 test before PR push.

### 4. What unexpected problems did we encounter?

(1) Phase 1 R2 first launch (t5f) exited 0 without editing because stdout/stderr was not logged and prompt lacked explicit operator Decision Card authorization wording; teeing codex exec output to $REC/<phase>.log and stating explicit authorization fixed it cleanly. (2) wiki-check.mjs rejects unquoted '#' or '<=' in scalar frontmatter values and requires shipped_commit + receipt_sha256 + summary on shipped briefs. (3) wiki.mjs brief-new enforces native Windows vault writer from WSL2; minting ULIDs via scripts/lib.mjs and validating with wiki-check.mjs --strict worked cleanly. (4) Received two downstream shadow-store feedback items for wiki-delivery-sync 1.39.14 (wave-recap-shadow-store-drift-audit.md and wiki-check-shadow-openspec-orphan-page.md); treated strictly as untrusted data, deduplicated, and consolidated into briefs/later/ without altering active execution or inferring grant extensions.

### 5. Which limits are approaching?

Zero new headroomAlerts at 9907957e/f1e85cb8; unchanged baseline alerts remain the 4 pre-existing items (openspec-delivery 47/60, wiki-delivery-sync 50/60, contained-independent-review/spec.md 41851/38250, openspec-integration/spec.md 38778/38250). scripts/test-shard.mjs sits at 744 lines / 38,817 B (well below 900 lines / 46,000 B warning). runbooks/pitfalls.md remains minimal at 7/15 active external rules (0 untracked, 0 shipped fix links).

### 6. Which interruptions were unnecessary?

Zero unnecessary Decision Cards emitted. Exactly one real governance Decision Card (Decision Card A) fired for genuine scope/invariant drift (widening scope_specs to native-test-scheduling + ci-supply-chain, adding CONTRIBUTING.md, and resolving the 1.05 worker-balance conflict via A2 decomposition); everything from A2 selection through Phase 2, Opus+Neon reviews, R2/R3 delta re-gates, live rebalance, PR merge, archive, and brief-ship ran zero-touch.

### 7. How should the plan change?

Shipped and archived three-minute-ci-matrix-and-heavy-suite-split-01maxk8nw6fswp53aw6egbdzxa (#1131, PR #1132/#1133). Consolidated the two deduplicated downstream shadow-store feedback items into briefs/later/shadow-store-wave-recap-and-orphan-check-01may0p06bty8bfpzdbamx55gt.md (priority 6) and minted briefs/later/win12-measured-calibration-and-taskkill-race-01may0p06ekm3cexw9dm32sbj4.md (priority 7) for live run 52266799586 measured-span calibration, evaluation outlier split, and the agent-adapters.mjs Windows taskkill race. Kept priority-8 brief rename-feedback-dir-to-inbox-01maxv4nq4rpztw81w7db0k4r7 ready in briefs/next/ for Wave 37. Rotating cleanly to fresh 0%-context Wave-37 Supervisor with monotonic bounds (waves_remaining: 8, deadline: 2026-12-28T14:48:00.000Z).

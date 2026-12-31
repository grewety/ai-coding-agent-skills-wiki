# Wave wave-59

## Retrospective

### 1. What determined the critical path?

Wave 59 shipped all 3 parallel changes (#1262 PR #1265/#1267 20c707ad, #1261 PR #1266/#1268 eabf8863, #1263 PR #1264/#1269 bf459eaa). Slot 1 (#1261) unbundled 5 heavy suites out of tests/documentation.test.mjs and refreshed shard weights: on PR #1264 (run 52869039361), Windows 3/12 dropped from 811-946s down to 208s, and 14 of 15 Blacksmith shards finished in 81-290s (ubuntu 196s, macos 1/2 272s, macos 2/2 197s, win 10/12 290s). The sole remaining shard >300s is Windows 9/12 (tests/wave-train-runner-tick.test.mjs) at 650s.

### 2. Which round trips were preventable?

(1) Pre-existing wave-train-runner-tick.test.mjs #185 (acquireTick guard init contention race) and #193 (Windows scratch EBUSY rmdir) caused repeated CI flakes across PR #1264, PR #1266 (macos 1/2), main 52862941841, and main 52868882008; (2) Publish skills 52870858028 failed npm test in tests/openspec-policy-context.test.mjs:198 when git background maintenance created repo/.git/objects/maintenance.lock; (3) #1261 omitted tests/publishing.test.mjs until Decision Card A -> A2 amended scope.

### 3. How efficiently did we use tokens?

Claude OAuth and agy claude-opus-5-5-high hit 429 quota, and pay-as-you-go ANTHROPIC_API_KEY spent $3.69 across 4 reviews ($1.67+$0.77+$0.88+$0.37) before returning 401; switched cleanly to $0 cross-family agy gemini-4-neon-high / gemini-4-neon-medium with shared agy-readonly-settings.json (Stage 2 R3 on #1261 and Stage 2 rebase on #1263 both passed in 1 round at $0). Proactively rotated Supervisor t120 -> t128 on context compaction.

### 4. What unexpected problems did we encounter?

(1) ANTHROPIC_API_KEY returned 401 Invalid API key mid-wave; (2) tests/openspec-policy-context.test.mjs:198 snapshot test raced with git background objects/maintenance.lock during unsharded npm test in Publish skills; (3) #1263 parallel_companions rebase onto #1261+#1262 pushed combined AGENTS.md 7 bytes over warning threshold until Driver t123 tightened one sentence.

### 5. Which limits are approaching?

check:candidate on main (e27df139) passes (ok: true) with package alerts release-train-supervisor 50/50 files, wiki-delivery-sync 57/60 files, openspec-delivery 50/60 files, wiki-help.mjs 46,600/50,000 B, wiki.mjs 46,464/50,000 B; spec byte_caps alerts release-train-pipeline/spec.md 39,887 B and release-train-supervision/spec.md 40,479 B (while new release-train-handover-contracts/spec.md stays well below 38,250 B); predictive blacksmith_wall alerts remain for multi-worker Supervisor suites and win32 9/12 wave-train-runner-tick.test.mjs (576,942 ms). runbooks/pitfalls.md remains minimal at 7 [external] rules (<=15).

### 6. Which interruptions were unnecessary?

Only 1 operator Decision Card fired in Wave 59 (Decision Card A -> A2 on #1261 to include tests/publishing.test.mjs and keep 300s CI timing checks advisory while Windows 9/12 and 10/12 exceed 270s); all rebases, Stage 2 rebase review, CI flake reruns, 3 Archive PRs, local/Windows 1.46.0 sync, and hub wiki 1.46.0 upgrade ran zero-touch.

### 7. How should the plan change?

Update tick-guard-init-contention-race-fix-01mb47erpcww0sbpt54fc3mpt3 to cover both #185 acquireTick guard race and #193 Windows EBUSY cleanup in tests/wave-train-runner-tick.test.mjs (updating the renamed .test.mjs path) and promote it alongside disjoint generic-readonly-review-dispatch-cli-01mb47ervf7xywhh2ctd65y3e4 for Wave 60 after dual-model review. Add a follow-up brief to split/speed tests/wave-train-runner-tick.test.mjs (<270s on win32 9/12) and flip CI 300s check to blocking.

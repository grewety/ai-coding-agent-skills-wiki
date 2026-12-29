# Wave wave-50

## Retrospective

### 1. What determined the critical path?

Critical path shifted from flaky Windows 5/12 reruns to steady-state 9.4m Windows shards: on PR #1205 (run 52506583519), ubuntu-2404 took 189s, macos-latest 221s/312s, and windows-2025 peaked at 9/12 (564s), 6/12 (542s), 7/12 (527s), and 4/12 (520s), while fixed shard 5/12 finished cleanly in 435s (454s on PR #1207 run 52504616715). Target for Wave-51+: recalibrate fixture-durations.json and test-shards.mjs weights using post-#1206 Windows shard timings so top shards drop from 564s toward ~420s.

### 2. Which round trips were preventable?

Three roundtrips: (1) #1199 Phase 2 initially assumed unchanged launchSource would accept a .codex stub without extending boundedProfiles, resolved via Decision Card A1 cleanly without rework on code; (2) PR #1205 hit two Windows 5/12 CI failures (342.4s and 347.3s) before Pitfall #6 analysis diagnosed the 2s idleDeadline wall-clock race in testDrainHistory (fixed cleanly in PR #1207/#1206); (3) PR #1207 failed once on 5/12 (93.0s) before pinning performance.now deterministically in testDrainHistory.

### 3. How efficiently did we use tokens?

Kept static Opus 5.6 R1 and Neon Medium R1 diffs strictly scoped and re-ran lightweight Opus 5.6 R2 incremental checks on test-only R1 fixes (#1200, #1199, #1206) instead of full re-reviews. Wave-50 compacted once mid-wave before #1199 R1 and rotates cleanly at wave closeout.

### 4. What unexpected problems did we encounter?

1) testDrainHistory 261-event NTFS fsync load plus a 2,000ms wall-clock idleDeadline caused three intermittent Unconfirmed Driver custody CI failures under 8-worker Windows shard contention; pinning performance.now + 5x5 batches cured it (#1206). 2) Installed Delivery Radar layout uses column sidebar-lists, causing main.js inboxMode=false (captured in Wave-51 Radar Cockpit brief #1). 3) Missing VAULT_STATE / DrvFs mismatch errors resolved by pinning MARS win32 VAULT_STATE and --commit.

### 5. Which limits are approaching?

check-candidate headroomAlerts remain active on origin/main: skills/delivery-operations/wiki-delivery-sync (55/60 files), skills/delivery-operations/release-train-supervisor (46/50 files), skills/software-development/openspec-delivery (49/60 files), openspec/specs/contained-independent-review/spec.md (41851 B vs 38250 B warn), openspec/specs/openspec-integration/spec.md (38778 B vs 38250 B warn); README.md sits at 15,188 B vs 15,200 B warn after #1199.

### 6. Which interruptions were unnecessary?

All routine Stage-1/Stage-2 gate continuations, R1 Low test fixes, and PR merges executed cleanly without interrupting the operator; only Decision Cards A (#1199 launchSource scope expansion) and B (PR #1205 Strike-3 CI unblock #1206) were escalated per AGENTS.md governance rules.

### 7. How should the plan change?

Shipped #1206 to cure testDrainHistory in-wave; promote remaining gh api --paginate --slurp fixes in lib.mjs:490 and wiki-issue-intake.mjs:193,603 (#1 priority in ai-coding-agent-skills/next/), prioritize native-test-scheduling override-changes-fixture-job-layout spec contradiction + Windows shard recalibration, address README.md/wiki-delivery-sync/spec byte headroom alerts, and queued 4 sequential Opus 5.6 High Cockpit briefs in herdr-openspec-delivery-radar/briefs/next/.

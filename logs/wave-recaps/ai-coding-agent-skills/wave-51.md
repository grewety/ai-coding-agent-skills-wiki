# Wave wave-51

## Retrospective

### 1. What determined the critical path?

PR #1213 recalibrated win32/12 placement and Supervisor weights, cutting PR #1213 pre-rebase (run 52545792941) peak Windows shard 9/12 from 564s (run 52506583519) to 520s and tightening 6/12 (542s -> 484s) and 7/12 (527s -> 450s); on post-rebase PR #1213 (run 52547993217), Windows 9/12 took 596s (15:04:45Z-15:14:41Z), 7/12 took 546s, 4/12 took 478s, and 6/12 took 471s vs ubuntu-2404 197s and macos-latest 257s/309s. Radar PR #5 CI (52546682906) and docs/archive PR #1214 finished quickly; dd507334 Verify skills (52550684923) passed in 58s. Next speedup candidate: splitting the 95.3s combined Goal-First stale-evidence + archive-replay fixture.

### 2. Which round trips were preventable?

Four bounded roundtrips: (1) main 7dfb6b70 hit one intermittent Windows 10/12 failure in tests/review-cross-critique.mjs:323 (run 52539658731, 17098ms) that passed on rerun; (2) Stage-2 caught >100-item merged REST pagination handling in #1211 (wiki-issue-intake.mjs) and clearBody() keyboard-mode drop + cockpitStopVisible Low finding in Radar PR #5, each fixed in one bounded turn; (3) pwsh.exe brief-ship calls from WSL2 needed -NonInteractive -NoProfile < /dev/null to avoid stdin hangs.

### 3. How efficiently did we use tokens?

Dispatched 3 parallel cross-project Drivers (#1211, #1210, Radar PR #5), restricted Stage-2 R2/R3 checks to changed hunks and targeted re-gates, batched #1210 + #1211 OpenSpec archive into single PR #1214, and rotates cleanly after closeout following mid-closeout context compaction.

### 4. What unexpected problems did we encounter?

1) tests/review-cross-critique.mjs:323 hit a transient Windows 10/12 settlement assertion failure on 7dfb6b70 (run 52539658731); 2) Opus 5.6 drift audit at dd507334 confirmed two remaining native-test-scheduling spec contradictions (goal-first-stale-evidence-archive-replay-combined and fixture-discovery-output-unframed); 3) WSL2 pwsh.exe requires -NonInteractive < /dev/null + VAULT_STATE for brief-ship/DrvFs writes while npm in WSL2 needs ~/.nvm/versions/node/v24.6.0/bin on PATH; 4) downstream keyboard-delivery-wiki t6n had an active operator draft, so propagation notice was withheld after confirming --dry-run readiness on all 3 wikis.

### 5. Which limits are approaching?

Active check:candidate headroomAlerts on dd507334: skills/delivery-operations/wiki-delivery-sync (55/60 files), skills/delivery-operations/release-train-supervisor (46/50 files), skills/software-development/openspec-delivery (49/60 files), openspec/specs/contained-independent-review/spec.md (41851 B vs 38250 B warn), openspec/specs/openspec-integration/spec.md (38778 B vs 38250 B warn); README.md sits at 15188 B vs 15200 B warn / 16000 B cap.

### 6. Which interruptions were unnecessary?

Zero unnecessary human interruptions: all Stage-1/Stage-2 continuations, R1/R2 Low fixes, transient main CI rerun (52539658731), squash merges, batched archive PR #1214, local skill/@grewety/delivery-wiki 1.42.3 sync, and wiki runtime upgrade executed automatically under AGENTS.md rules.

### 7. How should the plan change?

Promote reduce-spec-and-readme-headroom-alerts-01mb0rhavrwvkj3kc0fc782ydz and native-test-scheduling drift/fixture-split remediation into ai-coding-agent-skills/briefs/next/ so Wave-52 pairs 2 disjoint ai-coding-agent-skills Drivers with the 2 newly unblocked disjoint Radar briefs (delivery-train-cards-and-board-01mb0r4g80j9j3w5h7bvsgxnhb and cockpit-settings-dialog-01mb0r4naahasc0tv5r05myhqz) for 4 parallel Drivers; runbooks/pitfalls.md remains at 7 [external] rules.

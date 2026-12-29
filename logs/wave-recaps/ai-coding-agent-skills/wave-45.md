# Wave wave-45

## Retrospective

### 1. What determined the critical path?

Wave-45 ran 2 disjoint cross-project changes concurrently: (1) herdr-openspec-delivery-radar/openspec-delivery-wiki-registry-and-lanes-01mayvnwk4rgcyjcs8ayy0kcyw (P3, external store 727645e/0116b7f, PR #3 merged 40656b3b08d96b27ab3c594056f1f07851fc41fa, main CI 52391171442 success); (2) ai-coding-agent-skills/watchdog-daemon-and-prompt-pipeline-configurator-01maw39teg5awhh880q0rnmekj (#1182, PR #1183 merged 0467935d9d00143366006ca38301e1fe31e05642 + Archive PR #1184 merged ab18b924182720d7bf4a39fca8cc662a2341851b, main Verify skills 52402001148 & Publish skills 52402001193 success). Critical path was #1182 PR #1183 CI rerun after Windows shard 4/12 failure: fixed in 5c6baff0 -> run 52399320030 passed all 19 checks with peak 665s on Windows shard 7/12 (delivery-operations-supervisor-runner-boundary.test.mjs) vs 219s-352s on shards 2/12-12/12 (plus 527s on 1/12, 434s on 4/12).

### 2. Which round trips were preventable?

Two preventable roundtrips occurred: (1) PR #1183 run 52397122078 failed Windows shard 4/12 in testBeforeClaim due to a tight { timeout: 10000 } subtest limit (23s Windows fixture run) and a 300ms cumulative lock acquisition timeout racing Windows NTFS owner.json writes, resolved cleanly in 5c6baff0; (2) probing pwsh.exe from WSL2 wedged on Windows/DrvFs interop (task-889), reinforcing that WSL2 Supervisors must stay strictly inside native Linux node/git/gh.

### 3. How efficiently did we use tokens?

Wave-45 Supervisor t7s retired Wave-44 pane t7r while preserving t6n and t6k, executed both changes concurrently through Claude Opus 5.6 + Gemini 4 Neon Medium Stage-2 reviews, hit context compaction during closeout, and rotates cleanly to Wave-46 after full recap/wiki-check CI. Operator expanded the budget mid-wave by +20 waves and +5h (deadline 2026-12-29T06:48:00.000Z, max_wall_hours 26, waves_remaining 29 on rotation).

### 4. What unexpected problems did we encounter?

(1) Windows NTFS owner.json writes under CI load raced 50ms/300ms lock timers and 10s subtest caps in testBeforeClaim; (2) unquoted #1183 in wiki frontmatter next_action triggered Malformed frontmatter value in wiki-markdown.mjs; (3) pwsh.exe from WSL2 stalled indefinitely on DrvFs interop; (4) Windows shard 7/12 grew to 665s after absorbing new runner-boundary tests without shard recalibration.

### 5. Which limits are approaching?

check-candidate.mjs on ab18b924 passed with 0 failures (failures: []). However openspec/specs/release-train-supervision/spec.md reached 38,245 B (5 B below the 38,250 B warning threshold) and release-train-supervisor is 45/50 files (SKILL.md 18,488 B, 240 lines). Existing 4 headroomAlerts remain: openspec-delivery 49/60 files, wiki-delivery-sync 55/60 files, contained-independent-review/spec.md 41,851/38,250 B, openspec-integration/spec.md 38,778/38,250 B. runbooks/pitfalls.md remains 7/15 active rules.

### 6. Which interruptions were unnecessary?

Zero Decision Cards were emitted in Wave-45; only operator check-in occurred during the wedged pwsh.exe call alongside the explicit +20w/+5h budget expansion. Local skills refreshed cleanly across claude-code, codex, and agy (9 packages updated each).

### 7. How should the plan change?

wave-plan --portfolio --all-projects recommends parallel Wave-46 launch with 0 blockers: (1) ai-coding-agent-skills/watchdog-event-cursor-and-zero-secret-discovery-01maye6m0ns8nzpyqzzxvh9sc7 (P5), and (2) herdr-openspec-delivery-radar/wave-train-budget-and-wave-controls-01mayvnwk48yncrty4p4700spt (P4). Wave-46 handover flags that watchdog-event-cursor adds tests (or splits boundary tests) and must calibrate scripts/shard-weights.json to pass shard_inventory and address the 665s Windows shard 7/12 outlier.

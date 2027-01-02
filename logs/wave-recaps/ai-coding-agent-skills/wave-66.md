# Wave wave-66

## Candidate headroom

Unavailable

Legacy reported events: 1

## Supporting observations (5)

### Q1 speed_critical_path

    delivery-wiki-train-pause-resume-01mb80hzam3vax2kr5d1b524fn (finish) PR #1319 (ee2eaba0) passed all 15 OS shards on first run (ubuntu 203s, windows 176-268s, macos 2/2 199s) but macos 1/2 ran 321.0s (>300s verify cap) because stale shard-weights.json underweighted review-incremental.test.mjs (36.1s vs 145.3s actual) and review-candidate.test.mjs (<10.8s vs 131.3s actual) on the same shard; rerun passed in 5m48s (macos 1/2 4m51s); Archive PR #1320 passed in 1m19s.

### Q2 preventable_roundtrips

    delivery-wiki-train-pause-resume-01mb80hzam3vax2kr5d1b524fn (finish) review-inputs.mjs:308 fileLimit (128 KiB) blocked review-candidate.mjs --prepare because tests/delivery-operations-wave-train.mjs (169,404 B) and tests/delivery-operations.test.mjs (164,461 B) exceed 128 KiB on main; scripts/run-readonly-review.mjs --host-auth failed exit 1, requiring scratch/run-1318-stage2-r2.mjs wrapper; out-of-scope 1.51.0 version pins in docs/openspec-installation.md:189, references/bootstrap-and-migration.md:5, and references/runtime-provenance.md:7 drew repeated R1-R4 Low notes.

### Q3 token_efficiency

    herdr-core-wave-launch-and-batch-grant-cli-01mb47es0fgkdh6214t0jsqrk9 (planning) Session hit compaction mid-Wave 66 due to 11 charter-v1 recovery rounds + 4 Stage 2 rounds; 4 scratch .mjs helpers written (run-1318-stage2-r2.mjs, prepare-charter-next.mjs, run-1317-assess-and-settle.mjs, run-1317-cycles-and-repair.mjs) should be salvaged into permanent CLIs.

### Q4 unexpected_footguns

    herdr-core-wave-launch-and-batch-grant-cli-01mb47es0fgkdh6214t0jsqrk9 (planning) #1317 resolved all findings F1..F17 across 11 charter-v1 rounds (uncommitted r11-fixed) but hit hard packets 20/20 cap in operator-recovery.mjs (11 review-ledger packets + 9 assess settlements = 20/20; packets is a non-expandable resource cap so cycles-8 could not record without policy reset/extension).

### Q5 headroom_pressure

    delivery-wiki-train-pause-resume-01mb80hzam3vax2kr5d1b524fn (implementation) scaffold.mjs reached 900/900 lines (46,939/50,000 B) during #1318 rollback hardening and #1317 projected release-train-supervision/spec.md reached 44,910/45,000 B, reinforcing modernize-candidate-guardrails-and-modularity-caps.

## Retrospective

### 1. What determined the critical path?

Wave 66 shipped #1318 (delivery-wiki train-pause and train-resume CLI commands, PR #1319 at 094b16c7, Archive PR #1320 at b4744667, Publish skills 53253335788 with 299/299 GitHub Pages parity) and updated @grewety/delivery-wiki@1.52.0 across WSL2 and Windows. PR #1319 initial CI passed all 15 OS shards (ubuntu 203s, windows 1..12 176s-268s, macos 2/2 199s) yet failed verify (321.0s > 300s limit) due to stale blacksmithMacos.weightsMs skewing macos 1/2 to 308.9s test runtime (macos rerun passed in 5m48s; Archive PR #1320 1m19s; Publish skills build 3m22s + deploy 10s). On parallel slot #1317, t150 + 11 charter-v1 recovery rounds resolved F1..F17 into uncommitted r11-fixed before hitting packets 20/20.

### 2. Which round trips were preventable?

Three concrete preventable roundtrips surfaced: (1) PR #1319 macOS 1/2 >300s verify failure from stale shard-weights.json (review-incremental.test.mjs weighted 36.1s vs 145.3s actual, review-candidate.test.mjs <10.8s vs 131.3s actual on the same shard); (2) review-inputs.mjs:308 fileLimit (128 KiB) blocked review-candidate.mjs --prepare because tests/delivery-operations-wave-train.mjs (169,404 B) and tests/delivery-operations.test.mjs (164,461 B) exceed 128 KiB on main, and scripts/run-readonly-review.mjs --host-auth exited 1, forcing scratch wrapper run-1318-stage2-r2.mjs across Stage 2 R1-R4; (3) out-of-scope 1.51.0 version refs in docs/openspec-installation.md:189, references/bootstrap-and-migration.md:5, and references/runtime-provenance.md:7 drew repeated R1-R4 Low notes.

### 3. How efficiently did we use tokens?

Wave 66 compacted once mid-wave after 11 charter-v1 rounds (#1317) + 4 Stage 2 rounds (#1318), using incremental retro-note capture plus 4 scratch helpers (run-1318-stage2-r2.mjs, prepare-charter-next.mjs, run-1317-assess-and-settle.mjs, run-1317-cycles-and-repair.mjs) targeted for CLI salvage into run-readonly-review.mjs and operator-recovery.

### 4. What unexpected problems did we encounter?

1) #1317 operator-recovery assess settlements consume 1 packet each from the non-expandable 20-packet resource cap, exhausting 20/20 packets (11 review-ledger packets + 9 assess settlements) on cycles-8 even after F1..F17 were all resolved (uncommitted planning files backed up cleanly to planning/r11-fixed-backup/); 2) PR #1319 initial run macOS 1/2 321s > 300s shard imbalance; 3) Windows global npm install -g from WSL UNC requires staging in $env:TEMP.

### 5. Which limits are approaching?

check:candidate on main (b4744667) passes (ok: true) with 18 advisory headroom alerts: release-train-supervisor 50/50 files, wiki-delivery-sync 59/60 files, scaffold.mjs 900/900 lines (46,939/50,000 B), wiki-help.mjs 47,814 B, wiki.mjs 47,336 B, operator-recovery.mjs 47,533 B, review-spend.mjs 47,411 B, five OpenSpec specs at 40,499-42,076/45,000 B (and #1317 projected release-train-supervision/spec.md at 44,910 B), README.md 15,722 B, test-shard.mjs 927 L, win32 2/12 205,059 ms. Tracked by modernize-candidate-guardrails-and-modularity-caps-01mb844gja5qkre9c7g5cxy4r7 in briefs/next/. runbooks/pitfalls.md remains at 7 [external] rules (<= 15).

### 6. Which interruptions were unnecessary?

Zero unnecessary operator interruptions for #1318 under Wave-Train grant (auto_approve: true): all 4 Stage 2 rounds, opengrep SAST (0 findings), sealed gate-capture, PR #1319 ci rerun/merge, Archive PR #1320 merge, skill/CLI syncs, Pages parity, and brief-ship completed autonomously. #1317 reached the genuine non-expandable maxPackets 20/20 governance ceiling cleanly with zero policy bypass and awaits Decision Card A.

### 7. How should the plan change?

Shipped #1318 and unblocked downstream radar-pause-resume-wave-controls-01mb80hzh2yendc7ta4y1y006c in projects/herdr-openspec-delivery-radar/briefs/next/. Minted and promoted priority-ordered unblockers into briefs/next/: rebalance-blacksmith-macos-shard-weights-01mbadrtn492d0cmrwbbzsd9fd (priority 11) and unblock-review-inputs-file-limit-and-large-test-diffs-01mbadrttnrz4mc1v8ym8wyq5w (priority 12); minted decouple-recovery-assess-from-packet-cap-01mbadrv05w4m6d7m04bgacqpz (priority 14) and sync-wiki-delivery-sync-version-pins-1-52-01mbadrv5s288ch35eb800c3ys (priority 25) in briefs/later/ alongside wave-65's readonly-review-static-and-mcode-option-a-cli.

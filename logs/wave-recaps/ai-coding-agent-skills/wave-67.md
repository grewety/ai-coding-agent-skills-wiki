# Wave wave-67

## Candidate headroom

Unavailable

## Supporting observations (10)

### Q1 speed_critical_path

    rebalance-blacksmith-macos-shard-weights-01mbadrtn492d0cmrwbbzsd9fd (closeout) PR #1323 Blacksmith macOS CI dropped from 321s failure to 187s (1/2) and 248s (2/2), passing all 15 Verify skills shards on first run (run 53259868708).
    unblock-review-inputs-file-limit-and-large-test-diffs-01mbadrttnrz4mc1v8ym8wyq5w (finish) PR #1325 failed Blacksmith 300s verify twice (312s, 304s) because new tests grew review-candidate.test.mjs from 131s to 159s on macos (2/2) while macos (1/2) finished at ~215s; split/rebalance heavy tests or warn on shard growth.
    herdr-core-wave-launch-and-batch-grant-cli-01mbaezft8c6s6np0qebqm5cnk (closeout) All 3 Wave 67 changes shipped (#1321 eb502e7d, #1322 b0925d07/677e95ea, #1317 e592eca1/0c256fc2). PR #1327 slowest Blacksmith shards: macos 2/2 292s, windows 11/12 259s; PR #1325 recovered 304s failure to 275s pass via test fixture optimization.

### Q2 preventable_roundtrips

    unblock-review-inputs-file-limit-and-large-test-diffs-01mbadrttnrz4mc1v8ym8wyq5w (review) gate-capture.mjs rejected parallel_companions in #1322 (Non-mechanical companion edit: AGENTS.md) because root AGENTS.md charter-amendment digest update and docs/*.md prose additions were absent from frozen Goal Contract.scope. Charter proposal templates/preflight should pre-include AGENTS.md and declared docs/*.md whenever portable scripts or skills change.
    herdr-core-wave-launch-and-batch-grant-cli-01mbaezft8c6s6np0qebqm5cnk (review) Supervisor repeatedly wrote ad-hoc mjs helpers across all 3 changes for charter rounds, freeze, mcode planning, static Stage 2 review, and GraphQL thread resolution; salvage into packaged CLI commands.
    herdr-core-wave-launch-and-batch-grant-cli-01mbaezft8c6s6np0qebqm5cnk (closeout) PR #1327 cubic-dev-ai caught liveRegularAgent(live,slot.agent,false), missing node path in docs/delivery-operations.md, and dropped separately in README trim (1 extra CI cycle).

### Q4 unexpected_footguns

    rebalance-blacksmith-macos-shard-weights-01mbadrtn492d0cmrwbbzsd9fd (review) review-inputs.mjs 128 KiB whole-file cap blocked review-candidate.mjs --prepare on scripts/shard-weights.json (151,921 B); even after #1322 unblocks tests/*.mjs, large JSON fixtures like shard-weights.json need a static-review path or JSON chunk support.
    herdr-core-wave-launch-and-batch-grant-cli-01mbaezft8c6s6np0qebqm5cnk (review) claude Stage 2 hit Read limit on oversized gate-run.json and 2 bash denials; wave-67-r1 dir created 0755 blocked retro-note until chmod 700; Stage 2 should emit compact gate-summary.json.
    herdr-core-wave-launch-and-batch-grant-cli-01mbaezft8c6s6np0qebqm5cnk (closeout) install:local --update hit Conflicting Hermes hub registration for autonomous-implementation-review in default profile; native clients claude-code/codex/agy updated cleanly via --client selectors.

### Q5 headroom_pressure

    herdr-core-wave-launch-and-batch-grant-cli-01mbaezft8c6s6np0qebqm5cnk (closeout) check:candidate on main (0c256fc2) ok:true with 20 headroom alerts: README 15941/16000 B, autonomous-ai-agents AGENTS chain 24575/24576 warning, release-train-supervisor 50/50 files, wiki-delivery-sync 59/60, release-train-supervision/spec.md ~44.9 KB.

## Retrospective

### 1. What determined the critical path?

Wave 67 converged and shipped all three changes end-to-end: (1) #1321 rebalance-blacksmith-macos-shard-weights (PR #1323 at 0f33b2ea, Archive PR #1324 at eb502e7d, Publish skills 53260978811): reduced macOS 2/2 from 321s failure to 248s (windows 4/12 290s, 9/12 260s, 2/12 250s; run 53259868708); (2) #1322 unblock-review-inputs-file-limit-and-large-test-diffs (PR #1325 at b0925d07, Archive PR #1326 at 677e95ea, Publish skills 53270526232): PR #1325 failed once on macOS 2/2 (304s > 300s verify cap, run 53264861663) until test fixture optimization trimmed tests/review-candidate.test.mjs runtime -25.97s on Linux (86.26s) and passed attempt 3 (run 53268341072: macOS 2/2 275s, windows 11/12 264s, windows 7/12 255s); (3) #1317 herdr-core-wave-launch-and-batch-grant-cli (seeded from R11 planning, converged Stage 2 R1-R7 at f50b3c21, rebased cleanly onto b0925d07 and 677e95ea, PR #1327 merged at e592eca1, Archive PR #1328 merged at 0c256fc2; PR #1327 slowest CI shards: macOS 2/2 292s, windows 11/12 259s, windows 9/12 250s on run 53272189258).

### 2. Which round trips were preventable?

Four preventable roundtrip clusters surfaced: (1) #1322 gate-capture.mjs failed once on undeclared AGENTS.md / docs/*.md parallel_companions missing from frozen proposal Goal Contract; (2) PR #1325 lost one CI cycle to macOS 2/2 exceeding 300s (304s) after new review-candidate tests ran heavy subprocess setups; (3) PR #1327 took one post-PR review cycle after cubic-dev-ai caught liveRegularAgent(live, slot.agent, false) bypassing first_message.sent, a non-runnable CLI example in docs/delivery-operations.md, and dropped separately during README byte trimming; (4) Supervisor wrote repeated single-use scratch .mjs scripts (charter/freeze, mcode planning, static Stage 2 review, GraphQL PR thread resolution) because packaged CLIs lack first-class flags.

### 3. How efficiently did we use tokens?

Wave 67 experienced one mid-wave context compaction during #1317 convergence + #1322 rebase/archive closeout; pre-compaction state and mid-wave retro-notes preserved full continuity into rotation closeout. Claude Stage 2 review hit Read limits on oversized gate-run.json and 2 bash denials; emitting compact gate-summary.json (< 32 KiB) and packaging Supervisor helper CLIs will cut multi-round review overhead substantially.

### 4. What unexpected problems did we encounter?

1) review-inputs.mjs 128 KiB cap still blocks large generated JSON fixtures like scripts/shard-weights.json (151,921 B) even after #1322 unblocked top-level tests/*.mjs; (2) waves/wave-67-r1 was created 0755, blocking wiki.mjs retro-note until chmod 700; (3) opengrep-cli binary requires --experimental (otherwise attempts exec pyopengrep) and npm run test:security always exits 1 on pre-existing Hermes community scan findings; (4) after PR #1328 merged, install:local --update hit Conflicting Hermes hub registration for autonomous-implementation-review in profile default (worked around by targeting --client claude-code --client codex --client agy); (5) gh pr edit fails on classic Projects deprecation warning (use gh api PATCH).

### 5. Which limits are approaching?

check:candidate on merged main (0c256fc2) passes (ok: true, failures: []) with 20 advisory headroom alerts: release-train-supervisor at 50/50 files (0 files spare), wiki-delivery-sync at 59/60 files, scripts/test-shard.mjs at 982 lines (51,678 B), README.md at 15,941/16,000 B, skills/autonomous-ai-agents/AGENTS.md cumulative chain at 24,575/24,576 B warning threshold, openspec/specs/release-train-supervision/spec.md near 45 KB after #1317 archive, and macOS 2/2 (292s) + windows 2,4,11/12 (259-290s) within 8-41s of the 300s CI cap. Keep platform caps hard (AGENTS.md 32 KB Codex limit, SKILL.md 24 KB, README 16 KB) and demote internal file-count/spec-byte caps in modernize-candidate-guardrails-and-modularity-caps (promoted to priority 10 for Wave 68).

### 6. Which interruptions were unnecessary?

Zero operator interruptions throughout Wave 67 under auto_approve: true / auto_promote: true: all #1321, #1322, and #1317 Stage 1/2 planning, review convergence, rebases, cubic thread resolutions, PR merges, OpenSpec archives, and brief shipments ran autonomously while preserving external panes (t13z in -qr1, t10d, t14b, t157, vc-nb0064/t2) and accepting t157 wiki commit ca3bc28 cleanly.

### 7. How should the plan change?

Promoted modernize-candidate-guardrails-and-modularity-caps (priority 10) to top of briefs/next/ for Wave 68 so 50/50 and 59/60 package ceilings stop blocking modularity and script salvage; promoted decouple-recovery-assess-from-packet-cap (priority 14) to briefs/next/ for Wave 69. Minted three deduplicated loop-improvement briefs in briefs/later/: rebalance-ci-heavy-shards-and-split-fixtures (priority 15), sync-worker-handoff-limits-and-json-fixture-review (priority 16, covering worker-handoff.md:560 doc sync, large JSON fixtures, and charter companion pre-inclusion), and salvage-supervisor-charter-pr-threads-and-compact-gate-summary (priority 18, depends on guardrails overhaul, covering salvaged CLIs, Stage 2 gate-summary.json, and 0700 wave dirs). Integrated t157 four-tier verification & everystate TLA+ Later briefs (priorities 40 & 45) below loop-improvement priorities.

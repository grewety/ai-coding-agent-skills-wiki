# Wave wave-57

## Friction unavailable

- events[0], events[1], events[2]: expected one of receipt_retry, cli_error, schema_error, shell_startup_race, headroom_near_miss, overlap_collision, goal_drift, scope_drift, invariant_drift, ci_failure, security_finding, governance_observation

## Retrospective

### 1. What determined the critical path?

Wave 57 shipped all 3 parallel changes (#1245, #1244, #1243): Slot 3 (#1245, supervisor-stage-context-compiler, PR #1246 29be5ae9 / Archive PR #1248 7dd6715d) shipped first; Slot 2 (#1244, wave-train-runner-p3, PR #1247 4944bf91 / Archive PR #1250 b71799db) dominated critical path because Windows shard 3/12 ran wave-train-runner-tick.mjs (19m42s even at 4-way concurrency due to per-call cold powershell.exe ACL spawns in record-io.mjs) alongside documentation.test.mjs (~10m) for ~30m per CI push across 3 Windows timeout remediation pushes; Slot 1 (#1243, ci-windows-shard-rebalance-and-tick-calibration, PR #1249 228b2a18 / Archive PR #1251 26febba1) rebased cleanly onto b71799db and passed 11/12 Windows shards in <9m, with shard 3/12 finishing in ~31m before Wave 58's resident Windows ACL worker and 5-minute shard ceiling take effect.

### 2. Which round trips were preventable?

(1) PR #1247 required 3 Windows CI cycles on subtest 17 because observationMs (15s), runTick/CLI/watchdog margins (180s/195s/200s -> 270s/285s/290s), and teardown grace (15s -> observationMs) had not been scaled together for Windows cold PowerShell ACL latency, and AgY Claude Opus 5.5 delta review caught the inverted CLI/watchdog bounds and missing post-observation headroom before pushing; (2) PR #1249 required 1 $0 --failed CI rerun on macOS 2/2 due to a pre-existing acquireTick cold tick.guard race (runner-tick.mjs:113), now tracked in tick-guard-init-contention-race-fix-01mb47erpcww0sbpt54fc3mpt3.

### 3. How efficiently did we use tokens?

Supervisor t11b rotated cleanly at 560 transcript lines (0 compactions) into 0%-context visible successor t11n (agy gemini-4-hydrogen-high), which immediately retired t11b and stayed well below rotation cap throughout closeout. Idle PR #1247 CI time was used productively to draft and dual-model approve windows-acl-probe-overhead-reduction-01mb3zxjbjbw13rzakqrdwrqzf (R1-R3, 0 findings) and expand 3 pending parallel-planning briefs. Operator-prompted scratch-script audit uncovered 35 ad-hoc .mjs scripts written across 3 delivery-wiki Supervisor sessions in 1 day (26 read-only review/NDJSON scripts, 6 Herdr Core wave-launch scripts, 1 batch grant script) — minted 2 default-tool briefs and established recurring Q3 scratch-script mining.

### 4. What unexpected problems did we encounter?

1) record-io.mjs verifyWindowsAcl spawns a cold powershell.exe per custody check (~14 spawns per reap(), ~250 per P3 integration subtest), turning 36.8s Linux tests into 19m42s on 4-vCPU Windows CI and starving 15s observation/teardown grace timers (already solved in agent-configuration.mjs via resident Worker); 2) acquireTick (runner-tick.mjs:113) cold tick.guard creation via publishBytes can throw 'Expected a confined regular file' instead of EEXIST under concurrent contenders on Linux/macOS; 3) claude CLI host OAuth hit weekly limit (resolved seamlessly via AgY claude-opus-5-5-high $0 fallback); 4) opengrep-cli binary lives under ~/.cache/aikido-mcp/opengrep-*/opengrep-cli rather than global PATH.

### 5. Which limits are approaching?

Post-Wave-57 check-candidate.mjs on main (26febba1) passes (ok: true, 0 failures) with 7 headroomAlerts: release-train-supervisor at 50/50 files, wiki-delivery-sync at 57/60 files, openspec-delivery at 50/60 files, wiki.mjs at 46,212/50,000 bytes, delivery-wiki/spec.md at 40,505 B (>38,250 B warning, addressed in Wave 58 domain-split-delivery-wiki-spec), release-train-pipeline/spec.md at 39,887 B (>38,250 B), and release-train-supervision/spec.md at 40,479 B (>38,250 B). runbooks/pitfalls.md remains minimal at 7 [external] rules (<=15).

### 6. Which interruptions were unnecessary?

Zero operator Decision Cards were needed during Wave 57 Windows CI remediation, R1-R3 delta reviews, Refinery merges, archives, brief-ship, local WSL2+Windows CLI sync, or hub wiki 1.44.0 runtime upgrade under the active Wave-Train grant.

### 7. How should the plan change?

1) Deleted resolved drift stub wave-drift-9a7573ae909fc3084352 (superseded by P3). 2) Created and dual-model approved windows-acl-probe-overhead-reduction-01mb3zxjbjbw13rzakqrdwrqzf (priority 6, 3fd88b10) to bring resident Windows ACL Worker to record-io.mjs alongside Wave 58's ci-five-minute-shard-ceiling-and-doc-suite-split (priority 5). 3) Expanded rolling-slot-backfill, structured-parallel-companions-and-recipes, and structured-contract-governance briefs with two-pool concurrency, smart Refinery merge order, fanout-weighted wave-plan --explain, idle-CI grooming, and rule-bound post-ship unblocking promotion. 4) Minted tick-guard-init-contention-race-fix, generic-readonly-review-dispatch-cli, and herdr-core-wave-launch-and-batch-grant-cli in later/. 5) Promoting the 4 mutually disjoint dual-approved Wave 58 briefs (ci-five-minute-shard-ceiling, windows-acl-probe-overhead-reduction, domain-split-delivery-wiki-spec, wave-drift-1c9159cc81efac06171d) plus dual-approved handover-and-decision-schemas-from-code & dual-model-brief-review-and-dedupe-gate into next/ for wave-plan selection.

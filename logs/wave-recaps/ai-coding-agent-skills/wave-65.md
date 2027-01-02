# Wave wave-65

## Candidate headroom

Unavailable

Legacy reported events: 1

## Supporting observations (14)

### Q1 speed_critical_path

    hermetic-test-runner-umask-and-coverage-env-01mb3qj8bvhd9ngheywm9d3c6z (finish) J1 planning recovery (#1302) -> charter-v1 -> Phase 2 -> Stage 2 R1/R2 -> PR #1313 -> Archive PR #1314 shipped cleanly; batching gate-capture, PR creation, and check watches saved multiple roundtrips.
    vault-scoped-wiki-records-root-01mb3nwb13v6tyf7k6e977w46p (finish) PR #1315 final run ae862c94 passed 17/17 checks in 5m44s (macOS 1/2 4m53s, macOS 2/2 4m55s, Windows peak 4m29s, Ubuntu 3m13s); Archive PR #1316 passed in 1m05s; Driver Phase 2 + R1/R2 fixes totaled ~40m + 3 Claude Opus 5.6 + 2 mcode MiniMax-M4 reviews.

### Q2 preventable_roundtrips

    explicit-charter-correction-extension-01mb7zxhhsbbv40v78cx5hes5m (planning) prepare-r5.mjs copied r4 policy.target (522fafa2) instead of integrated origin/main (26174fe9), forcing a full R6 round (using retryGrant) because charterObservation enforces request.policy.target === context.target while recovery-custody requires ancestor(policy.integration, target).
    explicit-charter-correction-extension-01mb7zxhhsbbv40v78cx5hes5m (closeout) #1301 shipped (PR #1311 at 66bca558, archive PR #1312 at 079593c4). Friction: (1) Driver checked tasks.md [x] before advance(implementation->review), breaking planning().inputs check until amended back to [ ]; (2) mcode Option A timed out at 180s on 124KB diff (succeeded at 360s); (3) R3 post-rebase claude-opus-5-6 caught R3-1 recoveryBinding?.limit regression in orchestration-core.mjs:387; (4) t13z cwd in -qr1 kept -qr1 as orphan_worktree after ship.

### Q3 token_efficiency

    explicit-charter-correction-extension-01mb7zxhhsbbv40v78cx5hes5m (planning) Always isolate record-recovery dry-runs under $RECORDS_ROOT/.dryrun-* with 0700 dirs, 0600 files, and synthetic ledgerIdentity so real review-ledger/ never collects stray .recovery anchors.

### Q4 unexpected_footguns

    explicit-charter-correction-extension-01mb7zxhhsbbv40v78cx5hes5m (planning) Verified #1302 Ed25519 recovery custody live end-to-end: canonical JSON requires trailing newline and every grant envelope requires spend matching verifySpend(); openspec-sign-pending skips *.done.json drafts cleanly.
    explicit-charter-correction-extension-01mb7zxhhsbbv40v78cx5hes5m (planning) On WSL2, claude 2.1.357 --help asynchronously spawns two reg.exe interop processes (~36-45ms) while exiting in ~39ms; bounded-worker.py runs metadata probes with postLeaderGraceMs=0 and fails fail-closed with surviving-descendants (0/8 attempts).
    explicit-charter-correction-extension-01mb7zxhhsbbv40v78cx5hes5m (planning) In planning recovery (held.phase=planning), brief-continue is blocked and delivery-policy checks reviewAcceptance.reviewProof.statusSha256 === closure.receipt (r5) while assessProposal checks request.policy.target === context.target (r6); salvage a deterministic planning-freeze/approval helper for recovery transitions.
    explicit-charter-correction-extension-01mb7zxhhsbbv40v78cx5hes5m (execution) Post-advance implementation dispatch deadlock in installed openspec-delivery (26174fe9): after 0000000008.json advances planning to implementation (0/3 corrections), deliveryCommand decision dispatch fails with RECOVERY_UNVERIFIED because allowance() demands an implementation cycles grant, candidate(WT) hits node_modules symlink, and state.candidate pins plan SHA before C1 exists.
    post-advance-recovery-dispatch-and-candidate-bind-01mb9mwqpg3wtevqa5mv9d984x (finish) Windows shard 5/12 flaky 15s timeout in wave-train-runner-tick-helpers.mjs:32 pre-work denial (null !== job) on PR 1309; reran failed jobs.
    explicit-charter-correction-extension-01mb7zxhhsbbv40v78cx5hes5m (implementation) Completed #1308 merge/archive/install and #1301 P1 implementation (861573c7, 0 opengrep findings, 0 Hermes added findings); hit context compaction after PR #1309 CI/archive + #1301 P1 launch, rotating to fresh 0%-context supervisor wave-65-r3 per AGENTS.md §9.
    hermetic-test-runner-umask-and-coverage-env-01mb3qj8bvhd9ngheywm9d3c6z (planning) Discovered #1301 amendmentHistory() assumes constant final budget and charter across all entries in a historical charter settlement (e.g. #1289 i1 stepped budget 1->1->2->3 and clauses 3->3->4->4), causing Review identity or input drift on J1 amendment; pivoted #1289 J1 to #1302 operator-recovery and minted follow-up Later brief.
    hermetic-test-runner-umask-and-coverage-env-01mb3qj8bvhd9ngheywm9d3c6z (finish) Quirks observed: install:local default Hermes profile hit conflicting hub registration for autonomous-implementation-review while native client updates succeeded; opengrep CLI required explicit Aikido cache binary path when absent from PATH; mcode lightweight mode expects stdin and strict JSON schema verification.
    vault-scoped-wiki-records-root-01mb3nwb13v6tyf7k6e977w46p (finish) Windows pwsh npm install -g on WSL UNC tarball fails ENOENT unless staged in Windows TEMP first; mcode --output-schema fails exit 4 when inner prompt omits a schema-required field.

## Retrospective

### 1. What determined the critical path?

Wave 65 shipped 5 changes (#1305, #1308, #1301, #1289, #1300) cleanly across 5 Supervisor rotations (r1..r5). On #1300, Phase 2 took ~21m40s, R1+R2 bounded fixes ~18m40s, 3 Claude Opus 5.6 + 2 MiniMax-M4 reviews ~10m total, PR #1315 CI (17/17 checks) 5m44s (critical path macOS 1/2 4m53s & 2/2 4m55s; Windows peak shard 9/12 4m29s; Ubuntu 3m13s), and Archive PR #1316 1m05s. Earlier in Wave 65, #1308 unblocked post-advance recovery, #1301 shipped 4th charter correction, and #1289 resolved hermetic umask/coverage isolation.

### 2. Which round trips were preventable?

Three preventable roundtrips surfaced: (1) #1300 PR #1315 failed macOS 1/2 once because tests/xdg-records.test.mjs:206 passed fixture.home on darwin where /home is a system symlink (WIKI_SYMLINK); (2) run-readonly-review.mjs --client claude --host-auth exited 1 on Linux worktree route, falling back to inline node -e static zero-tool claude -p + mcode Option A prompt builders repeated across #1301/#1289/#1300 (prime candidate to salvage into a first-class CLI route in run-readonly-review.mjs); (3) rebasing #1300 after #1302/#1289 shifted AGENTS.md chain +96 B (to 24,526 B > 24,430 B) and shifted tests/delivery-operations-supervisor.test.mjs lines 846-851 -> 847-852, requiring a charter-v1 rebase block + 96 B cut. Earlier #1301 also hit tasks.md [x] checked pre-advance and Windows shard 5/12 15s flake on #1308.

### 3. How efficiently did we use tokens?

Wave 65 rotated proactively across 5 visible Herdr Core agy panes (r1..r5) on compaction without losing continuity thanks to incremental retro-note capture. Static zero-tool claude -p (3 rounds: $1.08 + $1.26 + $1.03 on host OAuth) + mcode Option A (2 rounds, ~75k & ~92k tokens) caught 7 real defects in R1 and 1 Low + 1 Git-vault check in R2. Consolidating static zero-tool + mcode Option A prompt generation into run-readonly-review.mjs will eliminate repeated ad-hoc node -e scripting tokens.

### 4. What unexpected problems did we encounter?

1) macOS /home symlink breaking synthetic fixture.home test paths under assertUnlinkedPath; 2) pwsh.exe npm install -g failing ENOENT on C:\wsl.localhost\ UNC tarballs unless staged in $env:TEMP; 3) mcode --output-schema failing exit 4 when inner prompt text omits a required schema property; 4) install-local-skills.mjs default Hermes profile conflict on existing .hub registrations; 5) WSL2 claude --help async reg.exe descendant exit quirk (fixed by #1305); 6) #1301 amendmentHistory() assuming constant budget/clauses across historical stepped rounds (pivoted #1289 J1 to #1302 recovery).

### 5. Which limits are approaching?

check:candidate on main (9d61af38/7a852e05) passes (ok: true) with 18 advisory headroom alerts: wiki-delivery-sync 58/60 files, release-train-supervisor 50/50 files, scripts approaching 50 KB (operator-recovery.mjs 47,533 B, review-spend.mjs 47,411 B, wiki.mjs 47,072 B, wiki-help.mjs 47,054 B, scaffold.mjs 46,140 B), specs > 38.25 KB (release-train-supervision 42,076 B, external-contribution-intake 41,526 B, delivery-wiki 41,502 B, contained-independent-review 41,487 B, release-train-pipeline 40,499 B), README.md 15,722 B, test-shard.mjs 927 L, win32 2/12 205,059 ms, and AGENTS.md chain cut to 24,419 B (near 24,576 B warn). Already tracked by modernize-candidate-guardrails-and-modularity-caps-01mb844gja5qkre9c7g5cxy4r7 in briefs/next/. runbooks/pitfalls.md stays at 7 [external] rules (<= 15).

### 6. Which interruptions were unnecessary?

Zero unnecessary operator interruptions across Wave 65 rotations r1..r5 under Wave-Train grant (auto_approve: true): #1301/#1289/#1300 executed planning recovery, charter-v1 checks, Phase 2, Stage 2 R1-R3 + mcode second opinions, PR CI fixes, merges, archives, and CLI syncs autonomously.

### 7. How should the plan change?

Shipped 5 changes (#1305, #1308, #1301, #1289, #1300) and updated @grewety/delivery-wiki@1.51.0 across WSL2 & Windows. Next: refresh wave-plan across eligible briefs/next/ (herdr-core-wave-launch-and-batch-grant-cli, delivery-wiki-train-pause-resume, modernize-candidate-guardrails-and-modularity-caps, portable-harness-capability-registry, rolling-slot-backfill-and-companion-batching, etc.) and mint/deduplicate any untracked Wave 65 friction (static zero-tool + mcode Option A integration in run-readonly-review.mjs, pwsh $env:TEMP cli-install helper) into briefs/later/ without inventing synthetic thresholds.

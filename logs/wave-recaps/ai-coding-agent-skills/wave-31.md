# Wave wave-31

## Retrospective

### 1. What determined the critical path?

Wave-31 shipped Wave B (deterministic-wave-train-runner-and-pipeline-schema-01maw39fv09gq6szyxb4tv5mg7, #1114) across PR #1115 and archive PR #1116 (main 0a91edcc). Implementation + 6 Opus 5.6 rounds + Stage-2 Neon review took ~1h40m; hosted CI on PR #1115 d20050e8 had a severe outlier on Verify skills (blacksmith-4vcpu-windows-2025 (3/6)) at 19m52s (19m25s step test:shard) versus 2m18s-5m16s on the other 5 Windows shards and 2m17s on Ubuntu.

### 2. Which round trips were preventable?

PR #1115 run 52176270427 failed on Ubuntu because agent-adapters.mjs execute() hit child stdin EPIPE on a fast-exiting process and also used pipe stdin when input was empty; fixing !hasInput -> stdin ignore + ignoring EPIPE + Linux 1 MiB regression test in d20050e8 cleared all 11 CI checks on PR #1115 and PR #1116 (36s docs/OpenSpec CI).

### 3. How efficiently did we use tokens?

Supervisor session context compacted mid-wave due to long interactive troubleshooting and user Q&A turns, triggering mandatory wave-closeout rotation to a fresh 0%-context session. Incremental $WAVE_DIR/retrospective-notes.jsonl capture + --mid-wave rotation flush is planned in ci-speedup-pr-resolution-and-retro-capture-01mawsv14ph4212fvp9jdn9zz1.

### 4. What unexpected problems did we encounter?

(1) agent-adapters execute() treated broken stdin pipe EPIPE as a process failure when a child exited cleanly before draining input. (2) Windows shard 3/6 took 19m52s on Blacksmith CI (7x slower than shard 1/6 at 2m40s). (3) Shared VAULT_STATE writes require --commit on a clean wiki worktree via native pwsh.exe.

### 5. Which limits are approaching?

Existing check-candidate headroomAlerts at 86a1c02c/0a91edcc remain openspec-delivery (47/60 files), wiki-delivery-sync (50/60 files), contained-independent-review/spec.md (41851/38250 warning), and openspec-integration/spec.md (38778/38250 warning); release-train-supervisor has zero headroomAlerts (39 files). pitfalls.md stays at 7/15 active external rules.

### 6. Which interruptions were unnecessary?

Operator asked whether PR review comment replies/thread resolution fall under zero-touch approval and whether mid-wave rotations lose retrospective notes. Clarified explicit zero-touch PR thread resolution in runbooks/supervisor-dispatch.md and projects/ai-coding-agent-skills/PROJECT.md, added CI job/shard timing audit to §8 Q1, and captured follow-up work in ci-speedup-pr-resolution-and-retro-capture-01mawsv14ph4212fvp9jdn9zz1.

### 7. How should the plan change?

Wave B (deterministic-wave-train-runner-and-pipeline-schema-01maw39fv09gq6szyxb4tv5mg7) shipped (#1115, #1116). Minted ci-speedup-pr-resolution-and-retro-capture-01mawsv14ph4212fvp9jdn9zz1 (priority 10) for self-improvement-loop.md CI speedup check, explicit wave-train.md zero-touch PR thread resolution, Windows shard 3/6 rebalancing, and mid-wave retrospective-notes.jsonl capture; promoted alongside Wave C bounded-triage-recovery-and-between-wave-update-01maw39n21q3j2zaxmnsf68tbr (priority 15) into briefs/next/.

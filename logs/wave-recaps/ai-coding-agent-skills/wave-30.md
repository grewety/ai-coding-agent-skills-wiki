# Wave wave-30

## Retrospective

### 1. What determined the critical path?

Wave-30 shipped Wave A (vault-git-lock-and-target-hosted-bus-01maw39axn5ky5dvnqe7g5ce89, #1111) across PR #1112 and archive PR #1113 (main f673da4c), followed by live Pages parity (264/264), local skill sync (claude-code/codex/agy), and managed wiki runtime upgrade to 1.39.14. The critical path was driven by four independent review rounds (Opus 5.6 R1-R4 + Stage-2 Neon second opinion) plus one Windows CI shard 3/6 repro-and-fix cycle (5m03s worst shard on PR #1112, 27s archive CI on PR #1113).

### 2. Which round trips were preventable?

Windows shard 3/6 failed on initial PR #1112 because net.Socket({ fd: 3 }) inside a worker_threads Worker stalls on Windows named pipes; reproducing locally with native Windows Node 26.13.0 isolated the root cause in seconds and switching wave-live.mjs to a bounded execFileSync --live-pipe probe cleared all 11 CI checks on the next push. Running dual-family Opus R1 + Neon second opinion caught 3 blocking wiki-bus drain/replay defects and 11 low/edge-case defects locally before merge.

### 3. How efficiently did we use tokens?

Splitting Stage-2 Neon second-opinion review into two inline-only packets (48 KB wiki-delivery-sync and 74 KB release-train-supervisor, prohibiting tool-call loops) cut Neon from >240s interrupted tool-call loops to clean completion. Driver phase execution ran end-to-end in a single retained Codex session (t4d) with disk-backed instructions and handover files.

### 4. What unexpected problems did we encounter?

(1) net.Socket({ fd: 3 }) in Node Worker threads buffers/stalls on Windows stdio[3] pipes; replacing it with a bounded execFileSync --live-pipe child probe resolved Windows, Linux, and macOS deterministically. (2) handover-write.mjs --read-decision requires a committed planCommit/planDigest and rejects future issued_at timestamps or unsupported grant keys. (3) Unanchored 'sk-' secret regexes rejected ordinary words like 'task-runner'. (4) prs frontmatter must be a scalar string ("1112, 1113") rather than a YAML sequence.

### 5. Which limits are approaching?

No new headroomAlerts added at f673da4c: wiki-delivery-sync/scripts/scaffold.mjs dropped below the 46 KB warning cap, wiki-delivery-sync sits at 50/60 files, release-train-supervisor stays well under 50 files, and wiki-delivery-sync SKILL.md stays under its packaging char cap. pitfalls.md remains at 7/15 active external rules.

### 6. Which interruptions were unnecessary?

Zero human interruptions occurred during Wave-30; charter-v1 R2 approval (approve-and-run), review fix turns, Windows CI diagnosis, PR merges, archive, local skill sync, and wiki runtime upgrade all executed autonomously within the Wave-Train grant.

### 7. How should the plan change?

Wave A (vault-git-lock-and-target-hosted-bus) shipped and unblocked Wave B (deterministic-wave-train-runner-and-pipeline-schema-01maw39fv09gq6szyxb4tv5mg7), which is promoted to briefs/next/ for Wave-31. Waves C and D remain sequenced in briefs/later/ behind Wave B.

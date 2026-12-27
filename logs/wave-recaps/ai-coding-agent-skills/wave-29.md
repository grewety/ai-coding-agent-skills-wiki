# Wave wave-29

## Retrospective

### 1. What determined the critical path?

Wave-29 shipped all 3 parallel changes (#1104, #1105, #1103) across PRs #1106, #1108, #1107, #1109, and batched archive PR #1110. #1105 (PR #1107) calibrated Blacksmith Windows 6-shard weights from live CI timings using a CP-SAT solver, cutting worst-shard wall time on PR #1107 to 4m45s (2m27s-3m26s across shards 1/6, 2/6, 3/6, 5/6, 6/6) down from Wave-28's 6m35s-6m54s (592.8s test time), and batching #1103 + #1105 into single archive PR #1110 completed archive CI in 1m10s.

### 2. Which round trips were preventable?

Batching #1105 and #1103 into one combined Archive PR (#1110) saved an entire CI run, Opus archive review, and merge cycle. Local pre-PR checks (check-candidate, opengrep, and affected node --test suites) kept every PR CI-clean on initial push; only PR #1109 required one serialized rebase after #1107 landed first on main.

### 3. How efficiently did we use tokens?

Running #1104, #1105, and #1103 in parallel with OV3=0 disjoint scopes overlapped planning, coding, and reviews across 3 changes cleanly. Passing inline exact-head diffs + --allowedTools kept independent reviews single-turn. Context compaction occurred late in closeout, triggering immediate proactive rotation to a fresh 0%-context Wave-30 Supervisor pane rather than continuing on compacted context.

### 4. What unexpected problems did we encounter?

Two minor closeout rough edges: (1) raw git worktree add lacked linked node_modules (scripts/worktree-lifecycle.mjs create --link-node-modules resolved Archive requires yaml); (2) reconcile --online reported a transient GitHub pulls query fallback while main_ci checks and gh PR/run CLI commands succeeded cleanly.

### 5. Which limits are approaching?

Critical Wave-28 spec caps were cleared by #1104: delivery-wiki/spec.md dropped to 29,187 B (partner delivery-wiki-readiness/spec.md 15,136 B) and release-train-supervision/spec.md dropped to 31,646 B (partner release-train-driver-runtime/spec.md 13,155 B), all under 38,250 B. Remaining check-candidate headroomAlerts on 104feea2: contained-independent-review/spec.md (41,851/45,000 B), openspec-integration/spec.md (38,778/45,000 B), wiki-delivery-sync/scripts/scaffold.mjs (46,276/50,000 B), openspec-delivery (47/60 files), wiki-delivery-sync (48/60 files). pitfalls.md sits at 7/15 active rules.

### 6. Which interruptions were unnecessary?

Zero governance Decision Cards blocked Wave-29 delivery (#1104, #1105, #1103 executed hands-free); the only operator interaction was the design discussion on per-agent/per-model effort routing, which folded cleanly into Wave C and wiki later brief agent-model-effort-best-fit-guide-01maw7z3pvv4h256y3k9ykpcna.

### 7. How should the plan change?

All 3 Wave-29 changes shipped and unblocked Wave A (vault-git-lock-and-target-hosted-bus-01maw39axn5ky5dvnqe7g5ce89), which is promoted with priority 10 and concrete verified scope_paths to briefs/next/ for Wave-30. Waves B-D remain ordered behind Wave A in briefs/later/, and agent-model-effort-best-fit-guide stays in projects/wiki/briefs/later/. No synthetic split brief is needed for contained-independent-review or openspec-integration because Waves A-D use scope_specs: none.

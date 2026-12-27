# Wave wave-22

## Retrospective

### 1. What determined the critical path?

Wave 22 shipped 2 parallel changes (#1075 wave-drift-265cb3573c9dd67cf893-01maqtbb000jn6qb608dq4m18y and #1076 upstream-framework-recap-auto-relay-01mas0jcf5yn5e5pgqg8q9yvst; PRs #1077, #1078, and archive #1079) end-to-end in ~52m (Phase 1 parallel 2m24s/3m13s, charter-v1 parallel 1m01s/52s, Phase 2 parallel 3m36s/7m30s, Opus+Neon R1+R2 4m, PR #1077 CI + Publish skills + Pages parity 8m, rebase + PR #1078 tests/release-notes.test.mjs CI fix + rerun + Publish skills + Pages parity 15m, combined archive PR #1079 2m, local skill sync + wiki 1.39.8 upgrade + brief-ship 3m).

### 2. Which round trips were preventable?

Four preventable roundtrips occurred: (1) tests/release-notes.test.mjs was omitted from release-train-supervisor openspec-mechanical-companions in root AGENTS.md, so bumping release-train-supervisor 1.31.4->1.31.5 and delivery-operations 1.49.7->1.49.8 on rebase failed 3 CI shards before adding a 1-commit pin sync (a53c0b88, ~6m CI rerun); (2) Supervisor shell invoked Windows npm.cmd during post-rebase build until the Linux nvm Node bin directory was prepended to PATH; (3) hc send --if idle failed once because Herdr Core marks finished turns as status 'done' rather than 'idle'; (4) goalSnapshot() failed on skip_specs: true change #1075, requiring proposal SHA-256 fallback for supervisor-decision.json.

### 3. How efficiently did we use tokens?

Ran #1075 and #1076 in parallel disjoint worktrees with pre-enumerated mechanical companions, used Stage 2 Neon diff-only packets (<39 KB) with zero tool calls, batched both shipped changes into one combined archive PR (#1079), closed stale predecessor Supervisor pane t30 on startup, and retired Driver panes t33/t34 immediately after their merges.

### 4. What unexpected problems did we encounter?

Four observations: (1) release-train-supervisor openspec-mechanical-companions in root AGENTS.md omits tests/release-notes.test.mjs even though tests/release-notes.test.mjs:45-46 pins release-train-supervisor and delivery-operations versions; (2) Herdr Core marks idle post-turn agents as status 'done' so hc send --if idle rejects; (3) worktree-lifecycle.mjs retire requires --force-branch after squash merges; (4) node scripts/wiki.mjs reconcile --online reported GitHub query unavailable when gh api succeeded offline/authenticated.

### 5. Which limits are approaching?

openspec/specs/release-train-supervision/spec.md grew to 38,317 B after Wave 22 promotion (newly crossing the 38,250 B specWarnBytes threshold, though below the 45,000 B cap). Standing check-candidate headroom alerts remain openspec-delivery (47/60 files), wiki-delivery-sync (48/60 files), contained-independent-review (41,851 B), and openspec-integration (38,778 B). skills/delivery-operations/AGENTS.md chain stayed untouched at 24,568 / 24,576 B; runbooks/pitfalls.md remains at 7/15 [external] rules.

### 6. Which interruptions were unnecessary?

Zero operator interruptions across the entire Wave 22 lifecycle (#1075, #1076, parallel Phase 1/2, charter-v1 auto-continuations, Opus+Neon R1/R2/R3, OpenGrep SAST, PRs #1077/#1078/#1079, 255/255 live Pages parity on both releases, local skill sync, wiki 1.39.8 upgrade, and brief-ship).

### 7. How should the plan change?

Next lane holds wave-drift-514ccca1ad47228c4b3b-01maqtbb00wzsqsckqk5a17nep (whose prerequisite wave-drift-265cb3573c9dd67cf893-01maqtbb000jn6qb608dq4m18y shipped in Wave 22). Also consider adding tests/release-notes.test.mjs to release-train-supervisor openspec-mechanical-companions (and evaluating release-train-supervision spec headroom >38,250 B) if eligible, then rotate cleanly to Wave 23 Supervisor (waves_remaining: 4, deadline 2026-12-27T10:29:00.000Z).

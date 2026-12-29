# Wave wave-47

## Retrospective

### 1. What determined the critical path?

Wave-47 ran 2 disjoint changes in ai-coding-agent-skills concurrently: (1) rebalance-windows-runner-test-shards-01mazrtpbr3sdn2zwye87d58z8 (#1188, PR #1191 merged 1f388d91 in ~8m43s CI), and (2) wave-cli-error-01mawz4s00qwtxr4t2smdcnz37 (#1189, PR #1190 rebased onto 1f388d91 and merged 8aedaa68), followed by combined Archive PR #1192 (3db1f6c5, 33s). Measured Blacksmith Windows CI peak dropped from 904s (15m04s) to 492s (8m12s) on PR #1191 (run 52449749782: 6/12 492s, 4/12 460s, 7/12 433s, 8/12 420s, 5/12 416s, 9/12 396s, 1/12 337s, 12/12 322s, 11/12 298s, 3/12 240s, 2/12 221s, 10/12 191s) and 618s (10m18s) on rebased PR #1190 (run 52451185193: 6/12 618s vs 904s baseline).

### 2. Which round trips were preventable?

Four preventable roundtrips occurred: (1) #1188 Phase 1 initially proposed 4 new *-split.test.mjs files under skip_specs: true, requiring 4 charter-v1 rounds to align with the 12-file native-test-scheduling spec, windowsAnchors, and replay pins; (2) scripts/run-readonly-review.mjs --client claude --host-auth exited 1 (Review read roots overlap the operator's private profiles) before falling back to direct claude -p; (3) gh pr checks --watch after PR #1190 force-push exited early after sleep 12 before Verify skills registered; (4) brief-ship / brief-move from WSL2 required manual git mv + edit_file, hitting wiki-check scalar prs and shipped-stamp rules once before passing.

### 3. How efficiently did we use tokens?

Wave-47 Supervisor t89 retired Wave-46 pane t88 on boot while preserving t6n and t6k, kept tests/delivery-operations-wave-train.mjs line 541 conflict-free across parallel Drivers, combined both shipped changes into one Archive PR #1192, ran Claude Opus 5.6 + Gemini 4 Neon Medium Stage-2 reviews, fixed the corroborated #1189 --update --purge Low finding before push, and verified install-local-skills.mjs live (9 packages updated across claude-code, codex, agy).

### 4. What unexpected problems did we encounter?

(1) scripts/run-readonly-review.mjs --client claude --host-auth rejected the host environment with Review read roots overlap the operator's private profiles; (2) worktree-lifecycle.mjs retire requires --force-branch after squash merges; (3) gh pr checks --watch exits immediately if invoked before workflow runs register (~12-20s after push); (4) wiki-check enforces scalar prs strings and shipped_commit + receipt_sha256 on shipped briefs.

### 5. Which limits are approaching?

check-candidate.mjs on 3db1f6c5 passed with 0 failures (failures: []). wiki-delivery-sync stays at 55/60 files (1.42.1), openspec-delivery 49/60, release-train-supervisor 45/50, README.md 15,153/15,200 B, and openspec/specs/release-train-supervision/spec.md at 38,245/38,250 B (5 B below warn threshold — relevant for global-pipeline-policy-and-templates). Pre-existing 4 headroomAlerts unchanged; runbooks/pitfalls.md stays at 7/15 active rules.

### 6. Which interruptions were unnecessary?

Zero Decision Cards were emitted in Wave-47; all frozen plans, Stage-2 reviews, Low-finding fixes, parallel rebase, PR merges, combined archive, and local skills update ran autonomously under Zero-Touch Wave-Train authority.

### 7. How should the plan change?

Promote global-pipeline-policy-and-templates-01maymkvjewth6ak0v2q88q00b (P15, loop-improvement, depends_on Wave-45 shipped) from briefs/later/ to briefs/next/ for Wave-48 planning (flagging release-train-supervision/spec.md 38,245/38,250 B headroom for Phase 1 splitting/modularization), and retain any new friction stub in later/ for triage.

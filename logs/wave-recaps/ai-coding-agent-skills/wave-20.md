# Wave wave-20

## Retrospective

### 1. What determined the critical path?

Wave 20 shipped agy-inline-review-and-archive-link-rewrite-01mat1ab7v5ksj2mmmr4dzbm7f (#1069, PRs #1070/#1071) end-to-end in ~40m (Phase 1 3m10s, charter-v1 55s, Phase 2 7m55s, Opus R1 1m09s + AgY Neon R1 3m17s, R1 fix turn 3m21s, Opus R2 33s + exact-head tests 1m46s, PR #1070 CI 5m38s, Publish skills 1m20s + Pages parity 14s, archive PR #1071 ~2m30s, local skill sync + wiki 1.39.6 runtime upgrade + brief-ship ~2m). Paired Opus 5.6 R1 + Neon R1 caught 2 Medium + 2 Low issues in one pass before PR creation, eliminating any PR re-push cycle.

### 2. Which round trips were preventable?

Zero CI or PR re-push roundtrips. One bounded R1->R2 fix cycle (3m21s) resolved active-directory precedence in archiveBriefLinks and added committed/rollback/race/symlink-dir regression coverage before pushing PR #1070.

### 3. How efficiently did we use tokens?

Ran agy-inline-review-and-archive-link-rewrite-01mat1ab7v5ksj2mmmr4dzbm7f sequentially with full scope_paths and mechanical companions enumerated upfront. Closed retired predecessor Supervisor pane t2w on startup and retired Driver pane t2z immediately after PR #1070 merged.

### 4. What unexpected problems did we encounter?

Three operational observations: (1) gh.exe on WSL2 PATH hung when called directly while Linux /usr/bin/gh succeeded cleanly; (2) initial agy-readonly-settings.json missing toolPermission: strict initialized agy in always-proceed mode (though toolSteps remained 0 via prompt constraint) — updated to strict settings; (3) install-local-skills.mjs --update continues to require excluding Hermes (--client claude-code --client codex --client agy --client grok) due to the standing external Hermes Hub conflict on autonomous-implementation-review.

### 5. Which limits are approaching?

Standing check-candidate headroom warnings remain the 4 baseline items (openspec-delivery 47/60 files, wiki-delivery-sync 48/60 files, contained-independent-review 41,851 B, openspec-integration 38,778 B). wiki-markdown.mjs (20,771 B) and wiki-briefs.mjs (43,474 B) remain comfortably below 46,000 B warn; delivery-operations/AGENTS.md chain stayed untouched at 24,568 / 24,576 B; runbooks/pitfalls.md remains at 7/15 [external] rules.

### 6. Which interruptions were unnecessary?

Zero operator interruptions across the entire Wave 20 lifecycle (issue #1069, charter-v1 auto-continuation, Opus+Neon R1, R1 fix + Opus R2, OpenGrep SAST, PR #1070, 255/255 live Pages parity, archive PR #1071, local skill sync, wiki 1.39.6 upgrade, and brief-ship). Post-publication notice recorded for keyboard-delivery-wiki Supervisor to upgrade to wiki-delivery-sync 1.39.6 and release-train-supervisor 1.31.3.

### 7. How should the plan change?

Next lane is currently empty. Two eligible pre-existing briefs sit in later/: wave-cli-error-01maqtbb00rknyg850n0fz0dk8 (track: loop-improvement, priority 7; add depends_on: none and verify/reconcile closeout.md against shipped Wave 19/20 edits before promotion) and upstream-framework-recap-auto-relay-01mas0jcf5yn5e5pgqg8q9yvst (priority 10). Under auto_promote: true with 4 waves and ~49m remaining before deadline, promote wave-cli-error-01maqtbb00rknyg850n0fz0dk8 to next/ after verifying its scope.

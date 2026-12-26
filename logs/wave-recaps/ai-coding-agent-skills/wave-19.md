# Wave wave-19

## Retrospective

### 1. What determined the critical path?

Wave 19 shipped wave-drift-a2a3c1cb42d68dfac9c8-01maqtbb00x0tkmx42vwa5ptss (#1066, PRs #1067/#1068) end-to-end in ~34m (Phase 1 2m49s + reconciliation 23s, charter-v1 47s, Phase 2 6m52s, Opus R1 47s + Neon R1 49s, PR #1067 CI 5m25s, Publish skills + archive PR #1068 ~2m30s, wiki 1.39.5 upgrade + brief-ship ~1m). Paired Opus 5.6 + AgY Neon R1 both approved with 0 findings, avoiding an R2 roundtrip.

### 2. Which round trips were preventable?

One 23s Phase 1 roundtrip occurred because tests/delivery-operations-workflows.mjs asserted the exact sorted key set of templates/change-brief.md and was not pre-listed in phase1-brief.md scope_paths. Adding exact template-key test files upfront eliminates that Phase 1 stop.

### 3. How efficiently did we use tokens?

Sequenced wave-drift ahead of agy-inline-review-and-archive-link-rewrite-01mat1ab7v5ksj2mmmr4dzbm7f because both edit wiki-delivery-sync/SKILL.md and scaffold.mjs, avoiding parallel SKILL.md/test rebase and re-review thrash. Closed retired t2m on startup and retired t2x immediately after PR #1068 merged.

### 4. What unexpected problems did we encounter?

Three environment quirks observed: (1) npm without nvm Node v24 bin prepended to PATH fell back to Windows npm.exe/CMD.EXE on WSL2, breaking npm run validate:openspec inside UNC worktrees (using node scripts/... directly or prepending nvm bin fixes it); (2) install-local-skills.mjs --update still fails on the standing external Hermes Hub conflict for autonomous-implementation-review, so --client claude-code --client codex --client agy --client grok --update updated the 9 packages across Claude/Codex/AGY/Grok cleanly; (3) opengrep-cli sits under ~/.cache/aikido-mcp/opengrep-1.32.0/ rather than PATH.

### 5. Which limits are approaching?

Standing check-candidate warnings remain 4 (openspec-delivery 47/60 files, wiki-delivery-sync 48/60 files, contained-independent-review 41,851 B, openspec-integration 38,778 B). wiki-wave-recap.mjs (42,264 B) and wiki-issue-intake.mjs (43,216 B) remain comfortably below 46,000 B warn; delivery-operations/AGENTS.md chain stayed untouched at 24,568 / 24,576 B; runbooks/pitfalls.md stays at 7/15 [external] rules.

### 6. Which interruptions were unnecessary?

Zero operator interruptions across the entire Wave 19 lifecycle (issue #1066, charter-v1 auto-continuation, Opus+Neon R1, OpenGrep SAST, PR #1067, 255/255 live Pages parity, archive PR #1068, wiki 1.39.5 upgrade, and brief-ship).

### 7. How should the plan change?

Wave 20 next/: agy-inline-review-and-archive-link-rewrite-01mat1ab7v5ksj2mmmr4dzbm7f (update scope_paths upfront to include wiki-briefs.mjs, wiki-markdown.mjs, SKILL.md, scaffold.mjs, and affected delivery-operations tests before claiming). Later queue holds wave-cli-error-01maqtbb00rknyg850n0fz0dk8 (priority 7, also touches wiki-delivery-sync) and upstream-framework-recap-auto-relay-01mas0jcf5yn5e5pgqg8q9yvst (priority 10).

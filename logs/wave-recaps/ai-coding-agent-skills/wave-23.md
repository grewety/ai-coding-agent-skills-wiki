# Wave wave-23

## Retrospective

### 1. What determined the critical path?

Wave 23 shipped 2 parallel changes (#1080 wave-drift-6b7ec6a273727646c4b6-01matcr2000j87nbxg77xxxw8w and #1081 wave-drift-514ccca1ad47228c4b3b-01maqtbb00wzsqsckqk5a17nep; PRs #1082, #1083, combined archive #1084) end-to-end in ~51m (Phase 1 parallel ~6m, charter-v1 parallel 32s/48s, Phase 2 parallel ~8m, Opus+Neon R1+fix ~6m, PR #1082 CI + merge ~6m, #1081 rebase + gates + PR #1083 CI + Publish skills + 255/255 Pages parity ~14m, archive PR #1084 + Opus review + local skill sync + wiki 1.39.9 upgrade + brief-ship ~6m).

### 2. Which round trips were preventable?

Three preventable roundtrips occurred: (1) #1081 Driver t37 paused at Phase 1 OpenSpec 2.4.2 legacy-artifacts preflight (tracked .windsurf/workflows/openspec-*.md) until unblocked by host-verified readiness (~2m); (2) #1080 dropped 'only' from the requirement body in specs/release-train-supervision/spec.md, failing archive_projection in check-candidate before a 1-turn fix (~3m); (3) Supervisor node --test hung on inherited pipe without setsid -w and < /dev/null (~4m before restart).

### 3. How efficiently did we use tokens?

Ran #1080 and #1081 in parallel disjoint worktrees, kept #1080 free of skills/** edits so only #1081 bumped 1.39.9/1.49.9 (zero companion rebase conflicts), sequenced PR #1083 behind PR #1082 merge (avoiding a stale-base CI run), verified Neon Stage 2's false-positive --shipped-commit flag finding against wiki-help.mjs:269/wiki.mjs:300 locally, batched both changes into archive PR #1084, retired t32 on startup, and retired Driver panes t36/t37 immediately after merges.

### 4. What unexpected problems did we encounter?

Four observations: (1) npm run install:local -- --update without --client selectors failed on a pre-existing Hermes hub conflict for autonomous-implementation-review, requiring explicit --user-home $HOME --client selectors; (2) node --test on delivery-operations suites hung under Supervisor bash until wrapped with setsid -w ... < /dev/null; (3) build-docs-site.mjs is a library imported by build-distribution.mjs (--out); (4) node scripts/wiki.mjs reconcile --online still reported GitHub query unavailable while direct gh api succeeded.

### 5. Which limits are approaching?

After Wave 23 archive (1eb0f75e), openspec/specs/release-train-supervision/spec.md grew from 38,317 B to 39,046 B (above 38,250 B warn, 5,954 B below 45,000 B cap), while openspec/specs/delivery-wiki/spec.md stayed below warn (36,489 -> 38,110 B). Standing alerts remain openspec-delivery (47/60 files), wiki-delivery-sync (48/60 files), contained-independent-review (41,851 B), and openspec-integration (38,778 B). skills/delivery-operations/AGENTS.md chain stayed untouched at 24,568 / 24,576 B; runbooks/pitfalls.md remains at 7/15 [external] rules.

### 6. Which interruptions were unnecessary?

Zero operator interruptions across the entire Wave 23 lifecycle (#1080, #1081, parallel Phase 1/2, charter-v1 auto-continuations, Opus+Neon R1, OpenGrep SAST, PRs #1082/#1083/#1084, 255/255 live Pages parity, local skill sync, wiki 1.39.9 upgrade, and brief-ship).

### 7. How should the plan change?

Inspect Wave 23 drift audit results alongside the two open delivery-wiki briefs in briefs/later/ (wave-drift-005a506884c9c260c871-01matcr2002f5vqybpwn4gza0h and wave-drift-ad8cef057eb8fed6495f-01matcr200gyya4jascwwf4e50), promote/consolidate eligible real work into briefs/next/, and rotate cleanly to Wave 24 Supervisor (waves_remaining: 3, deadline 2026-12-27T10:29:00.000Z) if eligible briefs remain.

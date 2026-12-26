# Wave wave-14

## Retrospective

### 1. What determined the critical path?

Wave 14 started at handoff (both #1042 PR #1044 and #1043 finish-ready). Critical path was #1042 test-shard CI fix (11m), PR #1044 CI settle + Publish skills rerun after transient maintenance.lock flake + 253/253 Pages parity + archive PR #1045 (17m), then parallel #1043 rebase onto c0d810b0 + Opus R4/R5 + dispatch.md Low fix + PR #1046 CI settle + Publish skills + 253/253 Pages parity + archive PR #1047 (16m), followed by install:local (--client codex agy claude-code) + wiki 1.39.0 runtime upgrade + 79/79 wiki tests (5m).

### 2. Which round trips were preventable?

Four preventable roundtrips occurred: (1) #1042 tests/delivery-operations-briefs.test.mjs imported tests/delivery-operations-wave-train.mjs violating tests/test-shard.test.mjs:1063 across CI shards; (2) Publish skills (51940729433) failed 1/1892 tests on a transient vault/.git/objects/maintenance.lock ENOENT race requiring a CI rerun; (3) #1043 needed one post-rebase Codex turn to document the ciPath POSIX allowlist in dispatch.md; (4) pr-watch --settle-all waited on Aikido Security: check code absent from ruleset 26268609, and delivery-wiki.mjs ran stale dist throwing Ambiguous runtime ownership until invoked via skills/.../wiki.mjs.

### 3. How efficiently did we use tokens?

Kicked off WT2 rebase onto c0d810b0 in parallel with WT1 Publish skills and Pages parity verification, saving a full sequential phase window. Closed predecessor panes t1q, t1y, and t1z promptly after verification. Used direct read-only Claude Opus 5.6 + local opengrep-cli SAST (114 rules, 0 findings).

### 4. What unexpected problems did we encounter?

Three runtime/tooling footguns surfaced: (1) packages/delivery-wiki-cli/dist/ was stale after #1042 so bin/delivery-wiki.mjs reported Ambiguous runtime ownership while skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs upgrade succeeded with 0 conflicts; (2) npm run install:local -- --update blocked on pre-existing Hermes well-known hub registration for autonomous-implementation-review until scoped with --client codex --client agy --client claude-code; (3) pr1044-watch.json listed Aikido Security: check code even though repo ruleset 26268609 only enforces verify.

### 5. Which limits are approaching?

Real headroom alerts persist from prior wave: session-rotation.mjs (49,422 / 50,000 B) and tests/delivery-operations.test.mjs (>131,072 B review export cap), both already targeted by session-rotation-and-delivery-test-split in briefs/next/. runbooks/pitfalls.md remains at 7/15 active [external] rules.

### 6. Which interruptions were unnecessary?

Paused only once at Wave 14 start for Decision Card A (carrying hold on finish publication authority), after which operator granted zero-touch authority for 10 waves (+5h deadline 2026-12-27T00:26:00Z). Zero interruptions thereafter.

### 7. How should the plan change?

Shipped #1042 (PRs #1044/#1045, c0d810b0) and #1043 (PRs #1046/#1047, 32e2cce0), verified 253/253 GitHub Pages parity twice, upgraded managed wiki runtime to 1.39.0 (_meta/baseline/17.json, 79/79 tests passing), updated local codex/agy/claude-code skills, retained 4 queued briefs in next/ (Wave 15 pair: session-rotation-and-delivery-test-split + two-stage-second-opinion-review-and-agy-stream-json) and upstream-framework-recap-auto-relay in later/, and minted a brief for git maintenance.auto=false CI flake + delivery-wiki-cli dist sync.

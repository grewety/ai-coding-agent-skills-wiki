# Wave wave-62

## Retrospective

### 1. What determined the critical path?

Wave 62 shipped both parallel changes (#1280 PR #1283/#1285 304950df/1ec73c75, #1281 PR #1284/#1286 b23c6fae/2d8b744c) with clean parallel_companions union-merge rebase. PR #1283 CI passed 17/17 checks in 5m20s (max Windows shard 4m19s, macOS 4m40s); PR #1284 CI run 52984248478 hit 302s on macOS 1/2 (review-incremental 143s + review-candidate 117s + operator-workflow 66s + review-direct-runtime 59s) and 301s on Windows 9/12, while rebased run 52986395235 passed all 15 shards <= 300s (max Windows 4m37s, macOS 2/2 3m05s).

### 2. Which round trips were preventable?

(1) Running all tests in one pwsh.exe invocation hit WIN_INTEROP_TIMEOUT=60/240s; splitting test subsets with WIN_INTEROP_TIMEOUT=300+ and junctioning node_modules solved local Windows runs; (2) Claude Opus 5.6 R1 + AgY Neon R1 on #1280 caught 10 real defects, R2 caught official Antigravity named-hook schema mismatch, R3 approved with 1 doc mismatch; (3) Claude Opus 5.6 R1 + AgY Neon R1 + local Win repro on #1281 caught Windows Host-file ACL mismatch + 9 review findings, R2 caught review-stream-audit errors[] drop + POSIX 0644 over-tightening, R3 approved with 0 findings; (4) Three cross-OS/host fixture issues surfaced post-merge/CI: .gemini/antigravity-cli/bin in PATH under agy-hosted shells triggering guardProfile, Windows mixed-case Path/PATH dropping fixture agy.exe in wiki-bootstrap-installers, and POSIX literal '/tmp/...' paths in tests/delivery-preflight.test.mjs.

### 3. How efficiently did we use tokens?

Claude Opus 5.6 Stage 2 reviews on #1280 (R1 $1.76, R2 $1.49, R3 $1.07) and #1281 (R1 $1.89, R2 $1.75, R3 $1.19) plus $0 AgY gemini-4-neon-medium second opinions caught critical platform, schema, and security bugs prior to merge while staying well inside the $30/change and $10/wave caps.

### 4. What unexpected problems did we encounter?

(1) Live Antigravity hooks.json uses top-level named definitions with grouped {matcher, hooks} arrays rather than flat PreToolUse arrays; (2) Combined root AGENTS.md (#1281) + skills/delivery-operations/AGENTS.md (#1280) pushed cumulative byte count to 24,586 B (10 B over 24,576 B), failing tests/check-candidate.test.mjs:2639 across all 3 OSes after rebase until trimmed by 26 B; (3) macOS 1/2 in PR #1284 carries 4 heavy review/workflow suites (302s vs 189s on macOS 2/2) after #1281 added tests/review-incremental.test.mjs assertions.

### 5. Which limits are approaching?

check:candidate on main 2d8b744c is green cleanly with skills/delivery-operations/AGENTS.md back under 24,576 B; existing alerts remain autonomous-implementation-review 46/60 files, openspec-delivery 50/60, release-train-supervisor 50/50, wiki-delivery-sync 57/60, wiki-help.mjs 46,600/50,000 B, wiki.mjs 46,464/50,000 B, release-train-pipeline/spec.md 40,499 B, release-train-supervision/spec.md 40,479 B, and test-shard.mjs 927 lines. runbooks/pitfalls.md remains minimal at 7 [external] rules (<= 15).

### 6. Which interruptions were unnecessary?

Zero unnecessary Decision Cards interrupted the operator across Wave 61 closeout and all of Wave 62 (charter-v1 auto-approvals, dual-model Stage 2 loops, Windows CI remediations, parallel_companions rebases, PR merges, Archive PRs, and local skill/CLI installs all ran zero-touch).

### 7. How should the plan change?

Audited Wave 63 candidate pool in briefs/later/ against main 2d8b744c: run dual-model brief review and promote priority-45 default-concurrent-next-promotion-policy-01mb61rjb89s933nq65cta7wpc (explicit 2026-12-31 operator directive) alongside priority-7 supervisor-stall-guard-and-herdr-alert-01mb5j2p8ttannb4my3q1dbvz2 (Operator Decision Card A1, #1276 dependency now satisfied) into briefs/next/ for clean Supervisor rotation pickup.

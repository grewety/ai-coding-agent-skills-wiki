# Wave wave-60

## Retrospective

### 1. What determined the critical path?

Wave 60 shipped both parallel changes cleanly (#1270 PR #1272/#1274 0c0526d0/181346ee, #1271 PR #1273/#1275 89c54b67/4b3aca37). On PR #1273 (run 52934385488), 14 of 15 Blacksmith shards finished in 2m10s-3m47s (including new macOS and Windows native containment tests in tests/review-dispatch.test.mjs), while Windows 9/12 (tests/wave-train-runner-tick.test.mjs) remains the sole critical-path outlier at 10m40s (PR #1272: 10m44s; main 52935976363: 10m47s). Holding PR #1274 merge until PR #1273 merged avoided a redundant 11m strict-branch-protection rebase rerun.

### 2. Which round trips were preventable?

(1) Pre-existing tests/openspec-policy-context.test.mjs:22 snapshot() git maintenance.lock race failed ubuntu-2404 on both PR #1272 (52930840928) and main 52935976363, requiring two CI reruns (both passed cleanly on rerun); (2) #1271 hit a mid-Phase-2 blocker because adding tests/review-dispatch.test.mjs changed inventory from 89 to 90 in tests/test-shard.test.mjs outside initial scope; (3) #1271 Stage 2 R1 caught 2 Medium + 3 Low bugs (unsettled scratch removal, Windows os.tmpdir ACL hazard + Linux-only skip, briefDigest edge cases, claudeAnswer validation, parallel error/fallback tests) before PR push.

### 3. How efficiently did we use tokens?

Ran $0 cross-family agy gemini-4-neon-medium (charter-v1) and gemini-4-neon-high (Stage 2 R1/R2) with shared agy-readonly-settings.json (0 Anthropic API spend). Attempted dogfooding newly shipped review-dispatch.mjs --mode brief-dual for Wave 61 brief reviews, which failed fast with Error: Missing REVIEW_DISPATCH_QUALIFICATIONS (swallowed by opaque CLI error message); fell back cleanly to direct agy gemini-4-neon-high + codex gpt-6.3-astra.

### 4. What unexpected problems did we encounter?

(1) main ruleset strict_required_status_checks_policy=true requires careful Archive PR ordering so fast openspec/** archive merges do not invalidate in-flight 11m PR CI; (2) tests/openspec-policy-context.test.mjs fixture git commit triggers detached git maintenance on Git 2.55 Linux Blacksmith runners; (3) review-dispatch.mjs requires pre-populated REVIEW_DISPATCH_QUALIFICATIONS env JSON for nativeRuntime() rather than auto-discovering qualified CLIs or printing the underlying error reason on CLI failure; (4) previous Supervisor t128 stalled idle on wave-59-r2, prompting Operator Decision Card A (A1 first with Herdr+Orca, A2 later).

### 5. Which limits are approaching?

check:candidate on main (4b3aca37) passes (ok: true) with package alerts autonomous-implementation-review 46/60 files (SKILL.md 5,488/5,500 chars), openspec-delivery 50/60, release-train-supervisor 50/50, wiki-delivery-sync 57/60, wiki-help.mjs 46,600/50,000 B, wiki.mjs 46,464/50,000 B; spec byte_caps alerts release-train-pipeline/spec.md 40,499 B and release-train-supervision/spec.md 40,479 B (both < 45,000 B); predictive blacksmith_wall alerts persist for win32 9/12 wave-train-runner-tick.test.mjs (576,942 ms) and multi-worker Supervisor suites. runbooks/pitfalls.md remains minimal at 7 [external] rules (<= 15).

### 6. Which interruptions were unnecessary?

Zero unnecessary Decision Cards fired during Wave 60 execution (both charter-v1 passes, #1271 tests/test-shard.test.mjs mechanical inventory amendment, #1271 Stage 2 R1->R2 fixes + rebase, CI maintenance.lock reruns, PR merges, Archive PRs, and install:local sync ran zero-touch). One operator-initiated Decision Card A resolved notification channel preference (A1 first with Herdr+Orca, A2 later).

### 7. How should the plan change?

Minted and dual-model reviewed three disjoint Wave 61 candidate briefs in briefs/later/: (1) openspec-policy-context-git-maintenance-race-fix-01mb5nwcv90r09nqbeqrg1gb3e (priority 6, reuses configureFixtureGit to eliminate the #1 Linux CI flake); (2) supervisor-stall-guard-and-herdr-alert-01mb5j2p8ttannb4my3q1dbvz2 (priority 7, Operator A1 with Herdr+Orca support); (3) wave-train-runner-tick-suite-split-and-300s-blocking-ci-01mb5nwd0nwwc9h9hskx0mkgad (priority 8, cuts CI from ~11m to ~4.5m and flips 300s check to blocking). Plus decision-gate-external-push-notifications-01mb5j2pe5609rb17n8q727g4q (A2, priority 12, depends_on A1).

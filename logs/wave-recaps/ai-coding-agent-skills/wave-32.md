# Wave wave-32

## Retrospective

### 1. What determined the critical path?

Wave-32 shipped two parallel disjoint changes (#1118 ci-speedup-pr-resolution-and-retro-capture-01mawsv14ph4212fvp9jdn9zz1 via PR #1119, and #1117 rescue-retrospective-across-mid-wave-rotations-01mawt3jh98q80vs8aexwaq9km via PR #1120) plus batched archive closure PR #1121 (main b599dc56) in ~1h15m wall time. Live GitHub Actions telemetry confirmed a 45%-50% Windows CI critical-path speedup on Verify skills (blacksmith-4vcpu-windows-2025 (3/6)): down from 19m52s (1192s, PR #1115) to 10m55s (655s, PR #1119, run 52188724468) and ~9m55s (PR #1120, run 52191933062), vs 2m13s on Ubuntu and 2m47s-5m07s on peer Windows shards.

### 2. Which round trips were preventable?

Four small preventable roundtrips occurred: (1) both Phase 1 plans needed charter-v1 R2 (no-op parity gate in #1118, hardcoded 1.39.14 pin at tests/delivery-operations-wave-train.mjs:539 for #1117); (2) initial supervisor-decision.json for #1117 omitted planCommit/planDigest and passed unsupported grant keys; (3) Opus 5.6 + Neon surfaced 6 Low findings in #1117 plus 2 post-rebase R2 lows (release-notes 1.49.19 pin and glued compiler-flag paths); (4) AGENTS.md union-merge briefly changed a regex-checked phrase and crossed the 24,576-byte cumulative warning by 44 bytes.

### 3. How efficiently did we use tokens?

Parallel Phase 1/2 execution and batched archive closure PR #1121 avoided a second archive PR and review roundtrip. Proactive session-rotation.mjs check after PR #1120 measured 482 transcript lines (800 KB, compacted: false), enabling clean wave-boundary rotation to a 0%-context Wave-33 Supervisor. Shipped #1117 (wiki-delivery-sync 1.39.15) enables incremental Q1-Q7 retro-note capture for future waves.

### 4. What unexpected problems did we encounter?

(1) Calling pwsh.exe from WSL2 hung on stdin for brief-move, whereas calling Windows node.exe directly with WSLENV=VAULT_STATE and </dev/null succeeded in ~3s. (2) Codex workspace-write mounted Worktree B .git metadata read-only, resolved via host-side Supervisor commit. (3) Ambient /tmp/.git broke delivery-operations-supervisor.test.mjs:921 locally without TMPDIR=/var/tmp, and wiki-bootstrap-installers.test.mjs stalled >5m on WSL2 while passing in hosted CI. (4) install-local-skills.mjs --update hit a pre-existing conflicting Hermes hub registration for autonomous-implementation-review.

### 5. Which limits are approaching?

Zero new headroomAlerts introduced at b86322b/b599dc56. Unchanged baseline alerts remain openspec-delivery (47/60 files), wiki-delivery-sync (50/60 files), contained-independent-review/spec.md (41851/38250), and openspec-integration/spec.md (38778/38250). skills/delivery-operations/AGENTS.md cumulative size sits near warning (~24,560/24,576 bytes). pitfalls.md remains minimal at 7/15 active external rules.

### 6. Which interruptions were unnecessary?

Zero human interruptions occurred during Wave 32; both changes completed end-to-end under 1-Touch Goal-Locked Autopilot and bounded Wave-Train authority.

### 7. How should the plan change?

Shipped and closed #1118 (PR #1119) and #1117 (PR #1120) plus batched archive PR #1121, unblocking Wave C bounded-triage-recovery-and-between-wave-update-01maw39n21q3j2zaxmnsf68tbr (priority 15) in briefs/next/ for Wave 33. No synthetic briefs minted.

# Wave wave-37

## Retrospective

### 1. What determined the critical path?

Wave-37 shipped rename-feedback-dir-to-inbox-01maxv4nq4rpztw81w7db0k4r7 (#1134) via PR #1135 (5d84b9cf) plus archive PR #1136 (300c3674) in ~37m end-to-end (09:50Z-10:27Z). Driver & review timings: Phase 1 gpt-6.1-terra 2m38s, Opus 5.6 charter-v1 R1 1m27s, Phase 1 R2 58s, Phase 1 R3 gpt-6-luna 1m09s, Opus 5.6 charter-v1 R2 58s, Phase 2 gpt-6.3-astra 3m49s, Opus 5.6 R1 33s, AgY Gemini Neon R1 2m07s, bounded R1 fix gpt-6.3-astra 1m47s, Opus 5.6 R2 33s. Live GitHub Actions telemetry on PR #1135 (run 52274185213, 15/15 green on first push): Ubuntu 167s (2m47s, <= 198s), macOS 168s/225s (median 196.5s <= 198s, spread 57s), and 12 Blacksmith Windows shards 187s-310s (win10 187s, win4 195s, win3 198s, win5 204s, win12 209s, win6 213s, win2 214s, win9 219s, win11 247s, win1 280s, win7 283s, win8 310s; median 213.5s / 3m34s, peak 310s / 5m10s on win8). Confirms win8 (evaluation suite), win7, and win1 remain the critical-path outliers above 198s, directly motivating promoting win12-measured-calibration-and-taskkill-race to briefs/next/ for Wave 38.

### 2. Which round trips were preventable?

Two preventable Phase 1 planning roundtrips (R1 -> R2 -> R3): (1) initial MODIFIED spec delta moved 'only' into a scenario (scripts/spec-semantic-lint.mjs rejects dropped 'only' in requirement bodies), and (2) R2 expanded the MODIFIED requirement body past OpenSpec's 500-char strict warning cap (base paragraph was already 477/500 chars); running check-candidate during Phase 1 R1 and splitting new normative requirements into ## ADDED Requirements avoids both roundtrips. One bounded R1 test-hardening roundtrip resolved all 3 Low findings (Windows junction coverage with rmdirSync/unlinkSync cleanup, specific error regexes, isolated legacy-only subtest) before push, yielding 15/15 green CI on the first run. One wiki pre-commit failure from unquoted '#' in next_action frontmatter.

### 3. How efficiently did we use tokens?

Fresh 0%-context Wave-37 Supervisor (t5p), immediate cleanup of predecessor t5c, sequential Herdr Core Drivers (gpt-6.1-terra planning, gpt-6-luna mechanical spec split, gpt-6.3-astra Phase 2 + R1 fix), and single-packet full-diff (43 KB) Stage-1 Opus 5.6 + Stage-2 AgY Gemini Neon (50.8k tokens) kept token spend low while catching a real Windows junction unlinkSync EPERM hazard before CI.

### 4. What unexpected problems did we encounter?

(1) wiki.mjs brief-move/brief-ship/wave-recap write flags enforce the native Windows vault writer from WSL2; direct git mv + frontmatter edits + wiki-check.mjs --strict worked cleanly. (2) install-local-skills.mjs --update (default targets) blocked on a pre-existing Conflicting Hermes hub registration for autonomous-implementation-review, while --client claude-code --client codex --client agy --update succeeded cleanly for all 9 native packages. (3) pr-watch-snapshot.mjs --json reports top-level state ('RUNNING'|'CLEAN') and jobs rather than checks/statusCheckRollup; checking state === 'CLEAN' plus gh statusCheckRollup settled PR #1135 and #1136 cleanly. (4) Base requirement 'Preview structured feedback for Later' occupied 477/500 chars, leaving only 23 chars of OpenSpec strict headroom.

### 5. Which limits are approaching?

Zero new headroomAlerts at 5d84b9cf/300c3674; unchanged baseline alerts remain the 4 pre-existing items (openspec-delivery 47/60, wiki-delivery-sync 50/60, contained-independent-review/spec.md 41851/38250, openspec-integration/spec.md 38778/38250). README.md sits at 15,061 B (139 B below 15,200 B readmeWarnBytes — keep future README edits concise). openspec/specs/delivery-wiki/spec.md sits at 30,539 B (< 38,250 B warning). runbooks/pitfalls.md remains minimal at 7/15 active external rules (0 untracked, 0 shipped fix links).

### 6. Which interruptions were unnecessary?

Zero Decision Cards emitted. Entire Wave 37 ran end-to-end zero-touch (propose, charter-v1, auto approve-and-run, implement, Opus 5.6 + Gemini Neon review, Low-finding fix, Opus R2, PR #1135, merge, archive PR #1136, local native skill sync, brief-ship, and wave-recap drift audit).

### 7. How should the plan change?

Shipped and archived rename-feedback-dir-to-inbox-01maxv4nq4rpztw81w7db0k4r7 (#1134, PR #1135/#1136, release-train-supervisor 1.31.15 in delivery-operations 1.49.22). Under auto_promote: true, promoted priority-7 loop-improvement brief win12-measured-calibration-and-taskkill-race-01may0p06ekm3cexw9dm32sbj4 to briefs/next/ enriched with PR #1135 (run 52274185213) Windows 12-shard timings (win8 310s, win7 283s, win1 280s, median 213.5s) as the #1 speed & unblocking improvement for Wave 38, and promoted priority-6 loop-improvement brief shadow-store-wave-recap-and-orphan-check-01may0p06bty8bfpzdbamx55gt to briefs/next/ incorporating the 1 confirmed Wave-37 delivery-wiki spec-drift finding (approved-issue-intake-lane at openspec/specs/delivery-wiki/spec.md:208 vs wiki-issue-intake.mjs:330). Rotating cleanly to fresh 0%-context Wave-38 Supervisor with monotonic carried bounds (waves_remaining: 7, deadline: 2026-12-28T14:48:00.000Z).

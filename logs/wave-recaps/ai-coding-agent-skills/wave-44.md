# Wave wave-44

## Retrospective

### 1. What determined the critical path?

Wave-44 ran 3 disjoint cross-project changes concurrently (~47m total wall time, 21:04 to 21:52 CET): (1) ai-coding-agent-skills/split-release-train-supervision-spec-01maz3s6nschsqnqghtxv2k82j (#1176, PR #1178 merged 0c434027 + Archive PR #1179 merged 9b351902, ~1m04s CI each); (2) herdr-openspec-delivery-radar/attention-first-focus-and-pinning-01mayvnwk4jdndy60nbpxn5p90 (external store cf75d1b/140df8e/a273d27, PR #2 merged e1556cce, Delivery Radar CI 33s total across Ubuntu 7s/13s + Windows 21s/22s); (3) ai-coding-agent-skills/cross-harness-native-usage-telemetry-01maye6m0n79x1srdm6hpbb6s8 (#1177, PR #1180 merged 5d60f7ce + Archive PR #1181 merged 11a82171). Critical path was #1177 PR #1180 Verify skills run 52381697561 (6m23s total: classify 5s, Ubuntu 183s, macOS 1/2 237s / 2/2 215s, Windows 12 shards 212s-348s peak on 2/12) plus 4-round charter-v1 empirical schema verification.

### 2. Which round trips were preventable?

No CI failures occurred (all 5 PRs passed on first push!). During Phase 1 charter-v1, Claude Opus 5.6 caught real schema mismatches early before code was written: (1) wiki-fleet-status.mjs exact-key recap.json validation (resolved cleanly with usage-telemetry.json sidecar), (2) Claude message.id vs uuid block repetition (4.5x overcount) and output_tokens_details.thinking_tokens field name, (3) Codex running turn_token_usage (24x overcount) and uncached input subtraction, and (4) delivery-radar drag/Settle-Undo/Wake run-clock interactions. Checking live JSONL samples up front before Phase 1 launch reduced R2-R4 iterations.

### 3. How efficiently did we use tokens?

Fresh Wave-44 Supervisor (t7r) retired Wave-43 pane t7q on startup while preserving t6n and t6k. Ran all 3 changes in parallel across Phase 1 (gpt-6.1-terra), Phase 2 (gpt-6.3-astra), Claude Opus 5.6 charter-v1 + Stage-1 R1/R2 reviews, and AgY Gemini 4 Neon Medium Stage-2 second opinions on exact snapshot SHAs, catching 3 extra subtle bugs (Pi missing usage guard, sanitizeStage colliding label merge, pinRow settled-return leak) before R2 re-gates.

### 4. What unexpected problems did we encounter?

(1) Running bare `npm run build` in WSL2 invoked Windows node.exe interop on UNC paths and stalled until explicitly called via Linux `node scripts/build-distribution.mjs`; (2) Windows/WSL2 linked git worktrees store `.git/worktrees/...` in the primary checkout outside `--cd`, so Codex sandboxed `git commit` needed `--add-dir` or escalated approval; (3) `openspec archive` creating a brand-new capability spec (`delivery-wiki-fleet-status/spec.md`) omits `metadata_version: 1` YAML frontmatter required by `validate-openspec-metadata.mjs`; (4) binary name on Linux host is `opengrep` (`~/.local/bin/opengrep`), not `opengrep-cli`.

### 5. Which limits are approaching?

check-candidate.mjs on ai-coding-agent-skills main (11a82171) passed `ok: true` with 0 failures and reduced headroomAlerts from 5 to 4: `release-train-supervision/spec.md` dropped from 43,278 B to 34,575 B (clearing the 38,250 B warning!), and new `delivery-wiki-fleet-status/spec.md` is 8,966 B. Remaining 4 alerts: `openspec-delivery` 49/60 files, `wiki-delivery-sync` 55/60 files, `contained-independent-review/spec.md` 41,851/38,250 B, `openspec-integration/spec.md` 38,778/38,250 B. `release-train-supervisor` is 43/50 files (SKILL.md 18,281 B, harness-usage.mjs ~18 KB). `runbooks/pitfalls.md` stays at 7/15 active rules.

### 6. Which interruptions were unnecessary?

Zero Decision Cards fired during Wave-44. All 3 changes executed autonomously from claim through charter-v1, Phase 2, R1 + Neon Stage-2 + R2, PR CI, merge, archive, brief-ship, and local skill update (`--client claude-code --client codex --client agy --update`) within the carried Wave-Train grant.

### 7. How should the plan change?

Wave-44 unblocked both high-priority Wave-45 targets: (1) `ai-coding-agent-skills/watchdog-daemon-and-prompt-pipeline-configurator-01maw39teg5awhh880q0rnmekj` (P8, now safe against 34,575 B release-train-supervision/spec.md headroom!), and (2) `herdr-openspec-delivery-radar/openspec-delivery-wiki-registry-and-lanes-01mayvnwk4rgcyjcs8ayy0kcyw` (P3, unblocked by attention-first-focus-and-pinning + fleet-status). No synthetic headroom briefs needed; proceed directly to Wave-45.

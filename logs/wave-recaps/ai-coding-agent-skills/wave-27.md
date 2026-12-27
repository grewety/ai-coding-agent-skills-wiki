---
title: Wave 27 Recap — ai-coding-agent-skills
type: recap
project: ai-coding-agent-skills
wave: 27
date: 2026-12-27
shipped:
  - shadow-store-driver-guard-01mavtv35fvpa5aak845ak46nq
---

# Wave 27 Recap — `ai-coding-agent-skills`

- **Shipped:** `shadow-store-driver-guard-01mavtv35fvpa5aak845ak46nq` — Issue `#1094`, PR `#1095` (`b1f33d1b`), Archive PR `#1096` (`7a245a39`).
- **Versions:** `release-train-supervisor` `1.31.8`, `wiki-delivery-sync` `1.39.12`, `@grewety/delivery-wiki` `1.39.12`, `delivery-operations` bundle `1.49.13`.
- **Feedback intake:** 3 deduplicated briefs from `keyboard-delivery-wiki` (`t2s`) committed (`79ba4bc`) and promoted to `next/` (UTC day `2026-12-27` bounded auto-extension total `+12` waves / `+12h`, hitting the daily cap).

## 7-Question Wave Improvement Retrospective

1. **Speed & Critical Path:** Total active execution from claim to merge+archive was ~42 min (excluding the ~29 min startup hang caused by calling Windows `hc.exe` before native Linux `hc` inside WSL2). Driver (`gpt-6.3-astra`) took ~3.5m for planning, ~9.5m for initial implementation, ~6.5m for R1 fixes, ~4.5m for R2 surgical fix; PR #1095 CI took ~6.5m across Ubuntu/macOS/Windows shards; archive PR #1096 took ~1.5m.
2. **Roundtrips & Preventable Rework:**
   - Claude Opus 5.6 `charter-v1` (49s) caught 5 planning gaps before coding (missing companion files `scaffold.mjs`, `docs/{claude-installation,environment-preparation,openspec-workflow}.md`, `tests/{documentation,wiki-bootstrap-installers}.test.mjs`).
   - Claude Opus 5.6 R1 (87s) caught 6 real defects (config-only `store:` pointer regressions, guarded contribution admission byte mismatch, silent post-approval mutation in `prepareDriverPrompt`, missing `git ls-tree <head>` check, and silent fail-open on omitted guard).
   - Claude Opus 5.6 R2 (64s) caught 1 real High defect (`openspec/.local/.gitignore` = `*\n` from `worktree-lifecycle.mjs`). R3 approved with 0 findings.
   - `npm test` initially hit 17 permission failures under inherited WSL2 `umask 002`; Driver re-ran cleanly under `umask 022` (1,916/1,916 pass).
3. **Token, Context & Session-Rotation Efficiency:** Native ext4 linked worktree (`$CACHE_ROOT/openspec-delivery/...`) kept builds, `openspec`, and `npm test` fast. `agy -p --model gemini-4-neon-high` hung with 0 bytes after 3m in redirected non-TTY shell and was cancelled cleanly; Claude Opus 5.6 R1/R2/R3 covered all gates cleanly. Rotating to a fresh 0%-context Supervisor (`wave-28`) after this wave keeps context lean.
4. **Unexpected Behaviors & Footguns:**
   - Calling Windows `hc.exe` before native Linux `hc` inside WSL2 hung for ~29 min. Always prefer native Linux `hc` with `timeout` when running in WSL2.
   - `wiki-check` rejected unquoted `#1094` in `next_action` YAML frontmatter (treated as malformed value). Quote `next_action` strings containing `#`.
   - `macos-latest` on wiki CI run `52120979501` was cancelled twice with `steps: []` due to GitHub runner pool congestion (Linux and Windows both passed).
   - `opengrep` is not installed in WSL2; Aikido PR checks cover SAST on public PRs.
5. **Headroom & Cap Pressure:**
   - `openspec/specs/release-train-supervision/spec.md`: **`44,508` / `45,000` B** (only **492 B** remaining — next change touching it will need a spec refactor/split or cap bump).
   - `openspec/specs/delivery-wiki/spec.md`: **`42,506` / `45,000` B** (**2,494 B** remaining).
   - `runbooks/pitfalls.md`: **7 / 15** active rules (all `[external]`, zero pruning required).
6. **Unnecessary Human Interruptions:** Zero governance Decision Cards fired; operator only intervened once to ask why the initial `hc.exe` startup check had hung.
7. **Plan Overhaul & Re-Prioritization:** Promoted all 3 deduplicated `keyboard-delivery-wiki` (`t2s`) feedback briefs to `briefs/next/`:
   1. `shadow-store-readiness-lint-and-dirty-isolation-01maw1dyz4803h7hy5pbq9bj06` (unblocking / multi-project wave-plan speed)
   2. `herdr-core-kill-doc-and-superseded-e2e-cancel-01maw1e46be1ywq7pz6j6btkmf` (fast docs-only speed win)
   3. `wave-train-default-continuous-recap-and-relay-01maw1e9eqe32xt04bk41tvmwa` (default wave-train UX & automatic feedback)

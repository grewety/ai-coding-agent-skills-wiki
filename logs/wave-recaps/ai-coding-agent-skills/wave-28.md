---
title: Wave 28 Recap — ai-coding-agent-skills
type: recap
project: ai-coding-agent-skills
wave: 28
date: 2026-12-27
shipped:
  - herdr-core-kill-doc-and-superseded-e2e-cancel-01maw1e46be1ywq7pz6j6btkmf
  - shadow-store-readiness-lint-and-dirty-isolation-01maw1dyz4803h7hy5pbq9bj06
---

# Wave 28 Recap — `ai-coding-agent-skills`

- **Shipped (Parallel Wave — 2 changes, 4 PRs):**
  1. `herdr-core-kill-doc-and-superseded-e2e-cancel-01maw1e46be1ywq7pz6j6btkmf` — Issue `#1098`, PR `#1099` (`71b5cc3e`), Archive PR `#1100` (`3c7d07b8`).
  2. `shadow-store-readiness-lint-and-dirty-isolation-01maw1dyz4803h7hy5pbq9bj06` — Issue `#1097`, PR `#1101` (`160fa9fc`), Archive PR `#1102` (`4e1f4127`).
- **Versions:** `release-train-supervisor` `1.31.9`, `wiki-delivery-sync` `1.39.13`, `@grewety/delivery-wiki` `1.39.13`, `delivery-operations` bundle `1.49.15`.
- **Feedback intake:** Adopted 4 sequenced deterministic Wave-Train roadmap briefs (Waves A–D) plus 3 constructive amendments from `t2s` into `briefs/later/` (`4750fe7`, `6cd4c1f`, `1945451`); UTC day `2026-12-27` bounded auto-extension daily cap remained capped at `+12/+12` (zero extra extension applied).
- **Local skill sync:** Updated `claude-code`, `codex`, and `agy` native skills cleanly via `install-local-skills.mjs --client claude-code --client codex --client agy --update` (pre-existing Hermes hub registration conflict on `autonomous-implementation-review` noted).

## 7-Question Wave Improvement Retrospective

1. **Speed & Critical Path:** Total Wave-28 elapsed time for **two** parallel changes from startup to both Archive PRs merged was **~56 min**. Parallel execution overlapped Phase 1 planning (`#1098` 2m40s, `#1097` 3m03s), Phase 2 coding (`#1098` ~7m, `#1097` ~12m47s), independent reviews, and CI. Single slowest critical-path leg was **Windows CI shard 4/6**: `6m35s` on PR `#1099` and `6m54s` on PR `#1101` (more than 2x slower than all other Ubuntu/macOS/Windows shards at `2m14s–3m32s`). Rebalancing Windows shard 4/6 test weights would cut ~3.5 min off every code PR.
2. **Roundtrips & Preventable Rework:**
   - Claude Opus 5.6 `charter-v1` R1 caught 3 planning gaps on `#1098` (`tests/release-notes.test.mjs`, explicit Task-Guided disposition for `skip_specs: true`, `tests/documentation.test.mjs:33`) and 4 on `#1097` (`tests/delivery-operations-fixture.mjs` + `briefs.test.mjs`, `Strict callers` scenario accuracy, `wiki-help.mjs`, and moving `inspectStoreGuard` out of 898-line `wiki-wave.mjs`). Both passed `charter-v1` R2 cleanly with 0 blocking findings.
   - Candidate R1 (Claude Opus 5.6 + Stage-2 Neon) returned `APPROVE` with 0 High/Medium on both changes; `#1098` fixed 2 Low items in 1m05s, and `#1097` combined its rebase onto merged `#1098`/`#1099`/`#1100` (`3c7d07b8`) with all 5 Low findings in a single bounded turn (saving a full rebase+CI roundtrip), passing Claude Opus 5.6 R2 delta review cleanly (`APPROVE`, 0 High/Medium).
3. **Token, Context & Session-Rotation Efficiency:**
   - Passing inline exact-head diffs with `--allowedTools "Read" "Grep" "Glob"` on Claude Opus 5.6 achieved **zero `permission_denials`** across all R2 charter and candidate reviews (`22s–73s`).
   - Using NDJSON `agy --input-format stream-json --output-format stream-json` for Stage-2 Neon fixed Wave-27's `agy -p` hang (`38s` on `#1098`; `2m46s` on `#1097` 88 KB diff — use a `180s` timeout rather than `90s` for large diffs).
   - Rotating cleanly after Wave-28 to a fresh 0%-context Wave-29 Supervisor (`waves_remaining: 9`) keeps Supervisor context lean.
4. **Unexpected Behaviors & Footguns:**
   - `run-readonly-review.mjs` rejected linked worktrees under `~/.local/cache/openspec-delivery/...` (`Review read roots overlap the operator's private profiles`); place ext4 worktrees under **`~/.cache/openspec-delivery/...`** (matching `env-probe` `worktreesRoot`) in Wave-29+ so `run-readonly-review.mjs` works out of the box.
   - In WSL2, bare `npm` resolved to the Windows `npm` binary via WSL2 interop (hanging); calling Linux `node scripts/...` directly avoided all hangs.
   - `wiki-check` caught literal loopback IPv4 (`[ipv4]`) in an incoming roadmap amendment — sanitized to `localhost`.
   - `check-candidate.mjs` with `HERMES_SOURCE` set flagged unchanged `run-implementer.mjs` due to ZIP baseline extraction dropping `100755` executable mode bits (verified mode-preserving Hermes parity separately: 0 added findings).
   - `install-local-skills.mjs --update` (default selectors) stopped on a pre-existing WSL2 Hermes hub conflict for `autonomous-implementation-review`; `--client claude-code --client codex --client agy --update` synced all native clients cleanly.
5. **Headroom & Cap Pressure:**
   - `openspec/specs/release-train-supervision/spec.md`: **`44,508` / `45,000` B** (**492 B** left — critical headroom alert).
   - `openspec/specs/delivery-wiki/spec.md`: **`44,035` / `45,000` B** (**965 B** left — critical headroom alert).
   - `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs`: reduced from 898 lines / 48,962 B to **846 lines / 45,912 B** (restored below the 46,000 B warn cap).
   - `runbooks/pitfalls.md`: **7 / 15** active rules (all `[external]`, zero pruning required).
6. **Unnecessary Human Interruptions:** Zero governance Decision Cards fired; both parallel changes completed hands-free from claim through archive and `brief-ship`.
7. **Plan Overhaul & Re-Prioritization:**
   - `wave-train-default-continuous-recap-and-relay-01maw1e9eqe32xt04bk41tvmwa` (priority 7) is now **unblocked** in `briefs/next/` for Wave-29 (note: `scope_specs: none`, so it avoids the 492 B cap on `release-train-supervision/spec.md`).
   - Minted two concrete `briefs/later/` loop-improvement briefs backed by objective Wave-28 telemetry:
     - `[[split-oversized-delivery-and-supervision-specs-01maw6k9j86075ch003gdf5t9b]]` (critical spec headroom unblocker ahead of Waves A–D: `release-train-supervision/spec.md` 44,508/45,000 B and `delivery-wiki/spec.md` 44,035/45,000 B).
     - `[[rebalance-windows-ci-shard-weights-01maw6kew9ekrcvdwq9dmqr87w]]` (speed win: Windows shard 4/6 took 6m35s–6m54s vs 2m14s–3m32s on all other shards).

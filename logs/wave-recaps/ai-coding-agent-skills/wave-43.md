# Wave wave-43

## Retrospective

### 1. What determined the critical path?

Wave-43 ran two cross-project changes concurrently (~52m total wall time): (1) herdr-openspec-delivery-radar windows-compat-and-mod-identity-01mayvnwk4avwt7pzm9ksp40hf (external store 9b226e5/24a33d1, PR #1 merged at 43ff114288879e1abc7f01928f6aa2bb16777472, Delivery Radar run 52366723194 + main run 52366880263 passed 2/2 Ubuntu 8s / Windows 24s on first push); (2) ai-coding-agent-skills delivery-wiki-discovery-and-live-fleet-snapshot-01mayy7zm6s6kc65g63fanfahm (#1173, PR #1174 squashed at e1855e751b6b52a02c33d31edd154105b2ef3808, archive PR #1175 squashed at 5a6b478d6cf7113b9ed7340dcc831b110d74a0d8). Critical path was #1173 PR #1174 Windows 10/12 fixture fix (b6d50525 -> run 52371392246, 6m06s total wall time: classify 8s, Ubuntu 203s, macOS 1/2 252s, macOS 2/2 188s, Windows 12 shards 212s-321s peak on 4/12 and 2/12) plus archive PR #1175 (run 52372741195, 77s). Running #1 and #1173 Phase 1/2/review concurrently saved an entire serial cycle.

### 2. Which round trips were preventable?

Two preventable roundtrips surfaced: (1) PR #1174 initial push (d086bbc8) passed 586 local Linux tests and all security/review gates, then failed hosted Windows shard 10/12 because tests/wiki-fleet-status.mjs did not cover repository_root_darwin path resolution on win32; fixed immediately in b6d50525 (17/17 checks passed). (2) Installing local skills with bare npm run install:local -- --update failed with a conflicting Hermes hub registration for autonomous-implementation-review; running install-local-skills.mjs with explicit --client claude-code --client codex --client agy --update updated all 9 installed skill packages cleanly.

### 3. How efficiently did we use tokens?

Fresh Wave-43 Supervisor (t7q) retired Wave-42 Supervisor t7k on startup while preserving operator pane t6n. Dispatched bounded parallel Codex/Claude Drivers and paired Claude Opus 5.6 R1/R2 with AgY Gemini 4 Neon Medium Stage-2 second opinions on exact SHAs. Context compaction triggered near end-of-wave closeout right after opening Archive PR #1175, prompting a clean Wave-43 closeout and proactive 0%-context rotation to Wave-44.

### 4. What unexpected problems did we encounter?

(1) Calling wiki-fleet-status.mjs directly prints nothing and only runs CLI output via wiki.mjs fleet-status (and packages/delivery-wiki-cli requires build/pack before running dist/ directly from source checkout). (2) wiki-vault-lock.mjs blocks WSL2 writes against DrvFs-mounted Windows vaults, so wiki brief shipping used native Linux git mv + edit_file + node scripts/wiki-check.mjs --strict. (3) Bare install-local-skills.mjs --update blocked on default Hermes hub lock conflict until scoped to --client claude-code --client codex --client agy. (4) Never pass -p alongside --input-format stream-json on agy 1.6.4.

### 5. Which limits are approaching?

check-candidate.mjs on main (5a6b478d) passed all 21 checks (hermes_parity skipped with HERMES_SOURCE unset) with 0 failures and 5 headroomAlerts: openspec/specs/release-train-supervision/spec.md jumped to 43,278 bytes (headroom warning at 38,250 B; only 1,722 B below the 45,000 B hard cap!), skills/delivery-operations/wiki-delivery-sync reached 55/60 files, skills/software-development/openspec-delivery 49/60, contained-independent-review/spec.md 41,851/38,250 B, and openspec-integration/spec.md 38,778/38,250 B. Untracked watch files: wiki.mjs 45,964 / 46,000 B (36 B margin!) and wiki-delivery-sync/SKILL.md 18,433 / 18,500 B (67 B margin). runbooks/pitfalls.md remains minimal at 7/15 active rules (0 untracked, 0 shipped fix links).

### 6. Which interruptions were unnecessary?

Zero Decision Cards fired during Wave-43. Both windows-compat-and-mod-identity and delivery-wiki-discovery-and-live-fleet-snapshot executed autonomously from plan freeze through R2 approval, CI verification, squash merge, archive closeout, and local skill update within the carried cross-project Wave-Train mandate.

### 7. How should the plan change?

Wave-43 shipped both cross-project foundational deliverables: (1) herdr-openspec-delivery-radar Windows/WSL2 compat at 43ff1142, unblocking attention-first-focus-and-pinning-01mayvnwk4jdndy60nbpxn5p90 (P2) and openspec-delivery-wiki-registry-and-lanes-01mayvnwk4rgcyjcs8ayy0kcyw (P3); and (2) delivery-wiki fleet-status CLI at e1855e75/5a6b478d, also unblocking openspec-delivery-wiki-registry-and-lanes. Critical action before dispatching watchdog-daemon-and-prompt-pipeline-configurator-01maw39teg5awhh880q0rnmekj (P8, scope_specs: release-train-supervision): release-train-supervision/spec.md is now 43,278 / 45,000 B (1,722 B margin), so Wave-44+ should either run herdr-openspec-delivery-radar next (attention-first-focus-and-pinning + openspec-delivery-wiki-registry-and-lanes touch disjoint/no specs) or split/trim release-train-supervision/spec.md via a dedicated headroom brief before extending it with watchdog-daemon.

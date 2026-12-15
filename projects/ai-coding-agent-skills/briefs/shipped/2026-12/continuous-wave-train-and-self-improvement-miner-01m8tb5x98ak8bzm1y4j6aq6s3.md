---
title: Change Brief — Continuous Zero-Touch Wave-Train & Self-Improvement Miner
type: brief
project: ai-coding-agent-skills
slug: continuous-wave-train-and-self-improvement-miner
change_id: continuous-wave-train-and-self-improvement-miner-01m8tb5x98ak8bzm1y4j6aq6s3
github_issue: 164
lane: shipped
status: shipped
stage: pr-open
prs: "168, 169"
worktree_head: d1e17b9
next_action: "Wait for PR #168 checks (verify + Aikido check code + Deep Review) to settle"
track: loop-improvement
scope_paths: skills/delivery-operations/wiki-delivery-sync, skills/delivery-operations/release-train-supervisor, docs/delivery-operations.md, docs/getting-started.md, openspec/specs/delivery-wiki, openspec/specs/release-train-supervision, tests/delivery-operations.test.mjs, .claude-plugin/marketplace.json, README.md, AGENTS.md, skills/delivery-operations/AGENTS.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: delivery-wiki, release-train-supervision
updated: 2026-12-02
shipped_date: 2026-12-02
shipped_commit: 47488f0
receipt_sha256: none
summary: "Added bounded Wave-Train grant + atomic wave claims, read-only wave-recap Friction Miner with two-tier governance, priority-aware wave-plan + handover emission, scope_paths/appdata-path fixes, and 0%-context Supervisor rotation across Herdr, Orca, and Antigravity"
---

# Change Brief: Continuous Zero-Touch Wave-Train & Self-Improvement Miner

## Goal

Automate multi-wave Zero-Touch delivery by adding: (1) a bounded, revocable Wave-Train grant contract (`max_waves`, `max_wall_hours`, kill-switch pause file, and `auto_promote_loop_improvements`), (2) an end-of-wave Self-Improvement Friction Miner in `wiki-delivery-sync` that audits the completed wave's verification records and friction events (receipt retries, CLI/schema errors, shell startup races, headroom near-misses, overlap collisions) to write a structured wave recap and mint scoped `track: loop-improvement` briefs (including decoupling hints), (3) priority-aware `wave-plan` scoring that prefers `track: loop-improvement` briefs first and emits a compact `wave-handover.json`, and (4) fresh-session Supervisor rotation in `release-train-supervisor` so every wave starts at 0% context instead of overloading one long-lived Supervisor session. **Fail-closed alternative:** if no active Wave-Train grant exists, if the kill-switch pause file is present, if `waves_remaining == 0`, or if any governance stop fires (goal/scope/invariant drift, CI failure, or security finding), halt cleanly after writing the wave recap without spawning the next Supervisor session.

## Scope

1. **Priority-Aware Wave Planning & Handover (`skills/delivery-operations/wiki-delivery-sync`):**
   - Extend `wiki-wave.mjs` and `wiki.mjs` so `wave-plan` prioritizes `track: loop-improvement` briefs ahead of regular feature briefs when computing maximal disjoint waves, surfaces decoupling hints when high-priority briefs collide on coarse paths, and supports `--emit-handover` to output a compact machine-readable handover payload for the next fresh Supervisor session.
   - Fix two Wave 5 friction bugs in `wiki-delivery-sync`: (a) when a brief declares explicit `scope_paths` frontmatter, stop `wiki-overlap.mjs` / `wiki-wave.mjs` from rejecting conceptual backticked tokens in prose (such as placeholder paths or config keys) as unresolved scope tokens; (b) refine the `appdata-path` hygiene rule in `wiki-check.mjs` so generic Windows environment-variable documentation examples without a concrete username do not trigger false-positive blocks.
   - Add a read-only friction-audit subcommand (`wave-recap`) that summarizes completed wave metrics and emits structured `loop-improvement` brief candidates from retained verification records without mutating Git state unless explicitly invoked with write flags.
2. **Bounded Wave-Train Grant & Harness-Agnostic Fresh Supervisor Rotation (`skills/delivery-operations/release-train-supervisor`):**
   - Document the bounded Wave-Train grant schema, kill-switch pause check, end-of-wave Friction Miner step, and fresh-session Supervisor rotation across **both Herdr (`herdr tab create --no-focus` / `herdr agent start`) and Orca (`orca.dev`: `orca orchestration` / `orca terminal` / `orca worktree`)**, as well as the Antigravity `conversations` API, in `release-train-supervisor` guidance.
   - Ensure Supervisor rotation and wave handover verification explicitly cover both Herdr and Orca adapter paths (deterministic contract/fixture tests for both harnesses, plus live verification when Orca is present).
   - **Two-tier governance split (non-blocking collection + provisional operational hints):**
     - *Hard Governance (`AGENTS.md` authority rules, spend/wave caps, security/CI gates, reviewer independence):* never applied provisionally by the autonomous loop; collected as `status: observation`, `gate: human-required` briefs in `projects/wiki/briefs/later/` for batch operator review while keeping the Zero-Touch loop running on subsequent safe waves.
     - *Operational Friction Speedups (CLI ergonomics, headroom warnings, shell startup delays, `parallel_companions` hints, decoupling notes):* emitted immediately into `wave-handover.json` (`provisional_hints[]`, non-authoritative guidance that cannot weaken any gate) so Wave `N+1` benefits immediately, while also minting a `projects/wiki/briefs/later/` brief to fold them permanently into runbooks once approved.
3. **Tests, Specs & Synchronized Docs:**
   - Add unit tests in `tests/delivery-operations.test.mjs` for `track: loop-improvement` priority scoring, decoupling hints, handover emission, and kill-switch fail-closed stops.
   - Update delta specs under `openspec/specs/delivery-wiki` and `openspec/specs/release-train-supervision`, plus synchronized docs and packaging companions (`docs/delivery-operations.md`, `docs/getting-started.md`, `.claude-plugin/marketplace.json`, `README.md`, `AGENTS.md`, `skills/delivery-operations/AGENTS.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`).

## Hard Invariants

- Never launch a subsequent wave without a valid, non-expired Wave-Train grant with `waves_remaining > 0` and absent kill-switch pause file.
- Auto-promoted `loop-improvement` briefs never weaken governance or reviewer invariants and still pass full `charter-v1`, independent review, CI, and security gates before merging.
- Never reuse an overloaded Supervisor conversation across waves when rotation is enabled; pass only compact structured handover state to the fresh Supervisor session.
- Keep `wiki-delivery-sync` and `release-train-supervisor` within skill file-count (`<= 50`), script size (`<= 55,000`B), and spec size (`<= 45,000`B) ceilings.

## Non-Goals

- Unbounded infinite autonomous loops without `max_waves` / `max_wall_hours` caps or a local kill-switch.
- Bypassing human governance approval for changes that alter `AGENTS.md` authority rules or weaken security/review invariants.

## Done Looks Like

- `wave-plan` prioritizes `track: loop-improvement` briefs, emits decoupling hints and `wave-handover.json`, and `wave-recap` mines friction signals cleanly with unit tests in `tests/delivery-operations.test.mjs`.
- `release-train-supervisor` documents the bounded Wave-Train grant and 0%-context Supervisor rotation procedure cleanly, and all repository gates + independent review pass with zero findings.

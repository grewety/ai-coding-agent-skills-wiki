---
title: Observation — Wave 3 Zero-Touch Autopilot, Unlimited Budget, and Parallel Speed Rules
type: brief
project: wiki
slug: wave3-zero-touch-autopilot-and-speed-pitfalls
change_id: wave3-zero-touch-autopilot-and-speed-pitfalls-01m8sr03rkwjm0k2bqg6gax3d5
github_issue: null
lane: shipped
status: shipped
scope_paths: projects/ai-coding-agent-skills/PROJECT.md, runbooks/pitfalls.md, runbooks/supervisor-dispatch.md, runbooks/adapters/codex.md
updated: 2026-12-01
shipped_date: 2026-12-01
shipped_commit: d36ff58
receipt_sha256: none
summary: "Promoted Wave 3 zero-touch autopilot, schemaVersion 4 flat-rate reviewer default, zero-pause Phase 1 ceilings, and Supervisor-owned GitHub publication rules"
---

# Observation: Wave 3 Zero-Touch Autopilot, Unlimited Budget & Parallel Speed Rules

## Context (Wave 3 `#138` & `#139` Session Telemetry)
Wave 3 shipped all 3 tracks cleanly (`#138` PRs `#145`/`#146` at `48722e0`, `#139` PRs `#147`/`#148` at `e03410f`, and Track 3 wiki promotions `abc4ec7`/`7885177`), but caused **4 avoidable operator interrupts** (`A1`, `B1`, `C1`, `D1`) and ~15–20 minutes of plumbing friction with **zero goal drift**:

1. **Dead Pay-As-You-Go `ANTHROPIC_API_KEY` Pin (`claude-opus-p2.json`):** Both Drivers wasted `approach-01` (`client-failed`, `Credit balance is too low`) + `retryGrant` plumbing because `_meta/local.md` still listed `claude-opus-p2.json` as active default instead of flat-rate `codex-astra-sub.json` / `schemaVersion: 4` `codex-astra-unlimited.json` + `agy` `claude-opus-5-5-medium`.
2. **Hardcoded `maxPackets: 10` Ceiling (Cards A & B):** Both Drivers paused at `9/10` packets despite `$0` marginal cost on flat-rate `codex-astra-sub.json`. Now that `#139` (`e03410f`) shipped `budgetMode: "unlimited"` + `maxRounds: 2`, adopting `schemaVersion: 4` `codex-astra-unlimited.json` eliminates packet-cap interrupts completely.
3. **Manual Operator Confirmation for 2-Round Cross-Family Second Opinion (Cards C & D):** Both Drivers paused for operator approval just to run a `$0`-marginal-cost `agy` `claude-opus-5-5-medium` second opinion + genuine-bug fixes + Local-CLI Trust-Boundary dispositions, even though there was zero goal/scope/invariant drift.
4. **Missing Standing Brief-Seal Ceilings in `phase1-instructions.md`:** Both Drivers paused 90s into Phase 1 to ask for `maxMinutes: 120`, `maxTotalUsd: 30 USD`, `maxReviews: 12`.
5. **Pre-Freeze Draft Commit Lineage (`Draft HEAD differs from integrated parent`):** Committing draft plans before `delivery-cli.mjs proposal` blocked freeze assessment on both Drivers and forced a squash step.
6. **Codex Sandbox `gh` False-Negative on `finish`:** `d2-sync-finish` (`gpt-6-luna`) pushed successfully then aborted `gh pr create` inside `codex-linux-sandbox`; Supervisor-owned `gh pr create` / `pr-watch` / `gh pr merge` / `openspec archive` executed in seconds with zero sandbox friction.
7. **Coarse Multi-Domain Briefs Limit Parallelism:** Splitting multi-file hardening across disjoint file-prefix briefs (`terminal-adapters.mjs`, `change-guard.mjs`, `publish-skills.yml`, `wiki-delivery-sync`) unlocks 4+ concurrent Drivers under `overlap-check`.

## Rules to Codify (Track 5 of Wave 4)
1. **Zero-Babysitting Automatic 2-Round Cross-Family Escalation (`PROJECT.md` & `supervisor-dispatch.md`):** When a primary reviewer (`codex` `gpt-6.2-astra`) reaches 2 candidate rounds without converging and there is **zero goal/scope/invariant drift**, the Supervisor automatically applies the `Local-CLI Trust-Boundary Filter` (fixing genuine functional bugs and recording dispositions for theoretical local-CLI TOCTOU/ACL nitpicks) and runs a `$0`-marginal-cost cross-family second opinion via `agy --model claude-opus-5-5-medium --mode plan --disable-slash-commands` without emitting a Decision Card.
2. **Flat-Rate `schemaVersion: 4` Unlimited Reviewer Default (`pitfalls.md` & `supervisor-dispatch.md`):** Use `schemaVersion: 4` `codex-astra-unlimited.json` (`budgetMode: "unlimited"`, `maxRounds: 2`) on flat-rate `codex` subscription for primary reviews and `agy` `claude-opus-5-5-medium` for cross-family second opinions; never default to pay-as-you-go `ANTHROPIC_API_KEY` configs (`claude-opus-p2.json`).
3. **Zero-Pause Phase 1 Instructions (`pitfalls.md` & `adapters/codex.md`):** Always embed standing brief-seal ceilings (`maxMinutes: 120`, `budgetMode: "unlimited"` or `maxTotalUsd: 30 USD` / `maxReviews: 12`) in `phase1-instructions.md`, and keep Phase 1 drafts uncommitted on `main` until `delivery-cli.mjs proposal` freezes and commits once.
4. **Supervisor-Owned GitHub Publication & Closure (`supervisor-dispatch.md` & `adapters/codex.md`):** Once authorized (`finish` or pre-authorized wave-finish), have the Supervisor run `git rebase origin/main` (union-merging `parallel_companions`), `gh pr create`, `pr-watch`, `gh pr merge --squash`, `openspec archive`, and `brief-ship` directly rather than delegating `gh` calls into sandboxed Codex tabs; spawn a fresh `codex -m gpt-6.2-sol` tab only when a PR needs code remediation.
5. **Pre-Split Multi-Domain Briefs for Max Parallelism (`supervisor-dispatch.md`):** Split multi-component hardening or cleanup requests into file-disjoint briefs verified by `overlap-check` before launching a wave so 3–4+ Drivers run concurrently.

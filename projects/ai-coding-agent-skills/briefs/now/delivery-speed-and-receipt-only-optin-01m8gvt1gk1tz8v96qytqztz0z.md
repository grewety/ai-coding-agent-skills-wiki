---
title: Change Brief — Delivery Speedups, PR-Fix Delta Lineage, and Receipt-Only Grok Policy
type: brief
project: ai-coding-agent-skills
slug: delivery-speed-and-receipt-only-optin
change_id: delivery-speed-and-receipt-only-optin-01m8gvt1gk1tz8v96qytqztz0z
github_issue: 92
lane: now
status: in-progress
stage: ready-to-resume
worktree_head: 44c10f1d3915519c54d99edf18a385ac86340463
next_action: Unblocked by #93 (feb2137d) — operator decision to resume #92 candidate review (using installed 0.27.1 preamble fix) or rebase on main
updated: 2026-11-28
---

# Change Brief: Delivery Speedups, PR-Fix Delta Lineage, and Receipt-Only Grok Policy

## Goal

Eliminate the main latency and operator-interrupt bottlenecks observed during `#86` and `#89`: enable targeted 1-packet PR-fix delta reviews on top of checkbox-only child commits, allow `grok` Level 1 (`receipt-only`) reviews to work with normal host-auth or `XAI_API_KEY` and `--probe`, opt `grewety/ai-coding-agent-skills` into `<!-- openspec-review-proof: receipt-only -->` if desired by the operator, and remediate or document the baseline Hermes `caution` findings so `finish` no longer stalls on unchanged findings. **Fail-closed alternative:** keep Level 2 (`whole-file-read`) as the default if `receipt-only` opt-in is deferred, and ship the PR-fix delta-lineage and Grok auth/probe improvements standalone.

## Scope

1. **Combine PR-fix delta lineage with checkbox-only child commits (`pr-fix-lineage.mjs` / `protected-finish.mjs`):**
   - Currently, fixing 1–3 small PR findings on top of a checkbox-only child commit forces a full 5–6 packet re-review instead of a 1-packet targeted delta review. Allow `pr-fix-lineage` to verify a targeted PR-fix commit whose parent is an accepted checkbox-only child of the reviewed implementation commit, preserving zero-waiver coverage and exact-head gates.
2. **Multi-Client Reviewer Qualification (`claude` OAuth, `codex`, `pi`, `grok`) & `--probe` Support:**
   - **Claude via OAuth (without `ANTHROPIC_API_KEY`):** Qualify `claude` using host-auth `HOME` pass-through with `ANTHROPIC_API_KEY` / `ANTHROPIC_AUTH_TOKEN` explicitly unset (mandatory for Level 2 `whole-file-read` highest isolation).
   - **Grok, Codex, and Pi under Level 1 (`receipt-only`):** Support normal host-auth (`HOME` pass-through, or explicit `XAI_API_KEY`) for `grok` under `receipt-only`, and extend `--probe` / `--probe-check` to `grok`, `codex`, and `pi` with strict 30s timeout bounds even when a client lacks a native `--max-budget-usd` flag.
   - Note: `hermes` / `hermes-dev` remains Driver/Supervisor-only and excluded from Direct-CLI review until upstream supports standalone non-gateway turn settlement.
3. **Repo Policy Opt-In (`AGENTS.md`) & Baseline Hermes Cautions:**
   - Opt `grewety/ai-coding-agent-skills/AGENTS.md` into `<!-- openspec-review-proof: receipt-only -->` so future changes can use `grok` (`packetConcurrency: 2–3`) directly.
   - Audit and remediate the baseline Hermes `skills-guard-v16` `caution` triggers in `autonomous-implementation-review` and `openspec-delivery` where safe without weakening security invariants.
4. **Tests & Synchronized Version/Docs Updates:**
   - Add positive and negative tests for checkbox-child PR-fix delta lineage and Grok host-auth / `--probe`.
   - Update all affected docs and version pins (`tests/claude-packaging.test.mjs`, `tests/openspec-routing.test.mjs`, `tests/openspec-integration.test.mjs`, `README.md`, `docs/*`).

## Hard Invariants

- Preserve exact-SHA binding, untouched-worktree integrity, fresh review sessions, and fail-closed verification on every code path.
- Never weaken Hermes security checks or bypass scanner verdicts; only remediate legitimate false-positive patterns or keep explicit disposition.

## Non-Goals

- Removing Level 2 (`whole-file-read`) support for `claude`.
- Qualifying `agy` as an isolated implementer (tracked separately in [[agy-implementer-qualification-01m8gvt1jgb0hjps603gqzqfcn]]).

## Done Looks Like

- A 3-file PR fix on top of a checkbox-only child commit qualifies for a 1-packet targeted delta review (no full 6-packet re-review).
- `grok` (`receipt-only`, `packetConcurrency: 2`) passes `--probe` and a full review cleanly.
- All 5 gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `validate:openspec --require-issue`, `git diff --check`) and independent review pass with zero findings.

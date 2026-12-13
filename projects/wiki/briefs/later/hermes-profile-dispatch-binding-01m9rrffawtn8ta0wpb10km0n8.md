---
title: Change Brief — Bind Hermes director-to-supervisor dispatch to a tracked profile contract
type: brief
project: wiki
slug: hermes-profile-dispatch-binding
change_id: hermes-profile-dispatch-binding-01m9rrffawtn8ta0wpb10km0n8
github_issue: null
lane: later
status: brief
stage: brief
track: loop-improvement
priority: 96
depends_on: none
scope_paths: runbooks/adapters/hermes.md, runbooks/adapters/README.md, runbooks/supervisor-dispatch.md, AGENTS.md
prs: []
next_action: Promote alongside B2.1 once the operator opens the next wave
worktree_head: null
updated: 2026-12-13
---

# Change Brief: Bind Hermes director-to-supervisor dispatch to a tracked profile contract

## Goal

Make Hermes Agent the intake dispatcher for this delivery wiki under Decision A1: the `default` profile acts as a **director** (read-only intake, orchestration commands, Decision Card display) and hands dispatch authority to a per-project **`<repo-slug>-supervisor`** profile that launches and monitors Drivers inside Orca or Herdr. Profile resolution is driven by tracked code and host-local bindings, never by model prose.

## Scope

1. **Resolution rule and binding of record.** `_meta/local.md` (gitignored) carries one `hermes_profile` per project, defaulting to `<project-github-repo-slug>-supervisor`. `cwd` (`--in <vault>`) is the only resolution input; the profile's `hermes profile describe` text is a mirror that must contain the vault path, project key and repo slug as literal tokens. `node scripts/wiki.mjs env-probe --json` resolves and validates the pair, failing closed on a missing profile, a mismatched description, or a binding that resolves to the director profile.
2. **Adapter-sheet reconciliation.** `runbooks/adapters/hermes.md` currently records the reactive timer as *"Unverified (manual `TRAIN.md` resume only)"* while the product skill already ships `release-train-supervisor/references/hermes-orchestrator.md` (heartbeat → `--query-file --oneshot`). State the honest position instead: Hermes owns **no** timer. `node scripts/wiki.mjs heartbeat --all-projects --json` plus a `hermes cron` pre-check supply the wakeup; Orca's `orca orchestration` mailbox (or Herdr `hc wait` / `herdr agent wait`) supplies in-flight push wakeups while a Driver runs.
3. **Tier-table honesty.** Update the `runbooks/adapters/README.md` capability matrix row for Hermes to name the qualified dispatch route and every part that remains unqualified. No Tier 1 claim without retained private qualification evidence.
4. **Director authority boundary, stated once and cross-referenced.** The director may run read-only intake commands, orchestration calls and Decision Card display; it must not write the product checkout, run `gh pr merge`, or carry a Driver phase grant. Those belong to the supervisor profile under the operator grant. `runbooks/supervisor-dispatch.md` §2 links to the single statement rather than restating it.
5. **Wiki-side qualification checklist.** Mirror the product's live-qualification steps for this vault: profile readback, `--query-file --oneshot` settling, a no-dispatch heartbeat and a synthetic dispatch under a test grant, an exact Driver handoff readback, and fail-closed behaviour for a wrong-card reply, a wrong-sender reply and an authenticated halt.

## Hard Invariants

- **Profile selection is code, never model prose.** No lane, owner, scope, priority or supervising profile may be chosen by the model from contribution text, a fuzzy description match, or a recommendation inside a handover file.
- **No analyst reuse.** The B2.2 requirements analyst never runs in `default` or in `<repo-slug>-supervisor`. While profile-level isolation is unproven, the manual review path applies; a missing isolated profile stops automation rather than falling back to the director session.
- **Untrusted-contribution containment.** The director's intake session passes only reviewed brief fields and validator output toward dispatch. Raw issue/PR bodies, comments and attachments never reach a session that holds Driver dispatch authority.
- **Zero-touch claims require evidence.** Any adapter claim of a reactive route ships with retained private qualification evidence; a failed, missing or unreadable check keeps the route disabled.
- **Public-repo hygiene.** Tracked files carry no machine-local absolute paths, single-host profile names, or credentials. Provider, vault and profile bindings stay in gitignored `_meta/local.md`.

## Non-Goals

- Provisioning the profiles themselves (host operation, recorded privately in `_meta/local.md`).
- Changing product-side OpenSpec custody, admission or `finish` publication — that stays with `enforce-reviewed-contribution-admission-01m9rpgtj11p8g6abbawhewzct` (B2.3) and `openspec-delivery`.
- Giving Hermes its own long-lived reactive timer (Decision A2 was declined).
- Replacing ADR 001 sealed Direct-CLI independent review.

## Done Looks Like

- `runbooks/adapters/hermes.md` and the README capability matrix agree with the shipped heartbeat route and name every unqualified part explicitly.
- `node scripts/wiki.mjs env-probe --json` resolves `cwd` → profile and fails closed on a missing profile, a description that does not name this vault, and a director-as-supervisor binding.
- The director/supervisor authority boundary appears once in the adapter sheet and is cross-referenced from `runbooks/supervisor-dispatch.md`.
- `_meta/local.md` documents the `<repo-slug>-supervisor` convention and the dispatch argument-vector shape.
- `node scripts/wiki-check.mjs --strict` and `node scripts/wiki.mjs reconcile` pass with no new warnings.

## Planning and evidence

Decision A1 (Hermes as coordinator only) accepted 2026-12-13. Shipped inputs: `async-decision-gates-and-hermes-orchestrator-adapter-01m9e49f0ya31y5pyx80fctn3t` (Decision Gate bridge + orchestrator adapter) and `contributed-lane-and-foreign-fork-supervision-01m9qx5rqfeqzth1f3w4qsne07` (`merge_authority: external` handoff). Consumer: B2.1–B2.4 (`projects/ai-coding-agent-skills/briefs/later/`). No dispatch or external writes granted.

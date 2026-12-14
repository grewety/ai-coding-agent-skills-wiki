---
title: Change Brief — Bind Hermes director-to-supervisor dispatch to a tracked profile contract
type: brief
project: wiki
slug: hermes-profile-dispatch-binding
change_id: hermes-profile-dispatch-binding-01m9rrffawtn8ta0wpb10km0n8
github_issue: null
lane: shipped
status: shipped
stage: implementing
track: loop-improvement
priority: 96
depends_on: none
scope_paths: runbooks/adapters/hermes.md, runbooks/adapters/README.md, runbooks/supervisor-dispatch.md
prs: []
next_action: Runbook updates in linked wiki worktree
worktree_head: 81a1e7695deb4cc0fd25794cac89f6801d0a9057
updated: 2026-12-14
shipped_date: 2026-12-14
shipped_commit: 9fc55da294ba1b04a06f25e842cec6f9c53e1a0f
receipt_sha256: none
summary: "Aligned hermes.md, adapters/README.md, and supervisor-dispatch.md with 1.29.0 (vault_root, project_key) profile resolution, Hermes 1.0.3 dispatch shape, director authority boundary, and Tier 2 honesty (Claude Opus 5.5 R1 0-finding approved)"
---

# Change Brief: Bind Hermes director-to-supervisor dispatch to a tracked profile contract

## Goal

Make Hermes Agent the intake dispatcher for this delivery wiki under Decision A1: the `default` profile acts as a **director** (read-only intake, orchestration commands, Decision Card display) and hands dispatch authority to a per-project **`<repo-slug>-supervisor`** profile (`wiki-supervisor` for `project: wiki`) that launches and monitors Drivers inside Orca or Herdr. Profile resolution is driven by tracked code and host-local bindings, never by model prose.

## Cross-Project Sequencing

This wiki brief edits **adopter-owned runbooks only** and runs in parallel with B2.1 in Wave 2 after `hermes-supervisor-profile-binding-01m9rs7mhm3630wn6djqgwn4hn` ships in `ai-coding-agent-skills` and this vault upgrades via `delivery-wiki upgrade --replace-runtime`.

## Scope

1. **Resolution rule and binding of record (`runbooks/adapters/hermes.md`):**
   - Document that `_meta/local.md` carries optional `hermes_profile` per project, defaulting to `<project-github-repo-slug>-supervisor` for repo-backed projects and `wiki-supervisor` for `project: wiki` (which has no `repository` entry).
   - Resolution uses `(vault_root / cwd, project_key)`—not `cwd` alone—with `hermes profile describe <profile>` plain-text output serving as the human/kanban mirror carrying the vault path, project key, and repo slug as literal tokens.
   - Document the valid Hermes 1.0.3 dispatch shape: `hermes -p <profile> chat --in <vault> --query-file <owner-private-query-file> --oneshot`.
2. **Adapter-sheet reconciliation (`runbooks/adapters/hermes.md`):**
   - Replace the stale reactive-timer note with the honest position matching upstream `hermes-orchestrator.md`: Hermes owns **no** timer; `node scripts/wiki.mjs heartbeat --all-projects --json` plus a `hermes cron` pre-check supply the wakeup, and Orca `orca orchestration` (or Herdr `hc wait` / `herdr agent wait`) supplies in-flight push wakeups while a Driver runs.
   - Preserve the required `## Capabilities` table rows (`Role`, `Reactive timer`, `Pane control`) enforced by `wiki-check.mjs`.
3. **Tier-table honesty (`runbooks/adapters/README.md`):**
   - Update the Hermes capability matrix row to name the qualified dispatch route and keep Hermes at `Tier 2` (and every unqualified part named explicitly) until private qualification evidence is retained.
4. **Director authority boundary, stated once and cross-referenced (`runbooks/adapters/hermes.md`, `runbooks/supervisor-dispatch.md`):**
   - State once in `runbooks/adapters/hermes.md` that the director runs read-only intake commands, orchestration calls, and Decision Card display—never writing the product checkout, running `gh pr merge`, or carrying a Driver phase grant—and cross-reference it from `runbooks/supervisor-dispatch.md` §2.
5. **Wiki-side qualification checklist & verification:**
   - Mirror the product's live-qualification steps in `runbooks/adapters/hermes.md` (profile readback, `chat --query-file --oneshot` settling, no-dispatch heartbeat + synthetic test grant, Driver handoff readback, wrong-card/wrong-sender/halt fail-closed behavior).
   - Verify local `_meta/local.md` matches the upgraded `vault-local.md` contract and passes `node scripts/wiki.mjs env-probe --json` against the upgraded runtime.

## Hard Invariants

- **Do not touch `scripts/**`:** Managed `@grewety/delivery-wiki` runtime files upgrade only via `delivery-wiki upgrade --replace-runtime`.
- **Profile selection is code, never model prose.** No lane, owner, scope, priority, or supervising profile may be chosen by the model from contribution text, a fuzzy description match, or a recommendation inside a handover file.
- **No analyst reuse.** The B2.2 requirements analyst never runs in `default` or in `<repo-slug>-supervisor`. While profile-level isolation is unproven, the manual review path applies; a missing isolated profile stops automation rather than falling back to the director session.
- **Untrusted-contribution containment.** The director's intake session passes only reviewed brief fields and validator output toward dispatch. Raw issue/PR bodies, comments, and attachments never reach a session that holds Driver dispatch authority.
- **Zero-touch claims require evidence.** Any adapter claim of a reactive route ships with retained private qualification evidence; a failed, missing, or unreadable check keeps the route disabled.
- **Public-repo hygiene.** Tracked files carry no machine-local absolute paths, single-host profile names, or credentials. Provider, vault, and profile bindings stay in gitignored `_meta/local.md`.

## Non-Goals

- Provisioning the profiles themselves (host operation, recorded privately in `_meta/local.md`).
- Editing `AGENTS.md` or managed `scripts/**` in this vault.
- Changing product-side OpenSpec custody, admission, or `finish` publication — owned by `hermes-supervisor-profile-binding-01m9rs7mhm3630wn6djqgwn4hn`, `enforce-reviewed-contribution-admission-01m9rpgtj11p8g6abbawhewzct` (B2.3), and `openspec-delivery`.
- Giving Hermes its own long-lived reactive timer (Decision A2 was declined).
- Replacing ADR 001 sealed Direct-CLI independent review.

## Done Looks Like

- `runbooks/adapters/hermes.md` and `runbooks/adapters/README.md` agree with the shipped heartbeat/orchestrator route, preserve required capability rows, and name every unqualified part explicitly.
- The director/supervisor authority boundary appears once in `runbooks/adapters/hermes.md` and is cross-referenced from `runbooks/supervisor-dispatch.md`.
- After `hermes-supervisor-profile-binding-01m9rs7mhm3630wn6djqgwn4hn` ships and the vault runtime is upgraded, `node scripts/wiki.mjs env-probe --json` resolves `(cwd, project_key)` → profile and fails closed when Hermes dispatch is configured with a missing profile, a description not naming this vault, or a director-as-supervisor binding.
- `node scripts/wiki-check.mjs --strict` and `node scripts/wiki.mjs reconcile` pass with no new warnings.

## Planning and evidence

Decision A1 (Hermes as coordinator only) accepted 2026-12-13. Shipped inputs: `async-decision-gates-and-hermes-orchestrator-adapter-01m9e49f0ya31y5pyx80fctn3t` (Decision Gate bridge + orchestrator adapter) and `contributed-lane-and-foreign-fork-supervision-01m9qx5rqfeqzth1f3w4qsne07` (`merge_authority: external` handoff). Upstream runtime prerequisite: `hermes-supervisor-profile-binding-01m9rs7mhm3630wn6djqgwn4hn`. Consumer: B2.1–B2.4 (`projects/ai-coding-agent-skills/briefs/later/`). No dispatch or external writes granted.

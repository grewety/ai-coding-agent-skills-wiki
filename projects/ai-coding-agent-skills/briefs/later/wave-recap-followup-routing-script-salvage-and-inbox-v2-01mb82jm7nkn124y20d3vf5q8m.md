---
title: "Change Brief — Wave-recap dual-track follow-up routing, ad-hoc script salvage, and structured inbox v2"
type: brief
project: ai-coding-agent-skills
slug: wave-recap-followup-routing-script-salvage-and-inbox-v2
change_id: wave-recap-followup-routing-script-salvage-and-inbox-v2-01mb82jm7nkn124y20d3vf5q8m
github_issue: null
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-bus.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-transition.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-skill-doctor.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation-adapters.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/brief-custody.md, skills/delivery-operations/wiki-delivery-sync/references/wave-friction.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md, skills/delivery-operations/release-train-supervisor/references/wave-train.md, skills/delivery-operations/release-train-supervisor/scripts/wave-recap-proof.mjs, skills/delivery-operations/release-train-supervisor/scripts/runner-integration.mjs, skills/delivery-operations/AGENTS.md, openspec/specs/delivery-wiki-recap/spec.md, openspec/specs/delivery-wiki/spec.md, openspec/specs/release-train-supervision/spec.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, docs/delivery-operations.md, tests/
scope_specs: delivery-wiki-recap, delivery-wiki, release-train-supervision
lane: later
status: brief
stage: brief
track: loop-improvement
priority: 25
depends_on: brief-ship-inbound-link-rebasing-and-wave-recap-schema-clarity-01mb6f2hcbqbwkcwte3g99mfjp
prs: []
next_action: Review scope and promote to next when ready
worktree_head: null
updated: 2027-01-01
---

# Change Brief: Wave-recap dual-track follow-up routing, ad-hoc script salvage, and structured inbox v2

## Goal

Close the end-of-wave recap follow-up gap so `wave-recap` and `release-train-supervisor` automatically turn observed telemetry, repeated ad-hoc scripts, and retrospective findings into routed follow-up briefs—zero-touch in `auto_approve` / Wave-Train mode—without silent drops:

1. **Framework-wide / process findings -> `openspec-delivery` inbox (structured v2):** General reliability, speed, roundtrip, token-efficiency, and salvaged reusable `.mjs`/CLI improvements valuable to foreign projects using `openspec-delivery` are sanitized and submitted to the configured `openspec-delivery` hub inbox (`inbox-submit`) with **insights + possible solution recommendation** (strictly untrusted `Later` intake).
2. **Project-specific findings -> Portfolio-split project briefs:** Project-local improvements, product-local salvaged scripts, and local control-plane tweaks (`projects/wiki/`) are routed directly into `projects/<target_project>/briefs/later/` split by the owning project across the current wiki portfolio rather than lumped into the wave's single `--project`.
3. **Richer recap sources & ad-hoc script salvage detection:** Automatically pull existing unused telemetry (`usage-telemetry.json`, `skill-doctor` summary, multi-wave recurrence) and detect throwaway `.mjs`/`.sh`/`.ps1` or repeated inline `node -e` / `python -c` scripts recreated from scratch across runs so they are salvaged into permanent deterministic CLI helpers.
4. **Rotation-safe multi-session accumulation & resumable closeout:** Guarantee zero lost observations, token telemetry, or ad-hoc script salvage candidates across multi-rotation waves (`>= 65%` mid-wave rotations) and crash/rotation recovery mid-closeout.

## Scope

1. **Structured `inbox-submit` / `inbox-drain` v2 envelope (`wiki-bus.mjs`, `wiki-transition.mjs`, `wiki-help.mjs`):**
   - Keep `schema_version: 1` envelopes backward-compatible and add optional `schema_version: 2` sanitized fields: `category` (`reliability`, `speed`, `roundtrips`, `token-efficiency`, `script-salvage`, `review-gate`, `adapter`, `docs`), `insights` (observed pattern, impact, why it generalizes across `openspec-delivery` adopters), `recommended_solution` (proposed fix or reusable helper design), optional `salvaged_artifact` (sanitized summary of repeated ad-hoc script purpose/behavior, zero raw paths/secrets), and `source_wave` (opaque wave ID + recap SHA-256).
   - Allow safe standard prose punctuation (periods, colons, slashes in repo-relative references, parentheses, quotes) while strictly preserving secret, token, private-path, username, and control-character rejection (`scanHygiene` + path/secret guards).
   - Render `insights`, `recommended_solution`, and `salvaged_artifact` directly into the drained `Later` brief body (`## Goal`, `## Observed Insights (Untrusted Intake)`, `## Proposed Solution Direction`) instead of emitting blank headings.
2. **Recap source expansion, rotation-safe accumulation & ad-hoc script salvage detector (`wiki-wave-recap.mjs`, `wiki-skill-doctor.mjs`, `session-rotation.mjs`, `session-rotation-adapters.mjs`):**
   - Add optional/auto-discovered read-only recap inputs: accumulated per-rotation `usage-telemetry.json` slices (merging stages across rotations in `$RECORDS_ROOT/waves/<wave_id>/` without clobbering prior sessions), offline `skill-doctor` summary (per-skill retries, failed commands, reverts), and cross-wave recurrence scan across recent `logs/wave-recaps/<project>/`.
   - Extend mid-wave rotation (`session-rotation.mjs rotate --mid-wave`) to flush the retiring session's final `retro-note` entries, session telemetry slice / log reference, and any observed ad-hoc script salvage candidates atomically into `$RECORDS_ROOT/waves/<wave_id>/` before successor launch, while keeping the full append-only `retrospective-notes.jsonl` (not only the truncated `carried_wave_observations` digest) as the authoritative closeout input.
   - Add bounded, privacy-safe ad-hoc script recurrence detection in `wiki-skill-doctor.mjs` / `wave-recap` (flagging repeated writes/executions of throwaway `.mjs`/`.sh`/`.ps1` scratch scripts or repeated inline `node -e` / `python -c` commands by normalized purpose/signature across sessions, rotations, or waves) as a first-class operational candidate (`repeated_adhoc_script`) for salvage into either `openspec-delivery` or the target project.
3. **Dual-track post-recap routing, resumable closeout journal & zero-touch `auto_approve` default (`wiki-wave-recap.mjs`, `wiki.mjs`, `release-train-supervisor`):**
   - Add structured `follow_ups` disposition support (preview by default; `--commit` support on `wave-recap` so vaults using explicit `VAULT_STATE` can commit recap + routed briefs cleanly) backed by an append-only per-wave closeout routing journal under `$RECORDS_ROOT/waves/<wave_id>/` keyed by stable finding/friction key so a mid-closeout rotation or retry resumes idempotently without losing or duplicating `inbox-submit` envelopes or portfolio briefs:
     - `target: "upstream-inbox"` -> sanitize, deduplicate, and publish via `inbox-submit` to the configured `openspec-delivery` hub `incoming/` directory, recording `envelope_id` + `payload_sha256` into `framework_relay_status` / `relay_evidence`.
     - `target: "project"` + `target_project: <portfolio-project-key>` -> deduplicate and mint/update `projects/<target_project>/briefs/later/<change_id>.md` split by target project across the portfolio (or record `merged_into: <existing_change_id>`).
     - `target: "none"` -> explicit rationale honoring the anti-self-perpetuation stop rule.
   - Update `release-train-supervisor` (`SKILL.md`, `references/self-improvement-loop.md`, `references/wave-train.md`, `wave-recap-proof.mjs`, `runner-integration.mjs`) so that:
     - Under active `auto_approve` / Wave-Train mode, non-destructive recap routing (committed recap, portfolio-split `Later` briefs, and sanitized `inbox-submit` to `openspec-delivery` inbox) executes automatically without operator confirmation.
     - The legacy direct-write `skills_wiki_root` relay is unified onto the target-hosted `inbox-submit` bus (eliminating uncommitted writes in external checkouts).
     - Q5 (`headroom_pressure`) includes the standing **guardrail-fitness audit rule**: whenever any cap/guardrail triggers or crowds headroom, test whether it reflects a real external/platform cliff vs. an outdated self-imposed cap and route a guardrail-modernization brief instead of contorting code or prose.
     - Every actionable recap finding has an audited disposition recorded in the recap artifact (`upstream_inbox`, `project_brief`, `merged_into`, `pitfall`, or `no_action`).

## Hard Invariants

- **Rotation safety & crash idempotency:** Multi-rotation waves never overwrite or drop prior rotations' observations, telemetry slices, or ad-hoc script salvage records; resuming closeout after a rotation or interruption never duplicates already-submitted `inbox-submit` envelopes or minted portfolio briefs.
- **Untrusted intake boundary:** Routed `inbox-submit` envelopes and drained `Later` briefs remain strictly untrusted advisory data; they never grant dispatch, merge, spend, or extension authority.
- **Zero-secret & zero-private-path hygiene:** All `insights`, `recommended_solution`, `salvaged_artifact`, and `follow_ups` text must pass strict hygiene/path/credential rejection before leaving the local vault or entering tracked files.
- **Backward compatibility:** Existing v1 `inbox-submit` envelopes, v1 `verification.json` / `friction.json`, and 7-key `RETROSPECTIVE_KEYS` recaps continue to validate cleanly.
- **Anti-self-perpetuation stop rule:** Only real objective triggers (measured friction/drift/review-gate failures, headroom warnings against enforced caps, recurring ad-hoc scripts, or verified speed/token bottlenecks) create follow-up briefs; empty signal halts cleanly.
- **Repository limits:** Respect `scripts/limits.json` byte/line/file caps across `wiki-delivery-sync`, `release-train-supervisor`, `openspec/specs/`, and cumulative `AGENTS.md` chains (split helpers cleanly if any script nears its cap).

## Non-Goals

- Auto-promoting or auto-dispatching untrusted incoming inbox items on the receiving hub without the hub's own review/promotion gates.
- Sending raw session transcripts, raw scratch script source code containing host paths/secrets, or unredacted logs across vaults.

## Done Looks Like

- `inbox-submit` / `inbox-drain` supports structured v2 payloads carrying `category`, `insights`, `recommended_solution`, `salvaged_artifact`, and `source_wave`, populating the drained `Later` brief body cleanly while rejecting secrets and private paths.
- Multi-rotation waves durably accumulate `retrospective-notes.jsonl`, per-rotation `usage-telemetry.json` slices, and ad-hoc script salvage signals across every `--mid-wave` rotation under `$RECORDS_ROOT/waves/<wave_id>/`, and closeout routing resumes idempotently after a mid-closeout rotation with zero lost insights or duplicate submissions.
- `wave-recap` ingests accumulated telemetry, `skill-doctor` / ad-hoc repeated-script signals, and multi-wave recurrence, supports `--commit`, and routes findings across `upstream-inbox` (`openspec-delivery`) and portfolio-split `projects/<target_project>/briefs/later/` with an audited per-finding disposition ledger.
- In `release-train-supervisor` `auto_approve` / Wave-Train mode, end-of-wave recap + dual-track routing runs zero-touch by default with unit and integration tests passing on Linux, macOS, and Windows.

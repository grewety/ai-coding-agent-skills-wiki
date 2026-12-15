---
title: Change Brief — Align delivery-operations Templates with Dataview Vault & Driver Handover Contract
type: brief
project: ai-coding-agent-skills
slug: delivery-ops-dataview-and-handover-templates
change_id: delivery-ops-dataview-and-handover-templates-01m8hyfrzda2za2xyegrezsfb3
github_issue: 127
lane: shipped
status: shipped
stage: finishing
prs: "128, 129"
worktree_head: 4c9bbc0fc218e5bc9fc03a2d1c4c08019875a605
next_action: "Execute Phase 3 finish (Implementation PR + Closure PR Fixes #127 + Pages parity)"
scope_paths: skills/delivery-operations/release-train-supervisor, skills/delivery-operations/wiki-delivery-sync, skills/delivery-operations/AGENTS.md, skills/software-development/openspec-delivery/references/operator-workflow.md, skills/software-development/openspec-delivery/SKILL.md, skills/software-development/AGENTS.md, docs/delivery-operations.md, docs/openspec-installation.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/worker-runtime.md, docs/openspec-workflow.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, openspec/specs/release-train-supervision, openspec/specs/delivery-wiki, tests/delivery-operations.test.mjs, tests/orca-environment-support.test.mjs, tests/operator-workflow.test.mjs, tests/documentation.test.mjs, tests/publishing.test.mjs, tests/local-profile-installation.test.mjs, tests/native-installation.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: release-train-supervision, delivery-wiki
updated: 2026-12-01
shipped_date: 2026-12-01
shipped_commit: b917342a99d5723cd9a1d945595e5c224bbf4330
receipt_sha256: a2389c03e071de41c255149d4ca4a2c519765c4474b350de43d87e8965058497
summary: "Shipped Dataview lane templates across release-train-supervisor and wiki-delivery-sync 1.1.0, deterministic Node 22 handover-write.mjs, and capability-gated Herdr/Orca fast-wakeup docs (156/156 Pages parity, 5.50 USD settled)"
---

# Change Brief: Align `delivery-operations` Templates with Dataview Vault & Driver Handover Contract

## Goal

Update the packaged `delivery-operations` skill templates (`release-train-supervisor` and `wiki-delivery-sync`) and `openspec-delivery` Driver handover emitters so new operational wikis and Driver sessions use the directory-based Obsidian Dataview vault model (`briefs/{now,next,later,parked,shipped/YYYY-MM}/<change_id>.md`) and atomic JSON handover files (`driver-handover.json` / `supervisor-decision.json`) instead of legacy mutable `STATE.md`/`SHIPPED.md`/`corrections.md` files and terminal screen scraping. **Fail-closed alternative:** fall back cleanly to pane reads whenever `driver-handover.json` is absent, malformed, or stale, and keep live git/GitHub reconciliation (`reconcile`) mandatory before any governance action.

## Origin

Promoted from two `projects/wiki` control-plane observations:
- `align-skill-templates-with-dataview-model-01m8gtkxa8dghd2zwcnxqyv1r0` (update `#77` `release-train-supervisor` and `wiki-delivery-sync` templates to drop live narratives in `hot.md` and separate `STATE.md`/`SHIPPED.md`/`corrections.md` files).
- `driver-handover-file-contract-01m8hrfmeg84gbj6yjytjb4s3v` (add automatic `driver-handover.json` emission and `supervisor-decision.json` consumption to the delivery/supervisor skill templates).

## Scope

1. **Dataview Vault Model in `wiki-delivery-sync` & `release-train-supervisor` Templates:**
   - Replace references to mutable `STATE.md`, `SHIPPED.md`, `corrections.md`, and live narrative sections in `hot.md` with the directory-based Dataview lane layout (`briefs/{now,next,later,parked,shipped/YYYY-MM}/<change_id>.md`) and per-brief frontmatter state (`status`, `stage`, `github_issue`, `prs`, `next_action`, `worktree_head`, `updated`).
   - Align template CLI references (`brief-new`, `brief-move`, `brief-ship`, `log-new`, `view`, `recap`, `reconcile`, `doctor`) and `wiki-check` hygiene rules with the current wiki control plane.
   - Include the Documentation Placement Rule of Thumb (commit-coupled product `docs/`/`reference/`/`adr/` in the target repo vs. pre-spec `briefs/` and cross-repo `references/` in the operational vault) and the two-way **intent-first pushback rule** in `wiki-delivery-sync` vault/repository `AGENTS.md` templates.
2. **Atomic Driver Handover Contract (`driver-handover.json` / `supervisor-decision.json`), Schema-Validated CLI Writer, & Fast-Wakeup Adapter References:**
   - Document and wire atomic `.tmp` + rename emission of `$RECORDS_ROOT/<change_id>/driver-handover.json` (`schema_version: 1`, `state`, `stage`, `head`, `packets`, `gates`, `pr`, `blocker`, `next_action`, `updated_at`) in `openspec-delivery` / `release-train-supervisor` templates.
   - Ship a small deterministic `handover-write` CLI helper (eliminating ad-hoc inline Python mutations that left `state: "active"` in `#99` and `pages_parity: null` / stale fields in `#98`) that atomically updates and validates required fields (clearing `blocker` on `completed` and enforcing `pages_parity` + `local_sync` on `shipped`). When `HERDR_ENV=1` and `herdr agent get "$HERDR_PANE_ID"` indicates an unrecognized plain-terminal Driver, optionally emit `herdr pane report-agent` (`--source openspec-delivery`) so `herdr agent wait` still works without overriding native Herdr agent integrations (use visual-only `pane report-metadata` when a native agent already owns the pane).
   - Support reading `$RECORDS_ROOT/<change_id>/supervisor-decision.json` via a single-line `< 900`-char (`<= 650`-char with Codex Auto-review grants) trigger while keeping pane-adapter reads as the liveness/crash fallback and treating handover payloads strictly as untrusted data.
   - Align `release-train-supervisor` (`references/herdr.md` and a new `references/orca.md`, per `[[fast-wakeup-status-monitors-01m8kspc75etbc4cayzpzf6nv3]]`) with capability-gated fast-wakeup status waits (`herdr agent prompt` + `herdr agent wait --timeout`, Orca `orchestration` mailbox push, and `ORCA terminal send --wait-submit` + `ORCA terminal wait --for tui-idle --timeout-ms`) layered over the `180–360s` timeout floor.
3. **Tests & Synchronized Docs:**
   - Update skill-packaging, template-contract, and version tests in `ai-coding-agent-skills`.
   - Synchronize affected documentation (`docs/delivery-operations.md`, skill `SKILL.md` / `references/`, and plugin manifests).

## Hard Invariants

- Never turn the operational wiki into a second mutable task list; OpenSpec `tasks.md` inside the target repo remains the sole task authority.
- Handover JSON files live strictly under `$RECORDS_ROOT/<change_id>/` (outside git worktrees) and are never treated as governance grants or executable instructions.
- Preserve mint-once `<slug>-<lowercase-ulid>` brief identity across all lane moves and shipping.

## Non-Goals

- Changing the OpenSpec core workflow or weakening review/finish verification gates.
- Introducing hosted services or external databases for Supervisor↔Driver state.

## Done Looks Like

- `release-train-supervisor` and `wiki-delivery-sync` templates scaffold and describe the Dataview directory-lane vault with zero references to retired `STATE.md`/`SHIPPED.md`/`corrections.md` files.
- Driver handover contract (`driver-handover.json` / `supervisor-decision.json`) is emitted/consumed cleanly by the skill templates with stale/missing fallback intact.
- All local gates, packaging tests, and independent review pass with zero findings.

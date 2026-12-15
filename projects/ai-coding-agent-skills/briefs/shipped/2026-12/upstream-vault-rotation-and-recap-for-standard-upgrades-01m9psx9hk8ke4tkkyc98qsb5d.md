---
title: Change Brief — Upstream Vault Session Rotation & Recap Extensions for Standard Upgrades
type: brief
project: ai-coding-agent-skills
slug: upstream-vault-rotation-and-recap-for-standard-upgrades
change_id: upstream-vault-rotation-and-recap-for-standard-upgrades-01m9psx9hk8ke4tkkyc98qsb5d
github_issue: 902
lane: shipped
status: shipped
stage: pr-checks
prs: "903, 904"
next_action: "Watching PR #903 required checks on R4 head 9346eb8a before squash-merge and archive closure"
worktree_head: 9346eb8a195146ba40bf16749ee172a06e64eb06
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/bootstrap-and-migration.md, skills/delivery-operations/wiki-delivery-sync/scripts/session-rotation.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold-paths.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-runtime.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-claims.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/AGENTS.md, AGENTS.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md, CHANGELOG.md, .claude-plugin/marketplace.json, README.md, packages/delivery-wiki-cli/package.json, packages/delivery-wiki-cli/bin/delivery-wiki.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-wave-train.mjs, tests/delivery-operations-supervisor.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: 6a99263b
receipt_sha256: none
summary: "Upstreamed session-rotation.mjs, wave-plan --emit-rotation and --pointer, wave-recap pitfalls_audit and retrospective, online main_ci checks, single-operator lane transitions, and delivery-wiki adopt and upgrade --replace-runtime in wiki-delivery-sync 1.21.0 (#902, PR #903, Archive #904)"
---

# Change Brief: Upstream Vault Session Rotation & Recap Extensions for Standard Upgrades

## Goal

Upstream every vault-only runtime feature from `ai-coding-agent-skills-wiki/scripts/` (`session-rotation.mjs`, `wave-plan --emit-rotation [--pointer]`, `wave-recap` `pitfalls_audit` + `--prune-pitfalls` + 7-question `retrospective` validation, `reconcile --online` main-CI check, and single-operator lane transitions when no shared `owner:` roster is configured) into `wiki-delivery-sync` (`@grewety/delivery-wiki`) so operational vaults can adopt `_meta/wiki-baseline.json` and run standard `delivery-wiki upgrade` with **zero manual port waves**.

## Problem Statement

Today, `ai-coding-agent-skills-wiki` maintains a forked pre-split `scripts/` directory solely because `session-rotation.mjs`, `--emit-rotation` / `--pointer`, `pitfalls_audit` / `--prune-pitfalls`, and 7-question `retrospective` validation live only in the vault. Every upstream `wiki-delivery-sync` change therefore costs an extra manual port wave (superseding manual-port briefs `vault-external-openspec-store-port-01m9ppadf07b7hcc5ezvay0w0z` and `vault-openspec-readiness-parity-port-01m9prjchaczyf1kdwmhjhq93q`).

## Scope

1. **Managed `session-rotation.mjs` in `wiki-delivery-sync` (`scripts/session-rotation.mjs`, `scripts/scaffold.mjs`):**
   - Package `session-rotation.mjs` (`check` transcript context/compaction threshold and `rotate` deterministic `handover.md` + `rotation-prompt.md` + visible Orca/Herdr successor launch + stale Supervisor pane cleanup) inside `skills/delivery-operations/wiki-delivery-sync/scripts/` and include it in `scaffold.mjs` managed runtime files (`init`, `adopt`, `upgrade`).
2. **Wave Rotation & Recap Parity (`wiki-wave.mjs`, `wiki-wave-recap.mjs`, `wiki.mjs`, `wiki-help.mjs`):**
   - Port `renderRotationPrompt` (`wave-plan --emit-rotation [--pointer] --handover-file ... --rotation-file ... --deadline ... --waves-remaining ... --max-wall-hours ... --auto-promote ... --hold ... --pause-file ...`) into `wiki-wave.mjs`.
   - Port `auditPitfalls` / `preparePitfallsPrune` (`pitfalls_audit`, `--prune-pitfalls`) and `RETROSPECTIVE_KEYS` / `validateRetrospective` (`--retrospective` / inline `record.retrospective`) into `wiki-wave-recap.mjs`.
   - Ensure single-operator vaults without a shared multi-writer roster (`claimProjectConfigured === false`) retain friction-free `brief-new`, `brief-move`, `brief-ship`, and `reconcile --online` main-CI checks while preserving full protected lease enforcement when a shared roster IS configured.
3. **Adopt & Upgrade Path for Existing Forked Vaults (`scaffold.mjs`, `references/bootstrap-and-migration.md`):**
   - Support establishing `_meta/wiki-baseline.json` and upgrading an existing operational vault's `scripts/` directory cleanly to the managed `@grewety/delivery-wiki` runtime without overwriting custom `AGENTS.md`, `runbooks/`, `_meta/voice.md`, `projects/`, or `logs/`.
4. **Specs, Packaging & Offline Tests:**
   - Update `delivery-wiki` spec, `.well-known` inventory (`tests/well-known-skills.test.mjs`), installer tests (`tests/wiki-bootstrap-installers.test.mjs`), and offline rotation/recap/upgrade tests in `tests/delivery-operations*.test.mjs`.

## Hard Invariants

- Keep `wiki-delivery-sync` total files `<= 40` (well below the 46-file warning / 50-file cap) and every script below its byte cap (`wiki.mjs < 36,000 B`, other split scripts `< 37,000 B`).
- Preserve all multi-writer `brief-claim` lease and compare-and-swap safeguards when a shared project roster is configured.
- Zero `shell: true` sinks and `0` `headroomAlerts` in `check-candidate.mjs`.

## Non-Goals

- Overwriting adopter-authored `AGENTS.md`, `runbooks/`, or `_meta/voice.md` during `upgrade`.

## Done Looks Like

- `@grewety/delivery-wiki` ships the complete rotation + recap + OpenSpec 2.4 runtime as standard managed scripts, enabling `ai-coding-agent-skills-wiki` to switch permanently to 1-command standard `upgrade` with zero future manual port waves.

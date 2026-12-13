---
title: Change Brief — Adopt Standard delivery-wiki Baseline & Upgrade Workflow
type: brief
project: wiki
slug: adopt-standard-delivery-wiki-baseline-and-upgrade
change_id: adopt-standard-delivery-wiki-baseline-and-upgrade-01m9psx9kkngte51h4fmn11v0w
github_issue: null
prs: []
lane: shipped
status: shipped
stage: implementing
next_action: Run wiki-delivery-sync 1.21.0 adopt and verify strict checks in linked worktree
worktree_head: null
track: loop-improvement
priority: 96
depends_on: none
scope_paths: _meta, scripts, runbooks/supervisor-dispatch.md
scope_specs: none
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: ba779dd00fad8d00f5d080d734983995bcb4507e
receipt_sha256: none
summary: "Adopted @grewety/delivery-wiki 1.21.0 managed baseline (_meta/baseline/1.json, scripts/runtime-manifest.json, split runtime) and documented 1-command upgrade --replace-runtime"
---

# Change Brief: Adopt Standard delivery-wiki Baseline & Upgrade Workflow

## Goal

Migrate this operational wiki (`ai-coding-agent-skills-wiki`) from its legacy forked pre-split `scripts/` runtime onto the standard `@grewety/delivery-wiki` baseline (`_meta/wiki-baseline.json` + `scaffold.mjs upgrade`), eliminating manual vault-port waves permanently (superseding `vault-external-openspec-store-port-01m9ppadf07b7hcc5ezvay0w0z` and `vault-openspec-readiness-parity-port-01m9prjchaczyf1kdwmhjhq93q`).

## Prerequisite

- Upstream brief `upstream-vault-rotation-and-recap-for-standard-upgrades-01m9psx9hk8ke4tkkyc98qsb5d` (and its OpenSpec 2.4 readiness prerequisites) has shipped in `grewety/ai-coding-agent-skills` and synced locally.

## Scope

1. Run the shipped `wiki-delivery-sync` `1.21.0` (`@grewety/delivery-wiki` `1.21.0`) `adopt` workflow (`node "$WIKI_SKILL/scripts/wiki.mjs" adopt --root <vault> --dry-run` -> `--confirm --preview-id <id> --acknowledge-customizations`) against this vault to establish `_meta/baseline/1.json` and `scripts/runtime-manifest.json` and replace the legacy monolithic `scripts/*.mjs` fork (removing obsolete vault-only `scripts/*.test.mjs` if unowned) with the split, managed upstream runtime (`session-rotation.mjs`, `env-probe`, `heartbeat`, `portfolio-digest`, `issue-intake`, and full OpenSpec 2.4 store/pointer/schema/drift/lifecycle support).
2. Preserve all vault-authored policy and content files (`AGENTS.md`, `_meta/voice.md`, gitignored `_meta/local.md`, `runbooks/**`, `projects/**`, `logs/**`, `.github/workflows/wiki-check.yml`) and update `runbooks/supervisor-dispatch.md` to document standard 1-command `delivery-wiki upgrade --replace-runtime` after upstream `wiki-delivery-sync` releases.
3. Verify `node scripts/wiki-check.mjs --strict`, `node scripts/wiki.mjs doctor`, `node scripts/wiki.mjs reconcile`, `delivery-wiki env-probe --json`, and the vault test suite on Linux, macOS, and Windows (`wiki-check` GitHub Actions green).

## Hard Invariants

- Zero loss of session-rotation (`scripts/session-rotation.mjs`), `--emit-rotation --pointer`, `pitfalls_audit`, 7-question `retrospective`, or single-operator brief commands.
- Public-repo hygiene: `_meta/local.md` remains gitignored and untracked; `node scripts/wiki-check.mjs --strict` passes.

## Non-Goals

- Requiring a multi-writer shared lease branch on this single-operator vault.

## Done Looks Like

- `ai-coding-agent-skills-wiki` carries a verified `_meta/wiki-baseline.json` and managed `scripts/` directory at the latest `@grewety/delivery-wiki` release, all checks and hosted CI pass, and future `wiki-delivery-sync` releases upgrade this vault in one standard command with zero port waves.

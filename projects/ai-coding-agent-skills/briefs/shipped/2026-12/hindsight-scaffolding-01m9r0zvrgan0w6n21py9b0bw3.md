---
title: Change Brief — Scaffold Opt-In Hindsight Episodic Memory Isolation & Role Gating in delivery-wiki
type: brief
project: ai-coding-agent-skills
slug: hindsight-scaffolding
change_id: hindsight-scaffolding-01m9r0zvrgan0w6n21py9b0bw3
github_issue: 933
lane: shipped
status: shipped
stage: merged
prs: "936, 937"
next_action: "Merged PR #936 at fa946c43; archiving Wave 133 changes"
worktree_head: fa946c431a433e5d6c57447c5b25bc6a390c9b59
priority: 85
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/templates/vault-local.md, skills/delivery-operations/wiki-delivery-sync/templates/repository-local.md, skills/delivery-operations/wiki-delivery-sync/templates/vault-agents.md, skills/delivery-operations/wiki-delivery-sync/templates/repository-agents.md, openspec/specs/delivery-wiki/spec.md, tests/wiki-bootstrap-installers.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-wave-train.mjs, .claude-plugin/marketplace.json, packages/delivery-wiki-cli/package.json, CHANGELOG.md, skills/delivery-operations/AGENTS.md, README.md, AGENTS.md, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: e217fd50ff6851651730e23d525dfca9991cffcf
receipt_sha256: none
summary: "Added opt-in tools-only Hindsight episodic memory scaffolding, fail-closed role exclusions, tracked leak detection/redaction in wiki-check, and synchronized wiki-delivery-sync 1.26.0 and delivery-operations 1.33.0 (#933, PR #936, Archive #937)."
---

# Change Brief: Scaffold Opt-In Hindsight Episodic Memory Isolation & Role Gating in delivery-wiki

Follows operational pattern in `projects/wiki/briefs/shipped/2026-11/external-memory-bank-isolation-and-role-gating-01m8kw39efxe0e5xyzm2qh6jkz.md`.

## Goal

1. Add opt-in **Hindsight external episodic memory** scaffolding and role-gating templates to `wiki-delivery-sync` (`scaffold.mjs`, `templates/`, `references/local-environment-onboarding.md`, `SKILL.md`) so newly scaffolded or upgraded delivery wikis and target product repositories automatically get safe, isolated memory-bank configuration patterns across **Antigravity (`agy`)**, **Hermes**, **Codex**, and **Claude Code**.
2. Enforce **tools-only** bank isolation (`memory_mode: "tools"`, `auto_recall: false`, `auto_retain: false`), URL-path bank locking (`<hindsight-origin>/mcp/<repo-slug>/` Single-Bank per product repo; `<hindsight-origin>/mcp/` + `X-Bank-Id: wiki-shared` Multi-Bank root for wiki Supervisors), role exclusions (Autonomous Drivers disable external memory; Independent Reviewers forbid all memory plugins/mounts), and `wiki-check.mjs` leak prevention (`HINDSIGHT_API_KEY`, private memory origins, and host-local `.agents/plugins/local-memory/` configs kept out of tracked files and recorded only in gitignored `_meta/local.md` or local workspace configs).

## Scope

1. **Scaffold & Onboarding Templates (`skills/delivery-operations/wiki-delivery-sync/`):**
   - Update `templates/vault-local.md` and `templates/repository-local.md` with private Hindsight bank-routing & secret-storage placeholders (`wiki-shared` vs `<repo-slug>` Single-Bank URL Lock), keeping concrete URLs/tokens strictly host-local and gitignored.
   - Update `templates/vault-agents.md`, `templates/repository-agents.md`, `references/local-environment-onboarding.md`, and `wiki-help.mjs` with role-gated Hindsight guidance (interactive pairing & Supervisor `tools`-only; Drivers disabled; Independent Reviewers excluded; dialectic Honcho & global `agy` flat memory mounts disallowed).
   - Add an opt-in scaffold/onboarding option or helper in `scaffold.mjs` (plus `.gitignore` coverage for `.agents/plugins/local-memory/` when writing local host artifacts or generating copy-paste snippets) so `delivery-wiki` can generate gitignored local Hindsight MCP plugin/config snippets (`mcp_config.json` / `.mcp.json`) cleanly for each bound repo without touching tracked public files.
2. **Public Hygiene & Verification (`wiki-check.mjs` & tests):**
   - Extend `wiki-check.mjs` public-repo hygiene checks to flag accidental commits of `HINDSIGHT_API_KEY`, `.agents/plugins/local-memory/`, or raw Hindsight auth headers in tracked wiki files.
   - Add deterministic unit & scaffold tests in `tests/wiki-bootstrap-installers.test.mjs` and `tests/delivery-operations-supervisor.test.mjs`.

## Hard Invariants

- **Do NOT add Hindsight server/container lifecycle commands or third-party SDK dependencies to `scripts/wiki.mjs` or `scripts/scaffold.mjs`.**
- **Fail-closed role isolation:** Autonomous Drivers and sealed Direct-CLI Independent Reviewers must keep zero external memory plugins and zero `/mcp` memory mounts.
- **Headroom discipline:** Note `openspec/specs/delivery-wiki/spec.md` is at `35,991 / 36,000 B` (`9 B` margin) and `wiki-delivery-sync` is at `39 / 42` files; stay within `<= 42` package files and compact/split spec prose or companion modules before adding new requirements so `check-candidate` reports `0` alerts/warnings.
- Primary implementation paths remain file-disjoint with both `windows-test-shard-sh-path-01m9qz1tb763bcjrqc80hghvfh` and `docs-lab-promotion-and-docs-dedup-01m9qyqvmrjxctnqabm0t1z3vp`; shared mechanical companions (`README.md`, `AGENTS.md`, `docs/*.md`, `tests/documentation.test.mjs`, `tests/release-notes.test.mjs`, etc.) are declared in `PROJECT.md` `parallel_companions` for version-pin sync (`1.25.0 -> 1.26.0`, `1.32.0 -> 1.33.0`) and reconciled by rebasing after `docs-lab-promotion-and-docs-dedup-01m9qyqvmrjxctnqabm0t1z3vp`.

## Non-Goals

- Do not bundle or manage Hindsight server containers, API daemons, or database migrations in `delivery-wiki`.
- Do not modify `docs-lab/` or restructure/deduplicate `docs/` prose (handled in `docs-lab-promotion-and-docs-dedup-01m9qyqvmrjxctnqabm0t1z3vp`; limit `docs/`, `README.md`, and `AGENTS.md` edits strictly to `openspec-mechanical-companions` version-pin lines).

## Done Looks Like

- `npx delivery-wiki` scaffolds and upgrades include opt-in gitignored Hindsight bank-isolation templates and harness configuration snippets, `wiki-check.mjs` blocks leaked Hindsight credentials/local plugin configs, `check-candidate` passes with `0` headroom warnings, and full cross-OS tests pass.

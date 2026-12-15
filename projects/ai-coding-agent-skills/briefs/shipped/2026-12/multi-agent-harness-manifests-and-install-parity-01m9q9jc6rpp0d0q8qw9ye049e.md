---
title: Change Brief — Multi-Agent Harness Plugin & Workspace Routing Parity (EGM Agent Matrix)
type: brief
project: ai-coding-agent-skills
slug: multi-agent-harness-manifests-and-install-parity
change_id: multi-agent-harness-manifests-and-install-parity-01m9q9jc6rpp0d0q8qw9ye049e
github_issue: 906
prs: "908, 911"
lane: shipped
status: shipped
stage: merged
next_action: "Include in Wave 128 batched archive & spec promotion PR after #905 and #907 merge"
worktree_head: 83e7f8fff2f80bf1b34381a450731f503ec678d3
priority: 92
depends_on: none
scope_paths: plugin.json, .agents/plugins/marketplace.json, .codex-plugin/plugin.json, .cursor-plugin/plugin.json, .cursor-plugin/marketplace.json, .cursor-plugin/rules/openspec-skills.mdc, .windsurf/rules/openspec-skills.md, .windsurf/workflows/openspec-delivery.md, .windsurf/workflows/openspec-next.md, .windsurf/workflows/release-train-supervisor.md, com.github.copilot/agents/openspec-delivery.agent.md, com.github.copilot/agents/release-train-supervisor.agent.md, .claude-plugin/marketplace.json, AGENTS.md, docs/harnesses.md, docs/claude-installation.md, CHANGELOG.md, README.md, tests/harness-manifests.mjs, tests/claude-packaging.test.mjs, tests/documentation.test.mjs
scope_specs: local-skill-installation
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: 83e7f8fff2f80bf1b34381a450731f503ec678d3
receipt_sha256: none
summary: "Added portable, Codex and Cursor plugin descriptors, Windsurf/Devin and Copilot workspace pointers, docs/harnesses.md capability & isolation matrix, and manifest parity tests (#906, PR #908, Archive #911)"
---

# Change Brief: Multi-Agent Harness Plugin & Workspace Routing Parity (EGM Agent Matrix)

## Goal

Support the complete set of AI coding agent platforms and installation mechanisms modeled by `google/elephant-goldfish-model` (`README.md` and `docs/harnesses.md`) across `grewety/ai-coding-agent-skills`—all backed by the single canonical `skills/` source tree with zero duplicated skill prose and strict preservation of opt-in bundle boundaries (`openspec-development`, `autonomous-orchestration`, `delivery-operations`, `intent-driven-testing`).

## Scope

1. **Portable Root & Multi-Marketplace Plugin Manifests (`plugin.json`, `.agents/plugins/marketplace.json`, `.codex-plugin/plugin.json`, `.claude-plugin/marketplace.json`):**
   - Add canonical portable Agent Plugins `1.0.0` `plugin.json` (omitting `$schema` so `omp` routes without strict-schema false rejections) enabling `agy plugin install https://github.com/grewety/ai-coding-agent-skills` on **Antigravity CLI (`agy`)**, **Antigravity App**, and **Antigravity for IDEs (VS Code)**.
   - Add `.agents/plugins/marketplace.json` and `.codex-plugin/plugin.json` (including `interface` metadata) enabling `codex plugin marketplace add grewety/ai-coding-agent-skills` / `codex plugin add ...` on **Codex CLI**, **Codex Desktop**, and **ChatGPT Desktop / Workspace Import** (`.agents/plugins`), while keeping `autonomous-orchestration`, `delivery-operations`, and `intent-driven-testing` cleanly separated as opt-in entries where marketplaces support multiple plugins.
   - Verify Claude-compatible catalog consumption for **Claude Code**, **Claude Cowork**, **omp** (`omp plugin marketplace add ... && omp plugin install ...`), **Muse** (`muse plugins install ... --scope user && muse plugins approve ...`), and **ZCode**.
2. **IDE & Agent Workspace Routing Pointers (`.cursor-plugin/**`, `.windsurf/**`, `com.github.copilot/**`):**
   - Add **Cursor** plugin/rule descriptors (`.cursor-plugin/plugin.json`, `.cursor-plugin/marketplace.json`, `.cursor-plugin/rules/openspec-skills.mdc`), **Windsurf / Devin (`Devin Desktop` & `Devin CLI`)** rule & workflow pointers (`.windsurf/rules/openspec-skills.md`, `.windsurf/workflows/*.md`), and **GitHub Copilot** agent descriptors (`com.github.copilot/agents/*.agent.md`) that resolve canonical `skills/<domain>/<skill>/SKILL.md` directly without copying or forking skill instructions.
3. **Comprehensive `docs/harnesses.md` Capability, Delegation & Isolation Guide:**
   - Author `docs/harnesses.md` modeled on EGM's `docs/harnesses.md`: per-harness install table, manifest mapping table, subagent/reviewer delegation & parent-turn/instruction-file isolation matrix (Direct-CLI independent reviewer vs. host subagents, standalone Antigravity IDE limits, `omp` `skill://` path confinement, `Muse` tool-projection limits, `Windsurf`/Devin CLI notes, and `ZCode` verification status).
4. **Automated Manifest Sync & Install-Docs Parity Tests (`tests/harness-manifests.test.mjs`):**
   - Enforce version, metadata, path, and opt-in bundle boundary consistency across `plugin.json`, `.claude-plugin/marketplace.json`, `.agents/plugins/marketplace.json`, `.codex-plugin/plugin.json`, `.cursor-plugin/`, `.windsurf/`, `com.github.copilot/`, and `docs/harnesses.md`.

## Hard Invariants

- Single canonical skill text in `skills/<domain>/<skill>/SKILL.md` — never duplicate or fork skill instructions into harness folders.
- Preserve opt-in separation between `openspec-development` and optional `autonomous-orchestration`, `delivery-operations`, and `intent-driven-testing` capabilities.

## Non-Goals

- Modifying `scripts/build-distribution.mjs` or `docs-lab/**` (owned by the parallel `docs-lab` documentation site brief).

## Done Looks Like

- Users on Antigravity (`agy` CLI / App / VS Code), Claude Code, Claude Cowork, Codex CLI / Desktop, ChatGPT Work, Cursor, Windsurf / Devin, GitHub Copilot, `omp`, `Muse`, and `ZCode` have verified manifest support and a single authoritative `docs/harnesses.md` setup & capability matrix tested in CI.

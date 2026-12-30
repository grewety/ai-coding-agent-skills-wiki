---
title: "Change Brief — P0.4: Portable harness, transport, and effort-profile capability registry"
type: brief
project: ai-coding-agent-skills
slug: portable-harness-capability-registry
change_id: portable-harness-capability-registry-01mb33xjfqbydp9nz6gcb0f9y7
github_issue: null
scope_paths: skills/delivery-operations/release-train-supervisor/scripts/, skills/delivery-operations/wiki-delivery-sync/scripts/, skills/software-development/openspec-delivery/scripts/agent-role-config.mjs, openspec/specs/release-train-driver-runtime/spec.md, tests/, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/
scope_specs: release-train-driver-runtime
lane: later
status: brief
stage: brief
priority: 23
depends_on: local-structured-role-config-and-rotation-01mb33xhr64wmfesc5w6fbrwr1, wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f
prs: []
next_action: Confirm promotion and planning authority
worktree_head: null
updated: 2026-12-30
---

# Change Brief: Portable Harness & Transport Capability Registry (P0.4)

> Tri-model ROI synthesis: eliminates ~18-36 KB of duplicated adapter flags across 8 adapter docs and unlocks new models without code releases.

## Goal

Create a single validated capability registry (`harness-registry.json`, keyed by `agent x host x os`) paired with `_meta/local.md` `roles:` (local config chooses *who*; the registry defines *how*):
1. Record tier, qualified versions, argv templates per role, wait/timeout windows, trigger char cap (`500`), notification suppression flags, and forbidden flag combinations (e.g. `agy --mode plan` with `--disable-slash-commands`, Windows Codex `--add-dir` on owner-private roots).
2. Wire `session-rotation.mjs`, `herdr-core-launch.mjs`, `effort-profiles.mjs` (supporting client-level defaults / local model overrides for `gemini-4-hydrogen-high`, `gpt-6-luna`, `gpt-6.1-terra`), and `agent-role-config.mjs` (`opinionFamily` support for `minimax`, etc.) to read the registry + local config.
3. Expose read-only query CLI (`wiki.mjs harness --agent <a> --host <h> --op <op> --json`) failing closed on unknown combinations.

## Hard Invariants

- Unknown `agent x host x os` combinations fail closed.
- Local config never qualifies an unqualified transport.

## Done Looks Like

- Launchers, rotation, effort selection, and adapter queries share one verified capability registry with zero drifted flag prose.

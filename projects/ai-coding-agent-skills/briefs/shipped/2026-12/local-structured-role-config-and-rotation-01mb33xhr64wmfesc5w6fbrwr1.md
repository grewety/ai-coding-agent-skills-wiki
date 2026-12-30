---
title: "Change Brief — Structured _meta/local.md role config and rotation model/effort support"
type: brief
project: ai-coding-agent-skills
slug: local-structured-role-config-and-rotation
change_id: local-structured-role-config-and-rotation-01mb33xhr64wmfesc5w6fbrwr1
github_issue: "1235"
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, skills/delivery-operations/wiki-delivery-sync/references/runtime-provenance.md, skills/delivery-operations/wiki-delivery-sync/templates/vault-local.md, skills/delivery-operations/AGENTS.md, openspec/specs/delivery-wiki/spec.md, openspec/specs/hermes-supervisor-dispatch/spec.md, packages/delivery-wiki-cli/package.json, tests/delivery-operations.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-briefs-intake.test.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, tests/delivery-operations-wave-train.mjs, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md
scope_specs: delivery-wiki, hermes-supervisor-dispatch
lane: shipped
status: shipped
stage: pr-open
priority: 18
depends_on: none
prs: "1237, 1239"
next_action: "Watch PR #1237 CI and Aikido checks"
worktree_head: 3ad188aa163907b26ef998caf06b214ab1861419
updated: 2026-12-30
shipped_date: 2026-12-30
shipped_commit: cb0ae2e577474f28c481af09f97a0d28d2767f71
review_gates_required: none
receipt_sha256: none
summary: "Structured _meta/local.md role config and rotation model/effort support (#1235)"
---

# Change Brief: Structured `_meta/local.md` Role Config and Rotation Model/Effort Support

## Goal

Eliminate hardcoded/ambient model selection in `session-rotation.mjs` and move operator-local agent/model/effort preferences out of unparsed prose into structured, human-readable `_meta/local.md` YAML frontmatter:

1. Extend `scaffold-paths.mjs` (`bindingDeclarations` / `readBindingDocument`) to accept optional top-level structured sections alongside `projects:` in `_meta/local.md` frontmatter:
   - `roles:` (`supervisor: { agent, model, effort, profile, zero_touch }`, `driver: { agent, model, effort }`, optional `planning` / `mechanical` presets, `reviewer: { second_opinion: { client, model, effort } }`)
   - Optional `downstream_wikis:` / `hub_wiki:` for structured release propagation discovery.
2. Update `session-rotation.mjs` (`buildAgentLaunchCommand` & `executeRotation`) to read `roles.supervisor` from `_meta/local.md` by default (passing `--model` / `--effort` for `agy` and `claude`, `-m` / `-c model_reasoning_effort=...` for `codex`, `-p` for `hermes`), with strict fail-closed token validation (rejecting shell metacharacters) and CLI `--model` / `--effort` overrides for one-off runs.
3. Add a validated read/write CLI helper (`wiki.mjs local-config show|set`) so operators can change Supervisor/Driver/Reviewer model or effort via natural-language prompt and persist it cleanly in readable `_meta/local.md` frontmatter, and validate `roles:` in `wiki.mjs doctor` / `env-probe`.

## Hard Invariants

- Backward-compatible with existing `projects:`-only `_meta/local.md` vaults.
- `_meta/local.md` remains strictly gitignored and owner-private; never leak private paths or credentials.
- Local preferences cannot widen repository policy, bypass safety gates, or grant remote authority.
- Keep scope cleanly inside `wiki-delivery-sync` so it runs in parallel with Wave-Train Runner Phase 2.

## Non-Goals

- Changing `herdr-core-launch.mjs` or `effort-profiles.mjs` inside `release-train-supervisor` (handled in the follow-up harness-registry brief after Runner Phases 2-3).

## Done Looks Like

- `session-rotation.mjs rotate` launches `agy --dangerously-skip-permissions --model <configured> --effort <configured> -i <pointer>` directly from `_meta/local.md` `roles.supervisor`.
- `wiki.mjs local-config show|set` updates `_meta/local.md` atomically with strict validation, and `wiki.mjs doctor` / `env-probe` validates it.

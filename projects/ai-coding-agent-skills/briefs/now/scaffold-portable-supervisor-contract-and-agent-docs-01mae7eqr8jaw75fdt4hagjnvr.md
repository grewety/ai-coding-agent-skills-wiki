---
title: Change Brief — Scaffold portable Option A supervisor contract and human/agent doc split
type: brief
project: ai-coding-agent-skills
slug: scaffold-portable-supervisor-contract-and-agent-docs
change_id: scaffold-portable-supervisor-contract-and-agent-docs-01mae7eqr8jaw75fdt4hagjnvr
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/991
lane: now
status: in-progress
stage: implement
worktree_head: c809a3d5447025c3948f43d1c1e50b6ce3d2e2a9
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/, skills/delivery-operations/release-train-supervisor/, packages/delivery-wiki-cli/, tests/wiki-bootstrap-installers.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki, release-train-supervision
next_action: "Charter R2 approved (0 findings, 0 drift); Driver executing Step B implement & gates for #991"
updated: 2026-12-22
---

# Change Brief: Scaffold portable Option A supervisor contract and human/agent doc split

## Goal

Close the gap observed when setting up a new `wiki-delivery-sync` (`1.8.0`) vault against the `ai-coding-agent-skills-wiki` (`1.32.0`) README and prompting guide: starter vaults did not include `runbooks/supervisor-dispatch.md`, causing copied parallel-wave prompts to fail on missing references and literal `<change_id_1>, <change_id_2>` placeholders.

Implement **Option A (layered reusable pack)** with explicit **human vs. AI-agent doc separation**:

1. Keep canonical, harness-neutral dispatch protocol and reusable prompts inside the `release-train-supervisor` skill (no hardcoded model slugs, repo names, or personal paths).
2. Scaffold a thin, parameterized, token-efficient AI-agent surface via `wiki-delivery-sync` / `@grewety/delivery-wiki`: `AGENTS.md` boot table, compact `runbooks/agent-dispatch-contract.md`, thin `runbooks/supervisor-dispatch.md` (`## Local Overrides` section pointing to the skill for canonical rules), and starter `runbooks/pitfalls.md` — separate from human-facing `concepts/`.
3. Update `wave-plan --emit-prompt` to emit ready-to-paste parallel or sequential prompts pre-filled with real verified `<change_id>`s and passing `overlap-check`, with a skill-portable fallback when `runbooks/supervisor-dispatch.md` is absent.
4. Document the safe runtime upgrade path (`upgrade --replace-runtime`) from `1.8.0` to `1.32.0+` (never manually fork-porting `scripts/`).

## Scope

- `release-train-supervisor`: own canonical harness-neutral dispatch, monitoring, escalation, and prompt templates.
- `wiki-delivery-sync` / `@grewety/delivery-wiki`: scaffold separated human (`concepts/`, `README.md`) vs. AI-agent (`AGENTS.md`, `runbooks/agent-dispatch-contract.md`, thin `runbooks/supervisor-dispatch.md`) files, keeping local overrides cleanly separated from managed runtime files.
- `wave-plan --emit-prompt`: emit populated prompts with verified IDs and zero literal `<change_id_1>` placeholders.
- Packaging/doc/installer tests and mechanical companions per repo `AGENTS.md`.

## Hard Invariants

- Never bake machine-local paths, usernames, personal model pins, or repo-specific `parallel_companions` into starter templates.
- Preserve existing `upgrade --replace-runtime` ownership guarantees so user customizations in `## Local Overrides` or human guides are never silently overwritten.
- Keep AI-agent boot contracts terse and token-budgeted (separate human tutorials/diagrams into `concepts/`).
- Preserve backward compatibility for vaults already on `1.8.0` and `1.32.0` baselines.

## Non-Goals

- Copying `ai-coding-agent-skills-wiki` project history, `decisions/001..006`, or personal model selections into starter vaults.
- Bypassing `openspec-delivery` planning/finish authority gates.

## Done Looks Like

- A freshly scaffolded vault supports both sequential and parallel Supervisor prompts out of the box with zero missing file references and zero placeholder traps.
- Fresh AI agents read only the compact agent contract at startup rather than human-oriented concept guides.
- Upgrading a `1.8.0` vault via `upgrade --replace-runtime` cleanly installs the updated runtime and documents any preserved local hook or doc customizations.
- All repo tests, packaging checks, and OpenSpec validations pass.

---
title: "Change Brief — Document OpenCode standalone read-only reviewer adapter and surface intake hub diagnostics"
type: brief
project: ai-coding-agent-skills
slug: opencode-readonly-reviewer-and-intake-diagnostics
change_id: opencode-readonly-reviewer-and-intake-diagnostics-01mb6f2ja0zx4wk2j60hkzj316
github_issue: null
friction_id: opencode-readonly-reviewer-and-intake-diagnostics-20261231
scope_paths: skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/delivery-operations/release-train-supervisor/scripts/feedback-loop.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-wave-train.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, openspec/specs/delivery-wiki/spec.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, CHANGELOG.md, docs/delivery-operations.md
scope_specs: delivery-wiki
lane: later
status: brief
stage: brief
priority: 21
depends_on: default-concurrent-next-promotion-policy-01mb61rjb89s933nq65cta7wpc
prs: []
next_action: Dual-model brief review and headroom verification before promotion
worktree_head: null
updated: 2026-12-31
---

# Change Brief: Document `opencode` Standalone Read-Only Reviewer Adapter and Improve Intake/Readiness Diagnostics

## Goal

Document the `opencode` CLI read-only reviewer pattern (`--standalone run --agent plan -m <provider/model>#<variant> --archived`) in `release-train-supervisor` / `autonomous-implementation-review`, and clarify `feedback-loop.mjs intake` + `wave-plan --readiness-lint` diagnostics so Wave-Train Supervisors avoid silent daemon/env/companion traps.

## Scope

1. **Document `opencode` read-only reviewer (`release-train-supervisor/references/cli-efficiency.md` & `autonomous-implementation-review`):**
   - Document `--standalone`, `--agent plan` (`edit: deny` verified via `opencode debug agents`), `-m <provider/model>#<variant>`, `--archived`, and sourcing any operator-approved API key env file strictly inside the isolated invocation without logging or persisting credentials.
2. **Improve `feedback-loop.mjs intake` diagnostics (`release-train-supervisor/scripts/feedback-loop.mjs`):**
   - Distinguish missing/unknown `--project` in the target hub (`unknown_hub_project`) from genuine `inventory_unverified` failures while keeping intake fail-closed on dirty, symlinked, or unverifiable vaults.
3. **Improve `wave-plan --readiness-lint` advisory (`wiki-wave.mjs` / `wiki-check.mjs`):**
   - Emit a non-blocking readiness-lint advisory when a `briefs/next/` brief's `next_action` or body header references another active (`briefs/{now,next,later}/`) brief in the same vault without a declared `depends_on` blocker.

## Hard Invariants

- Never persist, echo, or hash secret values or `envFile` contents into tracked files, receipts, or error diagnostics.
- Keep `feedback-loop.mjs` and `wave-plan` fail-closed on dirty, symlinked, or unverifiable vaults.

## Non-Goals

- Adding interactive daemon reuse for automated reviews or turning `readiness-lint` companion warnings into remote fetch requirements.

## Done Looks Like

- `cli-efficiency.md` documents the `opencode` read-only `--standalone` `--agent plan` pattern, `feedback-loop.mjs intake` distinguishes `unknown_hub_project` from `inventory_unverified`, and `wave-plan --readiness-lint` warns on unlanded same-vault companion briefs referenced in `next_action`.

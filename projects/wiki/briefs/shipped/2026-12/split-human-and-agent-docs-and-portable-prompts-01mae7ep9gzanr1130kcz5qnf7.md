---
title: Change Brief — Split human and AI-agent docs and make wave prompts portable
type: brief
project: wiki
slug: split-human-and-agent-docs-and-portable-prompts
change_id: split-human-and-agent-docs-and-portable-prompts-01mae7ep9gzanr1130kcz5qnf7
github_issue: null
lane: shipped
status: shipped
stage: finish-ready
worktree_head: c66fe172fd4bdd6ec335d9fe349ebc05b3222efc
depends_on: none
scope_paths: runbooks/agent-dispatch-contract.md, runbooks/supervisor-dispatch.md, concepts/operator-prompting-guide.md, concepts/getting-started.md, index.md, AGENTS.md
next_action: "R2 approved (0 findings); holding at finish-ready while Track A (#988) finishes"
updated: 2026-12-22
shipped_date: 2026-12-22
shipped_commit: 6173864196ea839db4bc6c5590e44b5f604a1e62
receipt_sha256: none
summary: "Deduplicated supervisor-dispatch.md, tagged human/agent audiences across AGENTS.md, concepts/getting-started.md, and agent-dispatch-contract.md, and aligned portable prompts"
---

# Change Brief: Split human and AI-agent docs and make wave prompts portable

## Goal

Separate **human-facing documentation** (explanations, diagrams, onboarding craft in `concepts/`) from **compact AI-agent runtime contracts** (`runbooks/agent-dispatch-contract.md` + terse boot tables) so fresh agent sessions load fewer tokens and start faster, while fixing wave prompts so they no longer assume every vault already contains `runbooks/supervisor-dispatch.md` or leave literal `<change_id_1>, <change_id_2>` placeholders.

First slice landed immediately on this vault (`runbooks/agent-dispatch-contract.md`, `concepts/operator-prompting-guide.md`, and `index.md`); remaining work covers deduplicating prose from `runbooks/supervisor-dispatch.md` (37 KB) into modular AI-only sections and auditing `concepts/getting-started.md`.

## Scope

- Create compact, table-first `runbooks/agent-dispatch-contract.md` as the fast AI-agent boot contract (initial slice done).
- Tag `concepts/` guides explicitly as `Audience: Human Operators` and point agents to `AGENTS.md` + `runbooks/agent-dispatch-contract.md`.
- Update `concepts/operator-prompting-guide.md` prompts to lead with `node scripts/wiki.mjs wave-plan --emit-prompt` (real verified IDs), add a skill-portable fallback for vaults without `runbooks/supervisor-dispatch.md`, and label the full vault-runbook prompt with its prerequisite.
- Follow-up: trim duplicate narrative from `runbooks/supervisor-dispatch.md` while keeping all safety, escalation, and OpenSpec 2.4 rules intact, and keep `AGENTS.md` boot order aligned.

## Hard Invariants

- Do not weaken any escalation, governance, untrusted-data, or `finish` gate.
- Keep `runbooks/supervisor-dispatch.md` intact as the full policy reference until every rule is mapped 1:1 into compact sections or the upstream skill.
- Keep tracked files free of machine-local absolute paths, usernames, or private host configs.
- Pass `npm run check` (`wiki-check.mjs --strict` + `frontmatter-lint.mjs --require-parser`) and `npm test`.

## Non-Goals

- Changing `@grewety/delivery-wiki` or companion skill code in this repository (tracked separately in `scaffold-portable-supervisor-contract-and-agent-docs-01mae7eqr8jaw75fdt4hagjnvr`).
- Removing existing Obsidian Dataview links or breaking anchor links referenced by historical shipped briefs.

## Done Looks Like

- Fresh AI-agent sessions can execute standard dispatch/monitoring from `AGENTS.md` + `runbooks/agent-dispatch-contract.md` without ingesting long human onboarding prose.
- Copy-paste prompts work both in `1.8.0` starter vaults (no `runbooks/supervisor-dispatch.md`) and `1.32.0+` full vaults without literal placeholder traps.
- All wiki checks and unit tests pass.

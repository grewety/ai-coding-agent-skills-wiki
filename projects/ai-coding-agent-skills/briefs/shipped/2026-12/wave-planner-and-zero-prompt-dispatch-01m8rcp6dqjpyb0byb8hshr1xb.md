---
title: Change Brief — Wave Planner & Zero-Prompt Parallel Dispatch
type: brief
project: ai-coding-agent-skills
slug: wave-planner-and-zero-prompt-dispatch
change_id: wave-planner-and-zero-prompt-dispatch-01m8rcp6dqjpyb0byb8hshr1xb
github_issue: 149
lane: shipped
status: shipped
stage: pr-checks
prs: "#153, #157"
worktree_head: d89707d
next_action: "Wait for PR #153 checks + Aikido Deep Review to settle, then squash-merge and archive"
depends_on: direct-driver-autopilot-zero-cost-closure-and-headroom-01m8pnzyp4eag523gd89mnyt4n, starter-vault-scaffolder-and-onboarding-guide-01m8kdw9z0gexgz5gxfarpajpj
scope_paths: skills/delivery-operations/wiki-delivery-sync, skills/delivery-operations/release-train-supervisor, skills/delivery-operations/AGENTS.md, openspec/specs/delivery-wiki, openspec/specs/release-train-supervision, docs/delivery-operations.md, docs/getting-started.md, docs/openspec-workflow.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, tests/delivery-operations.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: delivery-wiki, release-train-supervision
updated: 2026-12-01
shipped_date: 2026-12-01
shipped_commit: db5a73e
receipt_sha256: none
summary: "Implemented read-only wiki.mjs wave-plan and release-train-supervisor Zero-Prompt Wave Decision Card (closes #149)"
---

# Change Brief: Wave Planner & Zero-Prompt Parallel Dispatch

## Goal

Eliminate the need for operators to remember or manually compose multi-line parallel-wave Supervisor prompts in day-to-day usage: add a deterministic `wiki.mjs wave-plan` subcommand in `wiki-delivery-sync` that analyzes open `briefs/next/` (plus promotable `projects/wiki/briefs/later/` observations) using `depends_on`, pairwise `overlap-check`, and `PROJECT.md` `parallel_companions` to propose maximal disjoint parallel waves, and teach `release-train-supervisor` to run `wave-plan` automatically whenever the operator asks to *"plan the next wave"* or resumes a Supervisor with `briefs/now/` empty—emitting a numbered Decision Card (`1` = recommended wave) so launching a multi-Driver wave takes a single digit (`1`). **Fail-closed alternative:** if no two open `next` briefs are safely disjoint (or if `scope_paths` / `depends_on` metadata is incomplete), recommend the highest-priority single sequential brief as Option `1` and surface the exact blocking overlap or missing scope field rather than guessing.

## Dependencies & Sequencing

- Builds on [[direct-driver-autopilot-zero-cost-closure-and-headroom-01m8pnzyp4eag523gd89mnyt4n]] (3-role Direct-Driver consolidation) and [[starter-vault-scaffolder-and-onboarding-guide-01m8kdw9z0gexgz5gxfarpajpj]] (`wiki-delivery-sync` canonical `wiki.mjs` runtime).

## Scope

1. **Deterministic Wave Planner (`wiki.mjs wave-plan` in `wiki-delivery-sync`):**
   - Add `wiki.mjs wave-plan [--project <name>] [--max-drivers <n>] [--json]` supporting `--help` and read-only execution.
   - Inspect all `briefs/next/` for the target project (filtering out briefs with unmet `depends_on` against `briefs/shipped/`), compute pairwise `overlap-check` compatibility (respecting `PROJECT.md` `parallel_companions`), and rank maximal disjoint wave candidates (plus any promotable `projects/wiki/briefs/later/` `status: observation` briefs that can run in parallel as a wiki track).
   - Explain each candidate wave concisely: included `change_id`s, shared `parallel_companions` requiring rebase playbook handling, and why excluded `next` briefs were deferred (unmet dependency, overlapping `scope_paths`/`scope_specs`, or missing scope).
   - Emit an optional copy-paste wave prompt snippet (`--emit-prompt`) for operators who want to inspect or forward the exact dispatch text.
2. **Zero-Prompt Wave Decision Card in `release-train-supervisor`:**
   - Update `skills/delivery-operations/release-train-supervisor/SKILL.md` so that on *"plan the next wave"* or when resuming a Supervisor with `0` active briefs in `briefs/now/`, the Supervisor runs `wiki.mjs wave-plan --json` and presents a concise numbered Decision Card:
     - `1` (Recommended): Launch the top disjoint parallel wave (plus any wiki observation promotion track) under 1-Touch Goal-Locked Autopilot.
     - `2`: Launch only the top single brief sequentially.
     - `3`: Inspect/adjust wave selection.
   - Replying `1` immediately dispatches the selected wave with zero manual prompt composition.
3. **Tests & Synchronized Documentation:**
   - Add unit tests in `tests/delivery-operations.test.mjs` covering disjoint parallel wave selection, unmet `depends_on` exclusion, overlapping `scope_paths` / `scope_specs` serialization, companion-only sequencing, wiki observation track inclusion, and `--json` / `--emit-prompt` output.
   - Update `openspec/specs/delivery-wiki/spec.md`, `openspec/specs/release-train-supervision/spec.md`, `docs/delivery-operations.md`, `docs/getting-started.md`, and packaging companions.

## Hard Invariants

- Never recommend launching two briefs in parallel that fail `overlap-check` or have an unmet `depends_on` relationship.
- `wave-plan` is strictly read-only (never mutates briefs, Git state, or GitHub issues).
- Keep `wiki-delivery-sync` and `release-train-supervisor` within skill file-count (`<= 50`) and script size (`<= 65,536`B) limits.

## Non-Goals

- Automatically launching Drivers without operator confirmation on the Wave Decision Card.
- Replacing the static reference prompts in `docs/getting-started.md` or `concepts/operator-prompting-guide.md` (which remain useful reference documentation).

## Done Looks Like

- `wiki.mjs wave-plan --project <name>` deterministically identifies disjoint parallel waves and explains exclusions in both human and `--json` formats.
- Resuming a Supervisor with an empty `briefs/now/` (or saying *"plan the next wave"*) presents a 1-digit Decision Card that launches a multi-Driver wave without the operator remembering any prompt syntax.
- All repository gates and independent candidate review pass with `0` findings.

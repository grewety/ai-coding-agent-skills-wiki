---
title: Change Brief — Prevent TBD Purpose on new archived specs and clean up standalone opencode PTY children
type: brief
project: ai-coding-agent-skills
slug: openspec-archive-new-spec-purpose-and-opencode-cleanup
change_id: openspec-archive-new-spec-purpose-and-opencode-cleanup-01mb7znjk8zazvjy6zb8pr6jb9
github_issue: null
scope_specs: lossless-closeout-evidence, contained-independent-review
scope_paths: skills/software-development/openspec-delivery/scripts/protected-finish.mjs, skills/software-development/openspec-delivery/scripts/delivery-cli.mjs, skills/software-development/openspec-delivery/references/integration.md, skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md, skills/autonomous-ai-agents/autonomous-implementation-review/references/worker-handoff.md, tests/
lane: later
status: brief
stage: brief
priority: 22
depends_on: opencode-readonly-reviewer-and-intake-diagnostics-01mb6f2ja0zx4wk2j60hkzj316
prs: []
next_action: Confirm planning authority
worktree_head: null
updated: 2027-01-01
summary: "Fail closed when openspec archive emits placeholder TBD ## Purpose in new specs, and guard standalone opencode runs against lingering opencode-pty helpers and /dev/shm temp writes."
---

# Change Brief: Prevent TBD Purpose on new archived specs and clean up standalone opencode PTY children

## Observed Wave Feedback (2027-01-01)

1. **`openspec archive` placeholder `## Purpose` on new capability specs (`keebart-zmk-config` Wave 1):**
   - Archiving a change that introduces a brand-new capability (`spatial-rgb-underglow` in an external OpenSpec store) via `openspec archive --yes --json --store <id>` exited `0`, emitting `TBD - created by archiving change ...` under `## Purpose` in `openspec/specs/<cap>/spec.md`.
   - Running `openspec validate --all --strict --store <id>` immediately afterwards failed (`Purpose section is still a placeholder rather than a Purpose anyone wrote`).
2. **`opencode --standalone run --agent plan` hanging on background `opencode-pty` + `/dev/shm` scratch attempt:**
   - During Stage 1 cross-family review of a firmware ELF candidate (`keebart-zmk-config`), `opencode --standalone run --agent plan -m anthropic/claude-opus-5-6#high --archived` finished writing its complete Markdown report to stdout, then hung for >600s on `waiting for 1 background job` (`opencode-pty daemon`), requiring manual cancellation.
   - In the same run, `--agent plan` also briefly created a scratch disassembly file in `/dev/shm` before deleting it and switching to piped disassembly.

## Goal

1. **Archive `## Purpose` check in `openspec-delivery` closeout (`protected-finish.mjs`, `delivery-cli.mjs`, `integration.md`):**
   - Detect placeholder `TBD` / `created by archiving change` `## Purpose` sections on newly created canonical `specs/<cap>/spec.md` files right after archive (or before archive commit) so closeout never commits an invalid strict-validation spec state.
   - Populate/require a real capability purpose sentence (or fail closed with the exact failing spec path before staging archive commits) and document the step in `references/integration.md`.
2. **Hardened `opencode --standalone` cleanup & scratch-dir boundary (`cli-efficiency.md`, `worker-handoff.md`):**
   - Extend the `opencode` standalone read-only review guidance (building on `opencode-readonly-reviewer-and-intake-diagnostics-01mb6f2ja0zx4wk2j60hkzj316`) to deny `/dev/shm` / external scratch writes and require process-group termination / bounded output-completion checks when standalone `opencode-pty` helpers linger after the review terminates.

## Scope

- `skills/software-development/openspec-delivery/scripts/protected-finish.mjs`, `delivery-cli.mjs`, `references/integration.md`
- `skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md`, `skills/autonomous-ai-agents/autonomous-implementation-review/references/worker-handoff.md`
- Regression tests under `tests/` plus required parallel-companion / doc updates at implementation freeze.

## Hard Invariants

- Fail closed on placeholder `TBD` specs rather than bypassing `openspec validate --all --strict` (`--no-validate` forbidden).
- Keep standalone `opencode` strictly read-only with zero writes to worktrees, records roots, or `/dev/shm`.

## Non-Goals

- Modifying external `@fission-ai/openspec` npm binary behavior directly.

## Done Looks Like

- Archive helpers/checklists reject placeholder `TBD` `## Purpose` in newly created specs before commit, and `opencode` standalone review guidance/guards cover PTY process cleanup and `/dev/shm` prohibition, backed by unit tests.

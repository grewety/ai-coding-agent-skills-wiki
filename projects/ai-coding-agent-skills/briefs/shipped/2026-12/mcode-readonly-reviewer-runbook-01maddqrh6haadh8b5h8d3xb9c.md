---
title: "Change Brief — Add MiniMax mcode operator-requested read-only reviewer runbook to skills"
type: brief
project: ai-coding-agent-skills
slug: mcode-readonly-reviewer-runbook
change_id: mcode-readonly-reviewer-runbook-01maddqrh6haadh8b5h8d3xb9c
github_issue: 985
lane: shipped
status: shipped
stage: pr-open
prs: "986, 987"
worktree_head: 1dd4b3208a0269b15569afb181d969e30d3a20e4
next_action: "Waiting on PR #986 required checks (verify + Aikido Security) before squash-merge and archive"
track: reliability
priority: 80
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/AGENTS.md, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, tests/delivery-operations-supervisor.test.mjs
scope_specs: release-train-supervision
updated: 2026-12-22
shipped_date: 2026-12-22
shipped_commit: bf332fbc15d43110653d5806783a169abbccdf1d
receipt_sha256: none
summary: "Added operator-requested MiniMax mcode read-only reviewer runbook to cli-efficiency.md (release-train-supervisor 1.24.1, delivery-operations 1.40.3); merged PR #986, archived PR #987, closed #985"
---

# Change Brief: Add MiniMax mcode operator-requested read-only reviewer runbook to skills

## Goal

Add the operator-requested MiniMax Code (`mcode`) read-only / second-opinion reviewer playbook to `skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md` (and synchronize affected `release-train-supervisor` / `delivery-operations` mechanical companions and test assertions) so packaged Supervisor skills carry the exact safety and transport rules verified in `runbooks/adapters/mcode.md`.

## Scope

1. **Add `## MiniMax Code CLI (\`mcode\`)` to `skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md`:**
   - Gate usage strictly on explicit operator request for a cross-family read-only / second-opinion review (`mcode exec`, not `mcode exec review` which only inspects uncommitted `local_changes`, and not wired into `review-candidate.mjs` / `run-readonly-review.mjs`).
   - Document Option A (`--mode lightweight --no-ptc --model minimax/MiniMax-M4 --permission smart --output-format json --output-schema <file> --input -` with zero tools for inline diffs/packets) and Option B (dedicated `--profile <name>` with empty `mcp.json` and read-only `config.yaml` `agents.default.tools: [read, grep, glob]`, `builtinTools: []`, `skills: []`, `features` disabled, `memory` disabled, `sandbox.filesystem.policy.mode: read_only`).
   - Document the critical safety invariants: never pass `--permission off` (disables permission checks / equivalent to `bypassPermissions`); never rely on `--config` alone against the default profile in `--mode standard` (`mcp.json` still loads); never relocate `HOME`/`MINIMAX_DATA_DIR` for Token Plan OAuth; and on Windows pass `--input -` via `mcode.cmd` or `node.exe` + `cli.js` (not `mcode.ps1`).
   - Keep all text free of machine-local paths/identities and disallowed model aliases enforced by `tests/delivery-operations-supervisor.test.mjs`.
2. **Pre-approved mechanical companions & tests:**
   - Bump `skills/delivery-operations/release-train-supervisor/SKILL.md` (`1.24.0 -> 1.24.1`) and `delivery-operations` in `.claude-plugin/marketplace.json` (`1.40.2 -> 1.40.3`).
   - Synchronize `CHANGELOG.md`, `README.md`, `AGENTS.md`, `skills/delivery-operations/AGENTS.md`, `docs/environment-preparation.md`, `docs/claude-installation.md`, `docs/delivery-operations.md`, `docs/openspec-workflow.md`, and affected test assertions in `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`, and `tests/delivery-operations-supervisor.test.mjs`.

## Hard Invariants

- Do not alter `review-candidate.mjs` or `run-readonly-review.mjs` runtime behavior (`mcode` remains an operator-requested standalone `mcode exec` runbook, not a `host.json` client).
- Never recommend `--permission off` for reviews.
- Preserve all `tests/delivery-operations-supervisor.test.mjs` `cli-efficiency.md` assertions (including existing `## Antigravity CLI`, `## Codex CLI`, `## Claude Code CLI`, `## Grok CLI` headings, 500-char trigger check, and zero local paths/identities).

## Non-Goals

- Implementing a new `mcode` Direct-CLI / `run-readonly-review.mjs` code adapter or `exec.result` receipt verifier (that requires a separate scoped change).

## Done Looks Like

- `skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md` documents the `mcode` operator-requested read-only reviewer runbook, all `release-train-supervisor` / `delivery-operations` companions and tests are updated, and `node --test tests/delivery-operations-supervisor.test.mjs tests/claude-packaging.test.mjs tests/well-known-skills.test.mjs tests/release-notes.test.mjs tests/documentation.test.mjs`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `npm run check:candidate -- --base origin/main --json` pass.

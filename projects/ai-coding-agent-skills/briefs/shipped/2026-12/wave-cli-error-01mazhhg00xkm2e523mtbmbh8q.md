---
title: Fix review-direct-worktree symlink overlap with ~/.codex standalone package root
type: brief
project: ai-coding-agent-skills
slug: wave-cli-error
change_id: wave-cli-error-01mazhhg00xkm2e523mtbmbh8q
github_issue: "1199"
lane: shipped
status: shipped
stage: ci
gate: full-delivery
track: loop-improvement
priority: 10
depends_on: none
prs: "1205"
next_action: "Decision Card B: unblock PR #1205 Windows shard 5/12 testDrainHistory 300s timeout (#1199)"
worktree_head: e5c126edec26b8e1db59beed3075c8a08acc4248
updated: 2026-12-29
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-worktree.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-supervisor.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/references/worker-handoff.md, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/autonomous-ai-agents/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/environment-preparation.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/review-direct-runtime.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: none
shipped_date: 2026-12-29
shipped_commit: 6f6e49c28ce03d1e16225d55571346dec6e0e95d
review_gates_required: none
receipt_sha256: none
summary: "Isolated standalone ~/.codex/packages executables in worktree review while enforcing fail-closed profile denial (PR #1205, archived in PR #1208)"
---

# Fix review-direct-worktree symlink overlap with ~/.codex standalone package root

Reproduce and correct the CLI error with a local fixture.

Wave wave-47 recorded 1 event(s).
Verification record: waves/wave-47/verification.json (SHA-256 cf387553d4bf6cc05018f31aa0ec73338ea2a5aec75bc584ba829edbf3c0c977)
Friction log: waves/wave-47/friction.json (SHA-256 77b648f0011ac6ab621e415be171aa4c6a94c11374eeb7b6a40912b046f98242)

## Scope

Reproduced live on WSL2 (`2026-12-29`): `~/.local/bin/codex` is a symlink to `~/.codex/packages/standalone/releases/.../bin/codex`, so `resolveInstalledExecutable("codex")` resolves `sandbox` inside `operatorHome/.codex` and trips `Review read roots overlap the operator's private profiles` at `review-direct-worktree.mjs:144`.
1. Narrow the private-profile overlap guard (or grant read access only to the narrow resolved `codex` binary/package directory without exposing auth/config/sessions under `~/.codex`, or preserve the unresolved `~/.local/bin` / non-credential package path safely) while keeping `auth.json`, `config.toml`, `.claude`, and `.ssh` strictly denied/isolated.
2. Add an isolated unit/regression fixture in `tests/review-direct-runtime.test.mjs` covering a `codex` binary symlinked into `~/.codex/packages/...` and update `autonomous-implementation-review` mechanical companions.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates, and zero private-credential exposure inside the read-only worktree sandbox.

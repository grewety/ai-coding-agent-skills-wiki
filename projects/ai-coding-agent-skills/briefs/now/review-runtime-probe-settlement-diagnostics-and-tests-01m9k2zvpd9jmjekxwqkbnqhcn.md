---
title: Change Brief — Surface Settlement Telemetry in review-runtime Native Metadata Probes
type: brief
project: ai-coding-agent-skills
slug: review-runtime-probe-settlement-diagnostics-and-tests
change_id: review-runtime-probe-settlement-diagnostics-and-tests-01m9k2zvpd9jmjekxwqkbnqhcn
github_issue: 700
lane: now
status: in-progress
stage: implementing
worktree_head: 9f228bc0
next_action: Driver W91-A implementing review-runtime probe settlement diagnostics + version bump 0.38.10 / 1.28.10
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-runtime.mjs, skills/autonomous-ai-agents/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, AGENTS.md, README.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/review-direct-runtime.test.mjs
scope_specs: none
updated: 2026-12-11
---

# Change Brief: Surface Settlement Telemetry in `review-runtime` Native Metadata Probes

## Goal

Eliminate the blind native-probe failure diagnostic observed during Wave 90 PR #696 Windows shard 1/6 CI (`claude did not settle successfully while reporting native help`, which masked whether the failure was `surviving-descendants`, `timeout`, `supervisor-failed`, or a non-zero exit code; consolidates raw observation `wave-ci-failure-01m9h6cj00ayzsfc738zz5mt6x`):

1. **Surface structured settlement telemetry in `review-runtime.mjs` (`skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-runtime.mjs`):**
   - Preserve the existing diagnostic prefix `${config.client} did not settle successfully while reporting native ${label}` and append concise settlement fields: ` (outcome=${proc.outcome ?? "unknown"}, quiescent=${Boolean(proc.quiescent)}, code=${proc.code ?? "null"}${proc.signal ? `, signal=${proc.signal}` : ""})` (no untrusted stdout/stderr echo so probe output stays sealed and bounded).
   - Keep `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-runtime.mjs` well below `45,000 B` (currently `40,273 B`).
2. **Add deterministic unit test coverage (`tests/review-direct-runtime.test.mjs`):**
   - Assert that when a native metadata probe fails to settle (e.g., non-zero exit code or `surviving-descendants` / non-quiescent settlement), `observeDirectRuntime` rejects with a diagnostic preserving `did not settle successfully while reporting native` AND explicitly surfacing `outcome=...`, `quiescent=...`, and `code=...`.
3. **Bump `autonomous-implementation-review` `0.38.9 -> 0.38.10` and `autonomous-orchestration` `1.28.9 -> 1.28.10` across all synchronized distribution companions:**
   - Update `skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md`, `skills/autonomous-ai-agents/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`, `docs/claude-installation.md`, `docs/claude-reviewer.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, and `tests/release-notes.test.mjs`.
4. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/review-runtime-probe-settlement-diagnostics-and-tests-01m9k2zvpd9jmjekxwqkbnqhcn/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md`
2. `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-runtime.mjs`
3. `skills/autonomous-ai-agents/AGENTS.md`
4. `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`
5. `docs/claude-installation.md`, `docs/claude-reviewer.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`
6. `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`, `tests/review-direct-runtime.test.mjs`
7. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Do NOT weaken process custody, `descendant_grace`, or settlement acceptance criteria (`proc.outcome === "exit" && proc.quiescent && proc.code === expectedCode`).
- Never echo raw untrusted child stdout/stderr into the metadata settlement error message.
- Keep `openspec-delivery` / `openspec-development` versions unchanged (`1.24.14`).
- Zero external npm dependencies; do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `tests/test-shard.test.mjs`, `tests/check-candidate.test.mjs`, `tests/pr-watch.test.mjs`, `scripts/**`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 91).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/review-direct-runtime.test.mjs,tests/claude-packaging.test.mjs,tests/well-known-skills.test.mjs,tests/release-notes.test.mjs,tests/documentation.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and zero `headroomAlerts`.

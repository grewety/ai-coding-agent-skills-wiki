---
title: Change Brief — Surface Settlement Telemetry in review-runtime Native Metadata Probes
type: brief
project: ai-coding-agent-skills
slug: review-runtime-probe-settlement-diagnostics-and-tests
change_id: review-runtime-probe-settlement-diagnostics-and-tests-01m9k2zvpd9jmjekxwqkbnqhcn
github_issue: 700
prs: "704, 706"
lane: shipped
status: shipped
stage: merged
worktree_head: 00e29c99
next_action: "Squash-merged PR #704 at 00e29c99; awaiting PR #705, batched Wave 91 archive PR, and brief-ship"
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-runtime.mjs, skills/autonomous-ai-agents/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, AGENTS.md, README.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/review-direct-runtime.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 00e29c99
receipt_sha256: none
summary: "Surfaced bounded settlement telemetry (outcome, quiescent, code, optional signal) on native metadata probe failures in review-runtime.mjs (40,452 B), added deterministic unit tests in tests/review-direct-runtime.test.mjs, and bumped autonomous-implementation-review 0.38.10 / autonomous-orchestration 1.28.10 (Issue #700, PR #704 at 00e29c99, Archive PR #706 at e94a3101)."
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

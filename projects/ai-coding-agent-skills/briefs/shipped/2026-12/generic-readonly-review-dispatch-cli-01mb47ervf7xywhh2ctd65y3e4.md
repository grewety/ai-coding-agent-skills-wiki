---
title: "Change Brief — Default CLI runner for read-only brief/delta/second-opinion reviews and agy NDJSON verdicts"
type: brief
project: ai-coding-agent-skills
slug: generic-readonly-review-dispatch-cli
change_id: generic-readonly-review-dispatch-cli-01mb47ervf7xywhh2ctd65y3e4
github_issue: "1271"
track: loop-improvement
priority: 8
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-dispatch.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/autonomous-ai-agents/AGENTS.md, openspec/specs/independent-review-cross-family-and-agy/spec.md, scripts/shard-weights.json, tests/review-dispatch.test.mjs, tests/test-shard.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/claude-installation.md, docs/claude-reviewer.md, docs/environment-preparation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md
scope_specs: independent-review-cross-family-and-agy
lane: shipped
status: shipped
stage: merged-awaiting-archive
prs: "1273, 1275"
next_action: "Verify main CI on 89c54b67, then archive via Archive PR and brief-ship (#1271)"
worktree_head: 89c54b67c94796c1fb3cade82d8d02b135f118ef
updated: 2026-12-31
brief_review_status: approved
brief_review_by: codex/gpt-6.3-astra
brief_review_at: 2026-12-31
brief_review_sha256: 237f504d10033d45242630bd7eb4d15a5bc820ff5e7a1f21c6134e42fea72537
brief_review_family: openai
brief_review_2_status: approved
brief_review_2_by: agy/gemini-4-neon-high
brief_review_2_at: 2026-12-31
brief_review_2_sha256: 237f504d10033d45242630bd7eb4d15a5bc820ff5e7a1f21c6134e42fea72537
brief_review_2_family: google
shipped_date: 2026-12-31
shipped_commit: 89c54b67c94796c1fb3cade82d8d02b135f118ef
review_gates_required: none
receipt_sha256: none
summary: "Added standalone advisory read-only review-dispatch.mjs CLI for brief-dual, stage1/2, delta, and second-opinion reviews with cross-family routing, AgY NDJSON validation, 3-OS worktree integrity, and atomic --out"
---

# Change Brief: Standalone Advisory Read-Only CLI for Brief, Delta, and Second-Opinion Reviews

> **Measured Wave 57 Trigger (`Q3` scratch-script audit):** Auditing `~/.gemini/antigravity-cli/brain/*/scratch/*.mjs` from 2026-12-30 found **26 ad-hoc `.mjs` review scripts** (`build-s1-*.mjs`, `build-r2-*.mjs`, `build-w58-*.mjs`, `run-agy-review.mjs`, `run-stage1-reviews.mjs`, `parse-agy-ndjson.mjs`) hand-written across 3 separate delivery-wiki Supervisor sessions (`ai-coding-agent-skills`, `zsh-bash`, `keyboard`) because `review-candidate.mjs` only drives the full sealed packet pipeline for one `host.json`, leaving Supervisors to re-implement prompt assembly, diff snapshotting, multi-client fallback (`claude`, `agy`, `codex`), and `agy` NDJSON verdict extraction from scratch on every wave.

## Goal

Provide one standalone **advisory** read-only CLI entrypoint (`skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-dispatch.mjs`, leaving `review-candidate.mjs`, `references/worker-handoff.md`'s 8 `review_cli` forms asserted by `tests/claude-packaging.test.mjs:276`, and `scripts/run-readonly-review.mjs` untouched) that runs brief dual-model reviews, Stage-1/Stage-2 advisory delta reviews, and cross-family second-opinion reviews against an exact diff range or brief file, supports bounded fallback routing across qualified clients (`claude`, `agy`, `codex`; keeping `mcode` deferred in v1 to respect `independent-review-cross-family-and-agy` exclusion rules), parses `agy` NDJSON and JSON verdicts deterministically, and emits validated atomic JSON verdict files (`--out <path>`) without Supervisors writing one-off scratch `.mjs` wrappers.

## Scope

- Add standalone `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-dispatch.mjs` (taking `autonomous-implementation-review` from `45` to `46` files, within `packageFileMax: 60`) supporting:
  - `--mode brief-dual | stage1 | stage2 | delta | second-opinion` (explicitly marked `advisory: true`, `sealed_candidate_eligible: false` — never accepted as sealed Stage-2 candidate receipts).
  - Exact input binding: `--brief <path>` (recording both `brief_sha256` raw file SHA-256 and canonical `brief_review_sha256` matching `brief-review-hash` over `{title, scope_paths, scope_specs, depends_on, body}`) OR `--repo <dir> --base <sha> --head <sha>` (plus optional `--prior-findings <path>` bound by `prior_findings_sha256`).
  - Parallel / sequential multi-reviewer dispatch (`--reviewer <client:model:effort> ...`, cardinality `>= 1`, `>= 2` distinct model families required for `brief-dual` and `second-opinion`) with explicit `--fallback <client:model:effort>` allowed **only** on settled transient upstream failures (rate-limit/429, overload, model-unavailable — never auth, permission-denial, or malformed-output errors) while preserving cross-family distinctness.
  - Read-only enforcement & `agy` stream integrity: fresh conversation per invocation, stdin-only `--input-format stream-json --output-format stream-json` prompts, read-only settings (`deny` shell/write/url/mcp) with command-denial verification, ordered `text_delta` reconstruction matching the terminal `result` event, unconditional fail-closed on any non-empty `permission_denials` / `denied_actions`, and full before/after `HEAD` + index + working-tree file-content integrity verification (matching `review-direct-worktree.mjs`, with regression coverage across Linux, macOS, and Windows).
  - Deterministic verdict aggregation (`verdict`: `APPROVE` only if every required reviewer approves and no blocking findings exist, else `REQUEST_CHANGES`), structured `findings[]` (`severity`, `summary`, `location`, `detail`), `coverage_limitations[]`, `model`, `family`, `duration_ms`, and atomic `--out <path>` write (confined outside source worktrees and `.git`, rejecting symlinks and unexpected overwrites).
- Add unit tests in `tests/review-dispatch.test.mjs` (plus calibrated entries in `scripts/shard-weights.json`) covering prompt assembly, canonical vs raw brief hashing, `agy` NDJSON ordered delta reconstruction and terminal-result mismatch rejection, unconditional `permission_denials`/forbidden-tool fail-closed, transient-only fallback preserving cross-family distinctness, `--out` confinement/atomicity, before/after HEAD/index/content worktree integrity checks on all 3 OSes, and `SKILL.md` (`<= 5,500` chars per `reviewerDistributionMaxChars`) + `docs/claude-reviewer.md` + `openspec/specs/independent-review-cross-family-and-agy/spec.md` + root `AGENTS.md` mechanical companions.

## Hard Invariants

- **Advisory-only boundary:** `review-dispatch.mjs` outputs MUST declare `advisory: true` and `sealed_candidate_eligible: false` and MUST never satisfy or bypass `review-candidate.mjs` sealed Stage-2 receipts.
- **Unconditional fail-closed & read-only integrity:** Fail closed on **any** non-empty `permission_denials` / `denied_actions` (zero exceptions), stream-delta vs terminal-result mismatch, truncated stream, forbidden tool activity, worktree `HEAD`/index/file-content mutation before->after, or missing cross-family distinctness on `brief-dual` / `second-opinion`; keep all reviewed inputs delimited as untrusted data.
- **Package & doc caps:** Keep `SKILL.md <= 5,500` chars (`reviewerDistributionMaxChars`), `review-dispatch.mjs <= 900` lines / `<= 50,000` bytes, `autonomous-implementation-review <= 60` files (`46/60`), and preserve `references/worker-handoff.md` (and its eight existing `node "$review_cli"` command forms asserted by `tests/claude-packaging.test.mjs:276`) completely untouched.

## Non-Goals

- Replacing `review-candidate.mjs`'s sealed Stage-2 receipt protocol or admitting `mcode` into v1 (deferred).

## Done Looks Like

- Supervisors run dual-model brief reviews, advisory delta reviews, and Neon/AgY second opinions via `review-dispatch.mjs` with zero ad-hoc scratch `.mjs` scripts, verified by `tests/review-dispatch.test.mjs`, `scripts/shard-weights.json` calibration, `check:candidate`, and full 3-OS CI.

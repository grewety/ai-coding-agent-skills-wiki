---
title: Change Brief — Relieve openspec-delivery Script Byte Headroom and Tighten SKILL.md Test Cap
type: brief
project: ai-coding-agent-skills
slug: openspec-delivery-script-headroom-and-skill-char-guard
change_id: openspec-delivery-script-headroom-and-skill-char-guard-01m9k87tbfhzfj7mxnmbk9bkye
github_issue: 714
prs: "719, 720"
lane: shipped
status: shipped
stage: merged
next_action: "Merged as PR #719 (d747fb9d); awaiting Wave 93 batched Archive PR"
worktree_head: d747fb9dd21e7df957dfa91fa7c49fc5f73772f2
track: loop-improvement
priority: 95
depends_on: none
scope_paths: skills/software-development/openspec-delivery/SKILL.md, skills/software-development/openspec-delivery/scripts/delivery-cli.mjs, skills/software-development/openspec-delivery/scripts/protected-finish.mjs, skills/software-development/AGENTS.md, .claude-plugin/marketplace.json, CHANGELOG.md, AGENTS.md, README.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: d747fb9dd21e7df957dfa91fa7c49fc5f73772f2
receipt_sha256: f61122d65d65c81a6b08a96906b67a24c5a327c7
summary: "Relieved openspec-delivery delivery-cli.mjs (41,959 -> 40,155 B) and protected-finish.mjs (41,597 -> 40,381 B), tightened reviewer SKILL.md cap to <=5,500 chars, bumped openspec-delivery/openspec-development to 1.24.15."
---

# Change Brief: Relieve `openspec-delivery` Script Byte Headroom and Tighten `SKILL.md` Test Cap

## Goal

Eliminate acute byte-cap headroom pressure on the two largest `openspec-delivery` scripts (`delivery-cli.mjs` at `41,959 / 42,000 B` — only `41 B` left — and `protected-finish.mjs` at `41,597 / 42,000 B` — only `403 B` left) and lock in Wave 92-A's `autonomous-implementation-review/SKILL.md` headroom gain (closing W92-A R1 low #1):

1. **Relieve `delivery-cli.mjs` byte headroom (`41,959 B -> < 40,200 B`):**
   - Consolidate repetitive CLI argument parsing, validation, and formatting boilerplate inside `skills/software-development/openspec-delivery/scripts/delivery-cli.mjs` without changing any public subcommand, flag, JSON schema, error diagnostic contract, or exit code so its file size drops cleanly `< 40,200 B` (`>= 1,800 B` below the `42,000 B` cap).
2. **Relieve `protected-finish.mjs` byte headroom (`41,597 B -> < 40,500 B`):**
   - Tighten redundant helper boilerplate inside `skills/software-development/openspec-delivery/scripts/protected-finish.mjs` without altering any security invariant, exact-head verification, or finish-gate diagnostic so its file size drops cleanly `< 40,500 B` (`>= 1,500 B` below the `42,000 B` cap).
3. **Lock in `autonomous-implementation-review/SKILL.md` `< 5,500`-char headroom (W92-A R1 low #1):**
   - Tighten the reviewer `SKILL.md` character assertion in `tests/well-known-skills.test.mjs` from `<= 5_800` to `<= 5_500` so future edits cannot silently drift back into the warning zone (currently `5,467` chars).
4. **Bump `openspec-delivery` `1.24.14 -> 1.24.15` and `openspec-development` `1.24.14 -> 1.24.15` across all synchronized distribution companions:**
   - Update `skills/software-development/openspec-delivery/SKILL.md`, `skills/software-development/AGENTS.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`, `docs/claude-installation.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, and `tests/release-notes.test.mjs`.
5. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/openspec-delivery-script-headroom-and-skill-char-guard-01m9k87tbfhzfj7mxnmbk9bkye/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `skills/software-development/openspec-delivery/SKILL.md`
2. `skills/software-development/openspec-delivery/scripts/delivery-cli.mjs`
3. `skills/software-development/openspec-delivery/scripts/protected-finish.mjs`
4. `skills/software-development/AGENTS.md`
5. `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `AGENTS.md`, `README.md`
6. `docs/claude-installation.md`, `docs/openspec-installation.md`, `docs/openspec-workflow.md`, `docs/worker-runtime.md`
7. `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/release-notes.test.mjs`
8. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Behavior-preserving refactor ONLY: do NOT change any `delivery-cli.mjs` subcommand, flag, JSON output schema, exit code, or `protected-finish.mjs` security/custody invariant.
- `delivery-cli.mjs` MUST drop strictly `< 40,200 B` and `protected-finish.mjs` MUST drop strictly `< 40,500 B`.
- Keep `autonomous-implementation-review` (`0.38.11`) / `autonomous-orchestration` (`1.28.11`) versions unchanged and do NOT modify shared dual-copy helpers (`low-touch-policy.mjs`, `agent-discovery.mjs`, etc.).
- Zero external npm dependencies; do NOT add new files to `skills/software-development/openspec-delivery/` (preserve the 44-file cap) or `tests/` (preserve the 75-file inventory).
- Do NOT touch `scripts/**`, `tests/check-candidate.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 93).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/openspec-delivery.test.mjs,tests/protected-finish.test.mjs,tests/delivery-runtime.test.mjs,tests/low-touch-delivery.test.mjs,tests/pr-watch.test.mjs,tests/claude-packaging.test.mjs,tests/well-known-skills.test.mjs,tests/release-notes.test.mjs,tests/documentation.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, `delivery-cli.mjs < 40,200 B`, and `protected-finish.mjs < 40,500 B`.

---
title: Change Brief — Wave 5 Friction Reduction, Admission Helper, and openspec-delivery Headroom Recovery
type: brief
project: ai-coding-agent-skills
slug: wave5-friction-reduction-and-headroom-recovery
change_id: wave5-friction-reduction-and-headroom-recovery-01m8tegp23n4mn1cdnj4jheg1r
github_issue: 165
lane: shipped
status: shipped
stage: pr-open
prs: "166, 167"
worktree_head: 27f74b9
next_action: "Wait for PR #166 checks (verify + Aikido check code + Deep Review) to settle"
track: loop-improvement
scope_paths: skills/software-development/openspec-delivery, skills/autonomous-ai-agents/autonomous-implementation-review, docs/openspec-workflow.md, docs/claude-reviewer.md, openspec/specs/openspec-protected-finish, openspec/specs/contained-independent-review, tests/delivery-preflight.test.mjs, tests/review-candidate.test.mjs, .claude-plugin/marketplace.json, README.md, AGENTS.md, skills/software-development/AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: openspec-protected-finish, contained-independent-review
updated: 2026-12-02
shipped_date: 2026-12-02
shipped_commit: cbeda26
receipt_sha256: none
summary: "Recovered openspec-delivery headroom (46/50 files, change-guard.mjs 48,952 B), added 1-command review-candidate.mjs --admit, pr-watch --settle-all, and archive spec YAML frontmatter safeguard"
---

# Change Brief: Wave 5 Friction Reduction, Admission Helper, and `openspec-delivery` Headroom Recovery

## Goal

Eliminate the concrete runtime friction and headroom bottlenecks observed during Wave 5 (`#158`, `#159`) so subsequent Zero-Touch waves run faster with fewer Supervisor turns and safe structural headroom: (1) recover file-count (`50/50 -> <= 46/50`) and `change-guard.mjs` byte (`54,860/55,000 B -> <= 50,000 B`) headroom in `openspec-delivery` without losing functionality, (2) add a deterministic 1-command `review-candidate.mjs` admission-authoring + offline-check helper (computing `runtimeSha256` + `ledgerIdentity` + writing & verifying `admission.json` in one call) to eliminate manual JSON boilerplate and CLI flag mismatches, (3) add a single-command `pr-watch --settle-all` check waiter in `openspec-delivery` that blocks until all active checks (including `Aikido Security: Deep Review`) reach `COMPLETED` instead of repeated manual 60–120s polling turns, and (4) add an archive-closure frontmatter safeguard so newly promoted `openspec/specs/<capability>/spec.md` files get valid YAML frontmatter automatically before `validate:openspec`.

## Origin

Distilled directly from Wave 5 session friction audit (`#158`, `#159`, 2026-12-02) alongside `[[wave5-session-friction-observations-01m8tegp5c21x5a8d8n3sfnpa0]]`.

## Scope

1. **`openspec-delivery` Headroom Recovery (`skills/software-development/openspec-delivery`):**
   - Consolidate small internal helper modules or trim redundant scaffolding so `openspec-delivery` drops from `50/50` files to `<= 46/50` files and `change-guard.mjs` drops from `54,860`B to `<= 50,000`B while preserving 100% of existing behavior and tests.
   - Add a `pr-watch` (or `settle-pr`) subcommand to `delivery-cli.mjs` (or existing finish helper) that waits until required checks + `Aikido Security: Deep Review` reach `COMPLETED` and prints a compact JSON summary (`mergeStateStatus`, `checks`, `unresolvedThreads`).
   - Teach archive closure validation/tooling to ensure newly promoted capability specs include required YAML frontmatter (`metadata_version: 1`, `artifact: spec`, `capability: <name>`) before running `validate:openspec`.
2. **1-Command Review Admission Helper (`skills/autonomous-ai-agents/autonomous-implementation-review`):**
   - Add an `--admit` (or `admit-review` mode/flag on `review-candidate.mjs`) that reads `--expect` + `--host-config` + `--ledger`, computes `runtimeSha256` and `ledgerIdentity` using the exact internal functions, writes `admission.json` (`0600`) with validated `schemaVersion: 2` token budgets (`overheadTokens > 0`), and immediately runs the `--check` verification in one command.
3. **Tests, Specs & Synchronized Docs:**
   - Add focused tests in `tests/delivery-preflight.test.mjs` and `tests/review-candidate.test.mjs` covering headroom recovery, 1-command admission authoring + check, `pr-watch` settlement parsing, and archive frontmatter stamping.
   - Update `docs/openspec-workflow.md`, `docs/claude-reviewer.md`, delta specs (`openspec-protected-finish`, `contained-independent-review`), and packaging companions cleanly.

## Hard Invariants

- Never weaken review independence, `charter-v1`, token/USD caps, or `change-guard.mjs` custody invariants during refactoring.
- Keep dual-copy scripts (`planning-inventory.mjs`, `low-touch-policy.mjs`) byte-identical across `openspec-delivery` and `autonomous-implementation-review`.
- Keep all core scripts `<= 55,000`B (`change-guard.mjs <= 50,000`B target), all promoted specs `<= 45,000`B, and all skills `<= 50` files (`openspec-delivery <= 46` target).

## Non-Goals

- Changing `wiki-delivery-sync` or `release-train-supervisor` (owned by parallel sibling brief `[[continuous-wave-train-and-self-improvement-miner-01m8tb5x98ak8bzm1y4j6aq6s3]]`).
- Relaxing Aikido Security or `opengrep` gates.

## Done Looks Like

- `openspec-delivery` has `<= 46` files and `change-guard.mjs <= 50,000`B with all tests green.
- Supervisor can author + check `admission.json` in a single `review-candidate.mjs` invocation and wait for PR check settlement in a single command.
- All repository gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `opengrep` 0 new findings) and independent review pass.

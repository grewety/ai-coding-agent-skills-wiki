---
title: Change Brief — Batch Immutable Git Reads in autonomous-implementation-review (review-inputs.mjs)
type: brief
project: ai-coding-agent-skills
slug: review-inputs-git-batching
change_id: review-inputs-git-batching-01m95tm92w4za1fzmhhjjtmapm
github_issue: 243
lane: shipped
status: shipped
stage: pr-open
prs: "246, 247"
worktree_head: 876b1b9
next_action: Monitoring PR #246 (876b1b9, macOS core.precomposeunicode fix + claude-opus-5-5 PASS 0 findings) -> merge & fast-path archive (~24s!)
priority: 10
depends_on: none
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, .claude-plugin/marketplace.json, README.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/review-direct.test.mjs, tests/review-git-safety.test.mjs, tests/review-incremental.test.mjs
scope_specs: contained-independent-review
updated: 2026-12-06
shipped_date: 2026-12-06
shipped_commit: 27981b2
receipt_sha256: dc738a0
summary: "Shipped portable cat-file --batch and AsyncLocalStorage invocation-local immutable snapshots in autonomous-implementation-review (worker-handoff.mjs + review-inputs.mjs, 0.37.4 / autonomous-orchestration 1.27.5; PR #246 dc738a0, fast-path archive PR #247 27981b2 verified in 27s): cut forged-gate review-inputs.mjs Git launches 2,154 -> 672 (-68.8%), Direct-CLI 436 -> 127 (-70.9%), targeted Windows V8 coverage up across all 3 metrics, and hosted windows-latest hit a new record low of 16m18s (-37% vs pre-Wave 6 median)."
---

# Change Brief: Batch Immutable Git Reads in autonomous-implementation-review (review-inputs.mjs)

## Goal

Eliminate the **2,154** redundant production `git` subprocess launches inside
`skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs`
(measured in the Wave 6A Windows forged-gate trace: 982 `cat-file` size/body
probes in `blob`, 388 `verifiedGitRoot`, 372 `reviewPolicy`, 175 `buildExport`,
167 `ls-tree` in `tree`, and 70 `diff` calls in `reviewDiff`) using portable
`git cat-file --batch-check` / `cat-file --batch` and bounded invocation-local
immutable snapshots, cutting both macOS and Windows CI wall time and real
Direct-CLI review export latency while keeping 100% identical security and
custody guarantees.

## Scope

- `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs` — portable `cat-file --batch-check` + `cat-file --batch` for committed blob reads, combined safe `rev-parse` checks, and invocation-local immutable snapshot keyed by verified repo/object-store identity, object format, and exact commit/tree OID.
- Mechanical `autonomous-implementation-review` patch-version companions (`SKILL.md`, `.claude-plugin/marketplace.json`, `README.md`, `docs/*`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`) per repository `AGENTS.md`.
- Focused regression tests in `tests/review-git-safety.test.mjs`, `tests/review-incremental.test.mjs`, and `tests/review-direct.test.mjs` proving malformed/contradictory batch framing fails closed and mutable checkout/topology/ACL checks remain live.

## Hard Invariants

- Identical cryptographic digests, candidate export bytes, symlink/path-traversal refusal, replace-ref/graft checks, exact-head verification, and custody guarantees.
- Never cache mutable state (working tree status, index, symbolic refs, worktree registrations, ACLs, sealed files) and never fall back to a weaker path on malformed/contradictory batch output.
- Package file ceiling (`<= 50` files, Hermes `skills-guard` `verdict: safe`, `addedFindings: 0`), full `npm test` inventory, `--serial`, and `.github/workflows/ci.yml` stay unchanged.
- Per-host V8 coverage parity (Windows, macOS, Linux) and materially lower macOS & Windows wall time + strictly fewer `review-inputs.mjs` Git launches before crediting.

## Non-Goals

- Modifying `skills/software-development/openspec-delivery/scripts/` (owned by Wave 6A and `delivery-git-topology-and-tree-consolidation`).
- Modifying `.github/workflows/ci.yml` or weakening review containment checks.

## Done Looks Like

- `review-inputs.mjs` Git launches in the traced forged-gate and Direct-CLI suites drop dramatically (targeting > 60% reduction of the 2,154 calls) with materially lower macOS and Windows CI wall time.
- All unit, packaging, security, serial, build, and strict OpenSpec gates pass across all 3 OSes with independent exact-candidate review.

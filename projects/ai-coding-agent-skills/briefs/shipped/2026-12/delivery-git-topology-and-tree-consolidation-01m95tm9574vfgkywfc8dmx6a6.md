---
title: Change Brief — Consolidate Remaining Delivery Git Topology, Tree, and Ancestry Queries
type: brief
project: ai-coding-agent-skills
slug: delivery-git-topology-and-tree-consolidation
change_id: delivery-git-topology-and-tree-consolidation-01m95tm9574vfgkywfc8dmx6a6
github_issue: 248
lane: shipped
status: shipped
stage: pr-open
prs: "250, 251"
worktree_head: c355e40
next_action: "Monitor PR #250 3-OS CI + Aikido (Wave 8A pushed first under sequenced PR push rule; claude-opus-5-5 PASS 0 findings on c355e40)"
priority: 10
depends_on: native-fixture-subprocess-reduction-01m95cdb6t8ttsp441r0rb5cpm
scope_paths: skills/software-development/openspec-delivery/scripts/git-environment.mjs, skills/software-development/openspec-delivery/scripts/change-guard.mjs, skills/software-development/openspec-delivery/scripts/delivery-preflight.mjs, skills/software-development/openspec-delivery/scripts/change-workspace.mjs, skills/software-development/openspec-delivery/SKILL.md, .claude-plugin/marketplace.json, README.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/change-guard.test.mjs, tests/delivery-preflight.test.mjs, tests/git-environment.test.mjs
scope_specs: native-delivery-portability
updated: 2026-12-06
shipped_date: 2026-12-06
shipped_commit: 5cfed04
receipt_sha256: none
summary: "Shipped Wave 8A delivery Git topology/tree consolidation (1.23.5, -59.3% Windows delivery Git launches, macOS 11m30s, archive PR 23s)"
---

# Change Brief: Consolidate Remaining Delivery Git Topology, Tree, and Ancestry Queries

## Goal

Attack the remaining **4,465** production Git launches in
`skills/software-development/openspec-delivery/scripts/` that remain after Wave
6A's initial −2,658 cut (`9,342 -> 6,684`), targeting repeated `ls-tree` tree
reads, repeated `for-each-ref` replace-ref / `rev-parse --git-path info/grafts`
/ `rev-parse --show-toplevel` checks, `merge-base --is-ancestor`,
`rev-list --parents`, and `diff-tree` calls within a single verification
invocation — slashing both macOS and Windows CI wall time (targeting 2×–4×
cumulative speedup alongside Wave 6A and `review-inputs-git-batching`) and
accelerating real CLI verification.

## Scope

- `skills/software-development/openspec-delivery/scripts/{git-environment,change-guard,delivery-preflight,change-workspace}.mjs` — profile the remaining 4,465 delivery Git launches after Wave 6A merges, then consolidate/batch repeated immutable tree, ancestry, parent, and diff queries and redundant within-invocation topology/root probes (strictly revalidating at every trust boundary and discarding on any mutation, config, or store change).
- Keep `change-guard.mjs <= 50,000` bytes and `skills/software-development/openspec-delivery/ <= 49` files (reusing `git-environment.mjs` helpers).
- Mechanical `openspec-delivery` patch-version companions (`SKILL.md`, `.claude-plugin/marketplace.json`, `README.md`, `docs/*`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`) per repository `AGENTS.md`.
- Negative custody/tamper tests in `tests/change-guard.test.mjs`, `tests/delivery-preflight.test.mjs`, and `tests/git-environment.test.mjs` proving replace-ref injection, graft injection, mid-run mutation, and forged-gate/replay attacks are still rejected with exact failure reasons.

## Hard Invariants

- Identical cryptographic digests, forged-gate/replay rejection, replace-ref/graft detection, symlink/path-traversal refusal, exact-head verification, and private ACL custody checks.
- Never cache mutable checkout state (index, status, symbolic refs, worktree registrations, ACLs, sealed files) across mutations or invocations.
- Complete `npm test` inventory, `--serial` path, platform skip guards, `.github/workflows/ci.yml`, and per-host V8 coverage parity unchanged.

## Non-Goals

- Touching `autonomous-implementation-review/scripts/review-inputs.mjs` (owned by `review-inputs-git-batching`) or `.github/workflows/ci.yml`.
- Weakening replace-ref, graft, or forged-gate verification.

## Done Looks Like

- Remaining delivery production Git launches in the traced forged-gate suite drop from 4,465 by > 50% with materially lower macOS and Windows CI wall time on the same runner class.
- `change-guard.mjs <= 50,000` bytes, `openspec-delivery <= 49` files, per-host V8 coverage parity, full 3-OS CI + Aikido, and independent exact-candidate review all pass.

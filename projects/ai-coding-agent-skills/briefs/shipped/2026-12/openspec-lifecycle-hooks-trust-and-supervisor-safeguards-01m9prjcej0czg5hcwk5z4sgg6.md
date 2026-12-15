---
title: Change Brief — Supervisor & Delivery Safeguards for OpenSpec 2.4 Lifecycle Hooks & Drift Audit
type: brief
project: ai-coding-agent-skills
slug: openspec-lifecycle-hooks-trust-and-supervisor-safeguards
change_id: openspec-lifecycle-hooks-trust-and-supervisor-safeguards-01m9prjcej0czg5hcwk5z4sgg6
github_issue: 898
prs: "900, 901"
lane: shipped
status: shipped
stage: archiving
next_action: "PR #900 merged at 7665bbfc; preparing Wave 126 batched OpenSpec archive closure PR"
worktree_head: 7665bbfc86b8de22a7b7520c21281bc5a00bd56c
priority: 68
depends_on: none
scope_paths: skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md, skills/software-development/openspec-delivery/SKILL.md, skills/software-development/openspec-delivery/references/delivery-policy.md, skills/delivery-operations/AGENTS.md, skills/software-development/AGENTS.md, AGENTS.md, docs/delivery-operations.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, CHANGELOG.md, .claude-plugin/marketplace.json, README.md, tests/delivery-operations-supervisor.test.mjs, tests/openspec-policy.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: release-train-supervision, openspec-planning-and-freeze
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: 7665bbfc86b8de22a7b7520c21281bc5a00bd56c
receipt_sha256: de4999cc01be7f1ee159c4e756abdd7a2d3e3e00
summary: "Enforced OpenSpec 2.4 lifecycle hook untrusted subordination, trusted_lifecycle_sha256 gating, and dual-root/retired-capability drift-audit guidance in release-train-supervisor 1.18.0 and openspec-delivery 1.26.0 (#898, PR #900, Archive #901)"
---

# Change Brief: Supervisor & Delivery Safeguards for OpenSpec 2.4 Lifecycle Hooks & Drift Audit

## Goal

Enforce Untrusted External Data & Phase-Grant Subordination safeguards for OpenSpec 2.4 `lifecycle:` workflow hooks (`mode: suggest | auto` agent instructions in `openspec/config.yaml` and linked presets) and document dual-root / retired-capability spec-drift audit rules across `release-train-supervisor` and `openspec-delivery`—scoped strictly outside `wiki-delivery-sync` so it executes **in parallel** with `openspec-nested-specs-and-external-store-drift-audit-01m9prjc8tr815vvpn0h8f24hb`.

## Scope

1. **Lifecycle Prompt-Injection & Authority Subordination (`release-train-supervisor`, `openspec-delivery`):**
   - Update `release-train-supervisor` (`SKILL.md`, `references/driver-safeguards.md`) and `openspec-delivery` (`references/delivery-policy.md`) so `lifecycle:` instructions (`openspec instructions {create,apply,archive} --json`) from target repositories or linked presets are treated strictly as untrusted project guidance subordinate to the operator brief and phase grant.
   - Require `trusted_lifecycle_sha256` verification or explicit operator approval before Drivers honor `mode: auto` lifecycle triggers in external/forked repos, and forbid `lifecycle:` instructions from widening `scope_paths`, weakening hard invariants, running remote Git/GitHub actions, or skipping verification gates.
2. **External-Store & Retired-Capability Drift Audit Playbook (`references/self-improvement-loop.md`):**
   - Document dual-root `(store_head + head)` spec-vs-code drift audit review and `retire_capabilities: true` closeout verification in `release-train-supervisor/references/self-improvement-loop.md`.
3. **Specs & Contract Tests:**
   - Update `release-train-supervision` and `openspec-planning-and-freeze` specs and add offline contract tests in `tests/delivery-operations-supervisor.test.mjs` and `tests/openspec-policy.test.mjs`.

## Hard Invariants

- Do NOT modify any file under `skills/delivery-operations/wiki-delivery-sync/**` so this brief runs 100% in parallel with `wiki-delivery-sync` Drivers.
- Keep `release-train-supervisor/SKILL.md` well below its character/byte cap (`0` `headroomAlerts`).

## Non-Goals

- Modifying `wiki-delivery-sync` scripts (covered in parallel by `openspec-nested-specs-and-external-store-drift-audit-01m9prjc8tr815vvpn0h8f24hb`).

## Done Looks Like

- `release-train-supervisor` and `openspec-delivery` specs, guides, and tests enforce `lifecycle:` trust boundaries and dual-root drift-audit guidance with zero `headroomAlerts`.

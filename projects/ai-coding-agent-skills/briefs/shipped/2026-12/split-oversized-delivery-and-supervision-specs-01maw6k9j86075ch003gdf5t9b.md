---
title: Change Brief — Split oversized delivery-wiki and release-train-supervision specs
type: brief
project: ai-coding-agent-skills
slug: split-oversized-delivery-and-supervision-specs
change_id: split-oversized-delivery-and-supervision-specs-01maw6k9j86075ch003gdf5t9b
github_issue: "1104"
scope_paths: openspec/specs/
scope_specs: delivery-wiki, release-train-supervision
lane: shipped
status: shipped
stage: archiving
prs: "1106, 1108"
next_action: "Watch Archive PR #1108 checks (#1104)"
worktree_head: 590dc54e9be9d71589b1d4d518032b086a23d06e
updated: 2026-12-27
track: loop-improvement
priority: 8
depends_on: none
shipped_date: 2026-12-27
shipped_commit: 8efc8385
review_gates_required: none
receipt_sha256: none
summary: "Split delivery-wiki (29,187 B) & release-train-supervision (31,646 B) into delivery-wiki-readiness (15,136 B) & release-train-driver-runtime (13,155 B) with 109/289 parity"
---

# Change Brief: Split oversized delivery-wiki and release-train-supervision specs

## Goal

Restore spec headroom under `scripts/limits.json` (`specMaxBytes: 45000`, `specWarnBytes: 38250`) by splitting cohesive sub-capabilities out of `openspec/specs/release-train-supervision/spec.md` (`44,508 / 45,000 B`, only `492 B` remaining) and `openspec/specs/delivery-wiki/spec.md` (`44,035 / 45,000 B`, only `965 B` remaining) along domain boundaries with zero loss of normative requirements or scenarios, unblocking upcoming Wave-Train roadmap changes (Waves A–D).

## Scope

1. Split cohesive requirement groups from `openspec/specs/release-train-supervision/spec.md` and `openspec/specs/delivery-wiki/spec.md` into dedicated capability spec directories under `openspec/specs/<new-capability>/spec.md` (following `PROJECT.md` Rule 8 — never drop invariants or compress prose into ambiguity).
2. Update any tests or references enumerating those spec paths so `openspec validate --all --strict`, `validate-openspec-metadata.mjs`, and `check-candidate.mjs` pass cleanly with both specs well below `specWarnBytes` (`38,250 B`).

## Hard Invariants

- Zero normative requirements or scenarios dropped or weakened.
- Preserve `openspec/changes/archive/` immutability.

## Non-Goals

- Changing runtime code behavior or weakening `specMaxBytes` without first splitting domain capabilities.

## Done Looks Like

- Both `openspec/specs/release-train-supervision/spec.md` and `openspec/specs/delivery-wiki/spec.md` drop below `38,250 B` with zero `byte_caps` headroom alerts for either spec and all `openspec validate --all --strict` + test suites passing.

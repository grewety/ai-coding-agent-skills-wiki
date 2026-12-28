---
title: Change Brief — Split release-train-supervision spec below 38,250 B headroom cap
type: brief
project: ai-coding-agent-skills
slug: split-release-train-supervision-spec
change_id: split-release-train-supervision-spec-01maz3s6nschsqnqghtxv2k82j
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/1176
scope_paths: openspec/specs/release-train-supervision/, openspec/specs/delivery-wiki/, openspec/specs/delivery-wiki-fleet-status/
scope_specs: release-train-supervision
lane: shipped
status: shipped
stage: shipped
shipped_date: 2026-12-28
priority: 10
depends_on: none
track: loop-improvement
prs: "1178, 1179"
shipped_commit: 0c434027
review_gates_required: none
receipt_sha256: none
summary: Extracted 6 delivery-wiki fleet-status requirements into openspec/specs/delivery-wiki-fleet-status/spec.md (8,966 B), reducing release-train-supervision/spec.md to 34,575 B below the 38,250 B headroom cap in PRs 1178 and 1179
next_action: none
worktree_head: 9b351902f1dcaf27d2752a5f84feccfa560c7cdc
updated: 2026-12-28
---

# Change Brief: Split `release-train-supervision` spec below 38,250 B headroom cap

## Goal

Reduce `openspec/specs/release-train-supervision/spec.md` from `43,278` bytes (`check-candidate.mjs` `headroomAlerts` warning at `38,250` B, hard cap `45,000` B; only `1,722` B remaining at `5a6b478d`) well below the `38,250` B warning threshold by moving cohesive self-contained capability requirements (such as `delivery-wiki fleet-status` or modular runner sub-specs) into dedicated OpenSpec capability file(s) with zero semantic loss.

Supersedes raw Wave-43 stub `wave-headroom-near-miss-01mawz4s005qstnsabj1aq0m85` (evidence in `logs/wave-recaps/ai-coding-agent-skills/wave-43.md`).

## Problem Context (Sanitized)

- `check-candidate.mjs` on `5a6b478d` reports `openspec/specs/release-train-supervision/spec.md: 43278 bytes (headroom warning at 38250)`.
- `watchdog-daemon-and-prompt-pipeline-configurator-01maw39teg5awhh880q0rnmekj` (`scope_specs: release-train-supervision`) cannot safely land new requirements against a `1,722`-byte ceiling without breaching the `45,000`-byte hard limit.

## Scope

1. Audit `openspec/specs/release-train-supervision/spec.md` sections and move the `delivery-wiki fleet-status` / standalone read-only snapshot requirements (or an equally cohesive Wave-Train sub-capability) into a dedicated capability spec (`openspec/specs/delivery-wiki-fleet-status/spec.md` or existing `openspec/specs/delivery-wiki/spec.md` only if headroom stays `< 38,250` B).
2. Update any cross-references or `openspec validate --all --strict` / `validate-openspec-metadata.mjs` / `check-candidate.mjs` checks if needed while keeping all requirement semantics, scenarios, and test assertions 100% intact.
3. Verify `release-train-supervision/spec.md` clears the `38,250` B headroom alert and `openspec validate --all --strict` + `npm run check:candidate` pass with zero failures.

## Hard Invariants

- Preserve every normative requirement (`SHALL`/`MUST`) and scenario verbatim during spec extraction—pure structural modularization, zero weakened invariants or dropped behaviors.
- Follow the repository's OpenSpec two-PR lifecycle (`MODIFIED`/`REMOVED` + `ADDED` delta specs cleanly archived, zero direct unarchived `openspec/specs/` edits if prohibited by `main_spec_edits` guard).

## Non-Goals

- Modifying runtime CLI behavior, skill prompts, or `release-train-supervisor` scripts (`cross-harness-native-usage-telemetry` and `watchdog-daemon` stay separate and file-disjoint).

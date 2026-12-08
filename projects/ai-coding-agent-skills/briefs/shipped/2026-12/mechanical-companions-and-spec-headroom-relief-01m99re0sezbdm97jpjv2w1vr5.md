---
title: Change Brief — Wiki Mechanical Companions Sync and Spec Headroom Relief
type: brief
project: ai-coding-agent-skills
slug: mechanical-companions-and-spec-headroom-relief
change_id: mechanical-companions-and-spec-headroom-relief-01m99re0sezbdm97jpjv2w1vr5
github_issue: 305
lane: shipped
status: shipped
stage: implementing
worktree_head: 946b60ba7040dd9cbf7d39d00a90a95a73ad4c7a
next_action: Driver W18-C syncing AGENTS.md companions and compacting capped specs
track: loop-improvement
priority: 75
depends_on: none
scope_paths: AGENTS.md, openspec/specs/openspec-integration/spec.md, openspec/specs/release-train-supervision/spec.md, openspec/specs/contained-independent-review/spec.md, openspec/specs/delivery-wiki/spec.md
scope_specs: openspec-integration, release-train-supervision, contained-independent-review, delivery-wiki
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: d5e911d6a4e3ca24cd1ff3f16fc2d15edc5eb257
receipt_sha256: none
prs: "306, 307, 308, 309"
summary: "Wave 18 shipped Windows/macOS CI shard spread + review/preflight polish (#306), wiki mechanical companions + 100%-capped spec headroom relief (#307), default Supervisor rotation pane cleanup + pr-watch retry + fast-gate policy (#308), and combined archive (#309)"
---

# Change Brief: Wiki Mechanical Companions Sync and Spec Headroom Relief

## Goal

Eliminate two recurring Wave 16–17 friction sources without changing runtime behavior:
1. Update `AGENTS.md`'s `openspec-mechanical-companions` map to include `skills/delivery-operations/wiki-delivery-sync` and its version-pin companions (`scaffold.mjs`, `packages/delivery-wiki-cli/package.json`, `tests/wiki-bootstrap-installers.test.mjs`, `tests/delivery-operations.test.mjs`, `tests/delivery-operations-wave-train.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`), and record `release-train-supervisor/references/self-improvement-loop.md` cleanly in `AGENTS.md` local contracts.
2. Compact/trim prose verbosity in the 4 headroom-capped capability specs currently sitting at `98%–100%` of the `45,000`-byte cap (`openspec-integration` `44,975 B`, `release-train-supervision` `44,952 B`, `contained-independent-review` `44,806 B`, `delivery-wiki` `44,320 B`) down below `85%` (`< 38,000 B` each) while preserving 100% of requirements, normative semantics, and `WHEN`/`THEN` scenario coverage.

## Problem Statement

Observed across Waves 16–17:
- W17-B (`#299`) paused twice waiting on Driver scope approval for mechanical `wiki-delivery-sync 1.10.1` version-pin files missing from `AGENTS.md`'s `openspec-mechanical-companions` marker.
- Claude Opus R2 noted `AGENTS.md` had not yet recorded the durable `self-improvement-loop.md` workflow contract added in PR #301.
- Four core specs sit at `98%–100%` of their hard `45,000`-byte cap (`openspec-integration` has only `25` bytes left, `release-train-supervision` has `48` bytes left), forcing every future change to either risk overflow or invent side-specs.

## Scope

1. **Synchronize `AGENTS.md`:**
   - Add `skills/delivery-operations/wiki-delivery-sync` (and its version-pin companions including `packages/delivery-wiki-cli/package.json`, `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs`, `tests/wiki-bootstrap-installers.test.mjs`, `tests/delivery-operations.test.mjs`, `tests/delivery-operations-wave-train.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`) to `<!-- openspec-mechanical-companions: ... -->`.
   - Record the durable `release-train-supervisor/references/self-improvement-loop.md` zero-confirmation default and 7-question end-of-wave loop cleanly in `AGENTS.md` Local Contracts (reconciling it with Friction Miner).
2. **Spec headroom relief (strictly lossless compaction):**
   - Tighten duplicated/verbose wording across `openspec/specs/openspec-integration/spec.md`, `openspec/specs/release-train-supervision/spec.md`, `openspec/specs/contained-independent-review/spec.md`, and `openspec/specs/delivery-wiki/spec.md` so each lands cleanly below `38,000` bytes (`< 85%` of the `45,000`-byte cap) while preserving every `### Requirement:` heading, every normative invariant, and valid `openspec validate --all --strict` + `npm run validate:openspec -- --require-issue`.

## Hard Invariants

- Zero removal or weakening of any requirement, security invariant, or scenario assertion across the 4 compacted specs.
- `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run check:candidate -- --base origin/main --json`, and `npm test` all pass with 0 `byte_caps` spec warnings.
- Does not touch `scripts/*.mjs`, `skills/**`, or `tests/*.mjs` (disjoint from siblings `ci-macos-windows-shard-spread-and-review-runner-polish-01m99re0qe125kctf76ah6rxph` and `supervisor-rotation-pane-cleanup-and-pr-watch-hardening-01m99txgk2efqcccvqn63xfw8r`).

## Non-Goals

- Changing runtime code, skill versions, or test files (owned by sibling brief `ci-macos-windows-shard-spread-and-review-runner-polish-01m99re0qe125kctf76ah6rxph`).

## Done Looks Like

- All 4 core specs drop below `38,000` bytes (`0` `spec_bytes` headroom warnings in `check:candidate` and `wave-plan --readiness-lint`).
- `AGENTS.md` documents `wiki-delivery-sync` mechanical companions and the `self-improvement-loop.md` contract cleanly.

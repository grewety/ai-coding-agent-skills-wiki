---
title: Change Brief — Aikido-Clean Path Containment Helper and Zero-Confirmation Self-Improvement Policy
type: brief
project: ai-coding-agent-skills
slug: aikido-clean-path-helper-and-zero-confirm-policy
change_id: aikido-clean-path-helper-and-zero-confirm-policy-01m993akd76eeyvw9qy8rctvvy
github_issue: null
lane: next
status: ready
track: loop-improvement
priority: 60
depends_on: pre-review-candidate-self-gate-01m993ak0h7p8hvx9bcp13gzar, reviewer-package-headroom-relief-01m993ak6vsvrbbpr34ex6de5y, pr-watch-single-call-snapshot-01m993ak4p359ebfw99d770tq8, safe-worktree-lifecycle-and-archive-cli-01m993ak9078zcwerad7ba3rhc
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/record-io.mjs, skills/software-development/openspec-delivery/scripts/record-io.mjs, skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md, tests/record-io-containment.test.mjs
scope_specs: openspec-integration
updated: 2026-12-07
---

# Change Brief: Aikido-Clean Path Containment Helper and Zero-Confirmation Self-Improvement Policy

## Goal

Eliminate the two remaining causes of avoidable human governance interruptions during autonomous Wave-Trains:
1. Standardize an Aikido-clean `assertContainedPath(root, target)` helper across `record-io.mjs` so future PRs clear Aikido SAST with `0` false-positive review threads automatically.
2. Codify the **Zero-Confirmation Approach Default** and **Mandatory End-of-Wave 7-Question Self-Improvement Loop** inside the `release-train-supervisor` skill so every Supervisor instance applies them by default.

## Problem Statement

Observed across Waves 10–13:
- Waves 11A (`L1`) and 11B (`M1`) both required human Decision Cards strictly to disposition Aikido SAST path-traversal false positives on `record-io.mjs` / worktree paths — whereas PR #266's medium finding cleared automatically once rewritten with explicit `path.relative` containment (`need(relative(file))`).
- Several Decision Cards merely asked the operator to confirm option `1` (the zero-drift recommended default) when there was no goal, scope, or invariant drift.
- End-of-wave self-improvement needed a default, repeatable 7-question retrospective feeding directly into prioritized briefs and `next/` plan overhauls.

## Scope

1. Add a reusable, fail-closed `assertContainedPath(root, target)` helper (using `path.resolve` + `path.relative` non-escaping checks recognized cleanly by Aikido/opengrep) inside both byte-identical `record-io.mjs` copies (`autonomous-implementation-review` and `openspec-delivery`) and route dynamic file accesses through it.
2. Add unit tests (`tests/record-io-containment.test.mjs`) verifying valid contained paths pass and `..` / prefix-collision / drive-escape paths fail closed, plus verify local `opengrep-cli` / Aikido rules report `0` findings on `record-io.mjs`.
3. Add `skills/delivery-operations/release-train-supervisor/references/self-improvement-loop.md` codifying:
   - **Zero-Confirmation Approach Default:** Execute the safe, reversible recommended default directly (logging a 1-line audit note) whenever goal, scope, invariants, and spend caps have zero drift; escalate ONLY on real governance gates.
   - **Default 7-Question End-of-Wave Self-Improvement Loop:** Automatically evaluate Speed/Critical Path, Preventable Roundtrips, Token/Cost Efficiency, Footguns, Headroom/Cap Pressure, Unnecessary Human Interruptions, and Plan Overhaul after every wave, mint/update briefs sorted speed-first, and re-rank `briefs/next/`.

## Hard Invariants

- Both copies of `record-io.mjs` remain byte-identical.
- All packages stay cleanly under `50` files and `SKILL.md < 6500` chars (`depends_on` Wave headroom relief).
- Zero weakening of path containment or custody enforcement.

## Non-Goals

- Suppressing genuine security vulnerabilities or bypassing Aikido checks via ignore comments.

## Done Looks Like

- `record-io.mjs` passes local `opengrep`/Aikido SAST with `0` path-traversal findings and passes `tests/record-io-containment.test.mjs`.
- `release-train-supervisor` carries the canonical Zero-Confirmation & Default 7-Question Self-Improvement Loop reference cleanly within package limits, and full 3-OS CI + `verify` + Aikido pass with `0` threads.

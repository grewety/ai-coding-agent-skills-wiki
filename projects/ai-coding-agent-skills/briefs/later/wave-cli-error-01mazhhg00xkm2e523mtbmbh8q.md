---
title: Wave feedback — cli error
type: brief
project: ai-coding-agent-skills
slug: wave-cli-error
change_id: wave-cli-error-01mazhhg00xkm2e523mtbmbh8q
github_issue: null
lane: later
status: brief
gate: full-delivery
track: loop-improvement
updated: 2026-12-29
scope_specs: none
---

# Wave feedback — cli error

Reproduce and correct the CLI error with a local fixture.

Wave wave-47 recorded 1 event(s).
Verification record: waves/wave-47/verification.json (SHA-256 cf387553d4bf6cc05018f31aa0ec73338ea2a5aec75bc584ba829edbf3c0c977)
Friction log: waves/wave-47/friction.json (SHA-256 77b648f0011ac6ab621e415be171aa4c6a94c11374eeb7b6a40912b046f98242)

## Scope

Verify the evidence and establish concrete scope before promotion:
1. Reproduce and diagnose why `node scripts/run-readonly-review.mjs --client claude --model claude-opus-5-6 --host-auth ...` exited `1` in Wave-47 (`Read-only review stopped: Review read roots overlap the operator's private profiles` at `review-direct-worktree.mjs:144`) on WSL2 when `--repo` / `--brief` / `--check-candidate` were supplied.
2. Add an isolated unit/regression fixture and fix host-auth read-root verification without weakening profile-isolation boundaries.

## Hard Invariants

Preserve all applicable approvals, independent review, CI and security gates.

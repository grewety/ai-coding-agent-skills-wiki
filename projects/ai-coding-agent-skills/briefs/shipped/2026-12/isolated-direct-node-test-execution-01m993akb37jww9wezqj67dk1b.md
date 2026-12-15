---
title: Change Brief — Isolate Direct node --test Execution from Ambient Host State
type: brief
project: ai-coding-agent-skills
slug: isolated-direct-node-test-execution
change_id: isolated-direct-node-test-execution-01m993akb37jww9wezqj67dk1b
github_issue: 293
prs: "294, 295, 296, 297"
lane: shipped
status: shipped
stage: pr-open
worktree_head: 925f38a8
next_action: "Monitoring PR #296 CI + Aikido settlement (Claude Opus R1 approved)"
track: loop-improvement
priority: 65
depends_on: none
scope_paths: tests/review-direct.test.mjs, tests/review-direct-fixture.mjs
scope_specs: native-delivery-portability
updated: 2026-12-08
shipped_date: 2026-12-08
shipped_commit: 777ebe1af52b99ac67df9854730f9abc01881e83
receipt_sha256: none
summary: "Wave 16 shipped CI concurrency + contract self-gates + review runner hardening (#294), safe worktree-lifecycle & archive-change CLIs (#295), direct node --test isolation (#296), and combined archive (#297)"
---

# Change Brief: Isolate Direct `node --test` Execution from Ambient Host State

## Goal

Ensure running any individual test suite directly via `node --test <file>` behaves identically to `npm test` on Windows, macOS, and Linux — eliminating ambient `~/.grok` discovery failures in `tests/review-direct.test.mjs` and unisolated `%TEMP%` ACL failures in direct `node --test` runs.

## Problem Statement

Observed across Waves 11–13:
- Two tests in `tests/review-direct.test.mjs` fail locally on Windows whenever `%TEMP%` lives under `C:\Users\<user>` because upward `.grok` discovery finds the operator's ambient `~/.grok`.
- During Wave 13 R3 review, `claude-opus-5-5` ran `node --test tests/low-touch-review.test.mjs` directly and saw 21 unrelated tests fail with `"Expected a private host-owned review ledger directory"` because `npm test`'s private-temp harness wasn't active under direct `node --test`, creating noisy coverage limitations and false alarms for Drivers and reviewers.

## Scope

1. Update `tests/review-direct.test.mjs` so synthetic discovery tests isolate `HOME`/`USERPROFILE`/search boundaries cleanly and never walk up into the operator's real `~/.grok`.
2. Export a shared private-ACL temp helper (`tests/helpers/private-temp.mjs`, reusing the Wave 11B Windows owner-only ACL mechanism) and ensure tests that invoke `protectedLedger` / owner-private directories work identically under both direct `node --test <file>` and `npm test`.
3. Add regression assertions proving direct `node --test tests/review-direct.test.mjs` passes even when `HOME`/`USERPROFILE` contains a `.grok` directory and `TEMP` sits under `%USERPROFILE%`.

## Hard Invariants

- Never weakens production `privatePath()` / `protectedLedger` ACL enforcement or real `.grok` discovery behavior in shipped skill scripts — isolation is strictly in test fixtures/harnesses.
- Works identically on Windows, macOS, and Linux.

## Non-Goals

- Changing production `review-spend.mjs` or `agent-discovery.mjs` custody rules.

## Done Looks Like

- Direct `node --test tests/review-direct.test.mjs` and `node --test tests/low-touch-review.test.mjs` pass `100%` locally with zero ambient host workarounds, and full 3-OS CI + `verify` + Aikido pass cleanly.

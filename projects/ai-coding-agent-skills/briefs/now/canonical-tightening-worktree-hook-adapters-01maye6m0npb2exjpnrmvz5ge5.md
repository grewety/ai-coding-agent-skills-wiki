---
title: Change Brief — Tightening-only canonical hook adapters and startup-once finalization
type: brief
project: ai-coding-agent-skills
slug: canonical-tightening-worktree-hook-adapters
change_id: canonical-tightening-worktree-hook-adapters-01maye6m0npb2exjpnrmvz5ge5
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/1151
scope_paths: scripts/worktree-lifecycle.mjs, scripts/worktree-lifecycle-helpers.mjs, tests/worktree-lifecycle.test.mjs
scope_specs: none
lane: now
status: active
stage: proposing
track: loop-improvement
priority: 88
depends_on: none
prs: []
next_action: "Phase 1 planning and charter-v1 gate"
worktree_head: 20cc91851249a1bc242d4c2a35fafc8938327737
updated: 2026-12-28
---

# Change Brief: Tightening-only canonical hook adapters and startup-once finalization

## Goal

Harden `scripts/worktree-lifecycle.mjs` with the canonical hook architecture from [[warp-evaluation]]:
1. **One canonical internal hook model behind vendor format adapters:** Parse vendor hook formats (Cursor `hooks.json`, Claude Code hooks config, Codex hooks config, plus native 4-stage worktree hooks) into one canonical internal envelope so the lifecycle runner never branches on vendor-specific vocabulary.
2. **Startup-once finalization:** Load, validate, and freeze the resolved hook configuration once at run/worker initialization so later repository edits during a Driver turn cannot add, remove, or replace active hook definitions mid-run.
3. **Tightening-only permission policy:** Enforce that hook verdicts can only observe, annotate, deny, or require confirmation—never loosen `AlwaysAsk`, denylists, protected paths, or fail-closed containment rules, with an optional per-source `strict: true` fail-closed error mode.

## Problem Context (Sanitized)

- As coding harnesses adopt incompatible hook JSON schemas (Cursor, Claude Code, Codex), supporting each format directly inside lifecycle scripts creates vendor lock-in and inconsistent failure semantics.
- Reading hook definitions lazily from a mutable worktree mid-turn exposes a confused-deputy risk where a Driver's edits could register or disable hooks before `after_run` or `before_remove`.

## Scope

1. **Canonical hook model & vendor format adapters (`scripts/worktree-lifecycle-helpers.mjs`):**
   - Define a canonical hook binding record (`stage`, `source`, `command`, `timeoutMs`, `allowedEffects`, `strict`, `adapter`) with explicit adapters mapping Cursor, Claude Code, Codex, and native 4-stage (`after_create`, `before_run`, `after_run`, `before_remove`) declarations into the canonical model.
   - Reject undeclared effects or unsupported vendor bindings at activation time with structured diagnostics.
2. **Startup-once finalization & tightening-only policy (`scripts/worktree-lifecycle.mjs`):**
   - Freeze (`Object.freeze` / immutable snapshot) the parsed hook set once at invocation startup before executing any stage, so subsequent edits inside the worktree cannot alter the active hook set for that run.
   - Implement a single `evaluateHookVerdict(basePolicy, hookVerdict)` policy seam enforcing **tightening-only** semantics (`allow` from a hook can never override a base `deny`, `require_confirmation`, protected-path guard, or denylist; hook errors fail closed when `strict: true`).
   - Preserve 100% backward compatibility with existing opt-in 4-stage `worktree-lifecycle.mjs` invocations and zero execution when hooks are unconfigured.
3. **Offline deterministic tests:**
   - Extend `tests/worktree-lifecycle.test.mjs` covering vendor adapter normalization (Cursor/Claude/Codex/native), startup-once immutability against mid-run config edits, tightening-only verdict enforcement (proving hooks cannot loosen `deny` or `require_confirmation`), and `strict: true` fail-closed behavior.

## Hard Invariants

- **100% tool-agnostic, zero external dependencies:** Pure Node ESM built-ins only; no harness binary required at runtime.
- **No implicit code execution:** Hooks run only when explicitly opted in; never auto-discover or execute untrusted hooks from `~/.cursor/` or unconfigured repos.
- **Containment preserved:** Keep canonical path containment, bounded timeouts, and symlink/junction protections in `scripts/worktree-lifecycle.mjs`.

## Non-Goals

- Modifying skill packages under `skills/` (kept cleanly in `scripts/` for maximal wave parallelism).
- Adding server-side prompt hooks or cloud execution config.

## Done Looks Like

- `scripts/worktree-lifecycle.mjs` normalizes Cursor/Claude/Codex/native hook declarations through one canonical model, finalizes the hook set once at startup, and enforces tightening-only verdict policy with deterministic unit tests passing.

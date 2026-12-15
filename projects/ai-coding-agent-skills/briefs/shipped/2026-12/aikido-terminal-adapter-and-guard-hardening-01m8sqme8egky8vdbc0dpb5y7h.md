---
title: "Change Brief — Aikido Terminal Adapter Hardening (#142, #143, #144)"
type: brief
project: ai-coding-agent-skills
slug: aikido-terminal-adapter-and-guard-hardening
change_id: aikido-terminal-adapter-and-guard-hardening-01m8sqme8egky8vdbc0dpb5y7h
github_issue: 142
lane: shipped
status: shipped
stage: pr-checks
prs: "#152, #156"
worktree_head: 6a796a3
next_action: "Wait for PR #152 checks + Aikido Deep Review to settle, then squash-merge and archive"
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/terminal-adapters.mjs, tests/terminal-adapters.test.mjs
updated: 2026-12-01
shipped_date: 2026-12-01
shipped_commit: 6e29c7a
receipt_sha256: none
summary: "Hardened terminal-adapters.mjs descendant lifecycle/quiescence, bounded stdout/stderr capture, and symlink-safe transport writes (closes #142, #144, terminal-adapters #143)"
---

# Change Brief: Aikido Terminal Adapter Hardening (#142, #143, #144)

## Goal
Harden `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/terminal-adapters.mjs` to close Aikido security issues `#142` (detached descendant lifecycle), `#143` (unbounded worker stdout/stderr capture), and `#144` (worker-controlled transport symlinks) with deterministic regression tests.

## Scope
- `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/terminal-adapters.mjs`:
  1. **Detached descendant lifecycle (`#142`, Aikido `1151615162`):** Launch worker attempts in an identity-bound process group/session (or Windows job object), terminate the complete owned tree on completion, timeout, or violation, and perform positive quiescence verification before `publishResult` and `readHandoff` (fail closed if ownership or quiescence cannot be verified).
  2. **Bounded stdout/stderr capture (`#143`, Aikido `1151615159`):** Enforce explicit byte caps on worker stdout/stderr capture buffers and fail closed or truncate deterministically when exceeded so a worker cannot exhaust orchestrator memory or disk.
  3. **Symlink-safe transport captures (`#144`, Aikido `1151615150`):** Canonicalize and enforce `O_NOFOLLOW` / realpath base-directory checks on every transport capture write so worker-controlled symlinks cannot redirect host writes outside the approved capture root.
- `tests/terminal-adapters.test.mjs` (plus any mechanical companion version pins per `PROJECT.md` `parallel_companions`): add focused regression tests covering process-tree termination/quiescence, stdout/stderr byte bounds, and transport symlink rejection.

## Hard Invariants
- Keep `autonomous-implementation-review` within the 50-file package ceiling and `terminal-adapters.mjs` `<= 55,000` bytes.
- Preserve cross-platform (`linux`, `darwin`, `win32`) behavior and zero-finding `opengrep` status on changed code (`addedFindings: 0` vs `main`).
- Preserve fail-closed behavior whenever ownership, quiescence, buffer limits, or path boundaries cannot be verified.

## Non-Goals
- No changes to `change-guard.mjs` (`[[aikido-change-guard-and-worker-test-hardening-01m8sr03mfrck8zv5cpkehh58e]]`) or `.github/workflows/publish-skills.yml` (`[[publish-skills-action-pinning-audit-01m8sr03pg7y6wdpamxgtwndbh]]`).
- No changes to local-CLI SAST false positives (`#141`, already ignored and closed).

## Done Looks Like
- Issues `#142`, `#144`, and the `terminal-adapters.mjs` portion of `#143` are resolved with focused regression tests and passing repository gates (`npm test`, `npm run build`, strict OpenSpec, `opengrep` 0 new findings).

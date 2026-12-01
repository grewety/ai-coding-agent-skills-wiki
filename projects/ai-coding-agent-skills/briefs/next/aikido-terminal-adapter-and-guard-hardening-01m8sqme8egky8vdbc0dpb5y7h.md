---
title: Change Brief — Aikido Terminal Adapter, Change-Guard, and Publish-Workflow Hardening
type: brief
project: ai-coding-agent-skills
slug: aikido-terminal-adapter-and-guard-hardening
change_id: aikido-terminal-adapter-and-guard-hardening-01m8sqme8egky8vdbc0dpb5y7h
github_issue: null
lane: next
status: brief
updated: 2026-12-01
---

# Change Brief: Aikido Terminal Adapter, Change-Guard, and Publish-Workflow Hardening

## Goal
Harden `terminal-adapters.mjs`, `change-guard.mjs`, and `.github/workflows/publish-skills.yml` to resolve all 4 genuine Aikido `ai_pentest` security issues (`#140`, `#142`, `#143`, `#144`) in one cohesive Wave 4 change.

## Scope
- `skills/autonomous-ai-agents/autonomous-implementation-review/scripts/terminal-adapters.mjs`:
  1. **Detached descendant lifecycle (`#142`, Aikido `1151615162`):** Launch worker attempts in an identity-bound process group/session (or Windows job object), terminate the complete owned process tree on completion/timeout/violation, and verify quiescence before `publishResult` and `readHandoff` (fail closed if ownership or quiescence cannot be verified).
  2. **Bounded stdout/stderr capture (`#143`, Aikido `1151615159`):** Enforce explicit byte limits on worker stdout/stderr capture buffers and fail closed / truncate deterministically when exceeded so a worker cannot exhaust orchestrator memory or disk.
  3. **Symlink-safe transport captures (`#144`, Aikido `1151615150`):** Canonicalize and enforce `O_NOFOLLOW` / realpath base-directory checks on every transport capture write so worker-controlled symlinks cannot redirect host writes outside the approved capture root.
- `skills/software-development/openspec-delivery/scripts/change-guard.mjs`:
  1. **Cleanliness gate vs. ignored dependency files (`#140`, Aikido `1151615165`):** Detect or reject gitignored executable/dependency overrides (such as stray local `node_modules` / untracked ignored files) that could bypass the cleanliness gate during shared verification.
  2. **Bounded planning inventory reads (`#143`, Aikido `1151615147`):** Enforce explicit file-count and byte-size bounds when reading contributor-controlled planning inventories in `guard-worker`.
- `.github/workflows/publish-skills.yml`:
  1. **Action SHA-pin audit (`#140`, Aikido `1151615154`):** Verify every third-party GitHub Action in `publish-skills.yml` is pinned by full 40-character commit SHA (update any mutable tag/ref and confirm `tests/ci-supply-chain.test.mjs` covers it).
- `tests/` and `openspec/specs/`: add focused regression tests for process-tree teardown, stdout/stderr buffer limits, transport symlink rejection, `change-guard.mjs` ignored-dependency + inventory bounds, and `publish-skills.yml` SHA pinning.

## Hard Invariants
- Keep `autonomous-implementation-review` and `openspec-delivery` within the 50-file package ceiling and `<= 55,000` bytes per core script.
- Preserve cross-platform (`linux`, `darwin`, `win32`) behavior and zero-finding `opengrep` status.
- Preserve fail-closed behavior whenever ownership, quiescence, buffer limits, or path boundaries cannot be verified.

## Non-Goals
- No changes to the 8 local-CLI SAST false positives (`#141`, Aikido group `61649335`), which were already ignored in Aikido and closed under operator decision `G1`.

## Done Looks Like
- All 4 open Aikido issues (`#140`, `#142`, `#143`, `#144`) are closed via the merged PR and archive closure PR with focused regression tests and zero new security findings.

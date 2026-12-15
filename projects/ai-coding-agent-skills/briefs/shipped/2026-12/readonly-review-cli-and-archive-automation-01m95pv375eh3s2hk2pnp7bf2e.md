---
title: Change Brief — Read-Only Direct-CLI Review Runner and Archive Frontmatter Automation
type: brief
project: ai-coding-agent-skills
slug: readonly-review-cli-and-archive-automation
change_id: readonly-review-cli-and-archive-automation-01m95pv375eh3s2hk2pnp7bf2e
github_issue: 264
prs: "266, 268"
lane: shipped
status: shipped
stage: merged-pending-archive
next_action: "PR #266 merged (35213d4); awaiting PR #267 merge for batched Wave 11 archive PR"
worktree_head: 35213d4af153c7d5f0f545f9ebc3a5bac7d52e2e
priority: 7
depends_on: none
scope_paths: skills/software-development/openspec-delivery/scripts/, skills/software-development/openspec-delivery/SKILL.md, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-adapters.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, tests/
scope_specs: contained-independent-review, openspec-protected-finish
updated: 2026-12-07
shipped_date: 2026-12-07
shipped_commit: 5ccbe00c0070c2bb11e234a752f5e474f3849632
receipt_sha256: none
summary: "Added multi-agent read-only worktree review CLI (claude, codex, extensible adapters, restricted sandbox probes, WSL .git support, structured receipts) and automated openspec archive closeout (PR #266 35213d4, archived in PR #268 5ccbe00, Issue #264 closed)."
---

# Change Brief: Read-Only Direct-CLI Review Runner and Archive Frontmatter Automation

## Goal

Eliminate recurring review and archive-closeout friction observed during Waves
4–5 and PR #231/#236:
1. Provide a deterministic, read-only Direct-CLI exact-candidate review helper
   that delivers zero-coverage-limitation reviews without Windows `argv`
   overflow, tool-permission rejections, or WSL worktree `.git` path errors.
2. Automate `openspec archive` closeout so newly promoted
   `openspec/specs/<capability>/spec.md` files automatically receive required
   `metadata_version: 1` / `artifact: spec` / `capability: <name>` YAML
   frontmatter and already-promoted specs automatically select `--skip-specs`.

## Scope

- Multi-agent Read-Only Direct-CLI worktree review runner built on the existing
  `review-direct-adapters.mjs` adapter table (respecting existing package file
  ceilings by integrating into existing CLI entrypoints rather than adding
  unconstrained files):
  - Supports multiple coding-agent CLIs out of the box (not Claude-only) with
    cross-platform binary resolution (`*.exe` on `win32`, native binary on
    POSIX), configurable `--client` / `--model`, cross-family pairing, and
    `stdin` / `file` prompt transport (`shell: false`) to avoid Win32 32 KB
    `CreateProcessW` limits:
    - **Claude Code (`claude`):** `--output-format json --tools Read,Glob,Grep,Bash --disallowedTools Edit,Write,NotebookEdit --permission-mode dontAsk --allowedTools Read Glob Grep "Bash(git *)" "Bash(node *)" "Bash(openspec *)" "Bash(npm run validate:openspec *)"` plus single-command prompt guidance (no `VAR=...;`, `cd ... &&`, or `&&`/`;` chains).
    - **Codex (`codex`):** non-interactive `exec --sandbox read-only --ephemeral --json --model <model> -` (with approval disabled per `review-direct-adapters.mjs`, using the OS-enforced read-only sandbox so read-only `git`/`node`/`openspec` checks run safely).
    - **Extensible adapter table (`grok`, `agy`, `opencode`, `kilo`, etc.):** Reuses and extends `review-direct-adapters.mjs` read-only tool allowlists / plan-mode settings and env isolation so every supported agent has a documented, tested worktree read-only invocation.
  - Detects WSL-registered worktree `.git` files on Windows and supplies
    normalized `--git-dir` / `--work-tree` arguments automatically.
  - Verifies clean post-review `git status --porcelain` and writes structured
    review receipts (`client`, `model`, `session_id`, `num_turns`,
    `total_cost_usd`, `is_error`, `verdict`, `findings`,
    `coverage_limitations`).
  - Documents the exact single-command multi-agent invocation in `SKILL.md` so
    any fresh AI coding agent can run cross-family read-only reviews directly
    without reinventing a scratch wrapper script.
- Archive closeout helper in `openspec-delivery`:
  - Auto-detects whether delta spec requirements are already promoted in
    `openspec/specs/<capability>/spec.md` (selecting `--skip-specs` when
    already promoted) and injects required YAML frontmatter whenever
    `openspec archive` creates a new main spec file.
- Focused unit tests covering stdin piping, WSL `.git` pointer detection,
  archive frontmatter insertion, and `--skip-specs` detection.

## Hard Invariants

- Independent review MUST remain strictly read-only (zero repo writes; fail
  closed if `git status --porcelain` changes during review).
- No relaxation of `openspec validate --all --strict` or
  `npm run validate:openspec -- --require-issue`.

## Non-Goals

- Changing review governance caps or removing cross-family review requirements.
- Modifying `.github/workflows/ci.yml`.

## Done Looks Like

- One command runs a read-only exact-candidate Direct-CLI review on Windows or
  POSIX worktrees and returns a structured receipt with zero tool-denial retries.
- Archive closeout produces a `validate:openspec`-clean promoted spec on the
  first pass without manual frontmatter patching.

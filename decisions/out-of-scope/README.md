---
title: Out of Scope — Settled Architectural "No"s
type: decision
updated: 2026-11-28
---

# Out of Scope — Settled Architectural "No"s

Ideas deliberately rejected for this control plane so Supervisors and contributors do not re-litigate them on every audit. Revisit an entry only when its **Revisit trigger** actually occurs.

| Rejected Concept | Why Rejected | Revisit Trigger |
| :--- | :--- | :--- |
| **Second task list in the wiki** (ephemeral `task_plan.md` / `findings.md`, `/to-tickets` issue graphs) | Violates OpenSpec `tasks.md` as the sole mutable product task authority and creates dual-source drift. | Never, while OpenSpec `tasks.md` governs target repos. |
| **Global mutable state files** (`STATE.md`, `SHIPPED.md`, `corrections.md`, live narrative in `hot.md`) | Causes merge conflicts across parallel worktrees and duplicates brief frontmatter (see [ADR 004](../004-dataview-directory-lanes.md)). | Only if Obsidian Dataview and `wiki.mjs view` are both retired. |
| **Background daemons, HTTP servers, or GraphRAG/AST engines** | Adds runtime operational fragility and dependencies for a small Git-tracked Markdown vault. Zero-dependency Node ESM + `git` is sufficient. | Vault exceeds thousands of active notes where linear scans exceed 2 seconds. |
| **Auto-mutating `AGENTS.md` or unpromoted runbook edits** | Lets transient single-session mistakes silently rewrite standing policy without operator review. Process lessons enter `projects/wiki/briefs/later/` (`status: observation`) first. | Never — operator promotion is a hard governance invariant. |
| **Per-tool-call hooks or unbounded auto-loops (`ralph-loop`)** | Adds latency to every tool call and risks runaway token/API spend outside governance gates. Use bounded one-shot reactive checks and optional `SessionStart` recap only. | Only if a harness provides native zero-overhead, budget-capped lifecycle hooks approved by an ADR. |
| **Third-party runtime dependencies in `scripts/`** (Bun, `ajv`, Python venvs, multi-shell triplication) | Breaks zero-install portability across Linux, WSL, and macOS. Node >= 20 built-ins cover CLI, tests, and validation. | Only if a critical capability cannot be implemented cleanly in Node ESM built-ins. |

Vault-indexing daemons, dialectic persona-inference memory (Honcho), and `auto_recall`/`auto_retain` prompt injection remain rejected. Host-local tools-only episodic MCP memory (Hindsight) is permitted for interactive pairing and Supervisor sessions with URL-enforced isolation: `/mcp/<repo-slug>/` per repo and `/mcp/` with `wiki-shared` in the wiki. Autonomous Drivers disable external memory and Independent Reviewers forbid memory plugins and mounts; see [[runbooks/adapters/README]].

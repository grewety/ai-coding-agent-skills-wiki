---
title: Change Brief — External Agent Memory — Multi-Bank Isolation, Role Gating & Adapter Rules
type: brief
project: wiki
slug: external-memory-bank-isolation-and-role-gating
change_id: external-memory-bank-isolation-and-role-gating-01m8kw39efxe0e5xyzm2qh6jkz
github_issue: null
lane: shipped
status: shipped
stage: finish-ready
scope_paths: runbooks/adapters/hermes.md, runbooks/adapters/antigravity.md, runbooks/adapters/codex.md, runbooks/adapters/README.md, runbooks/pitfalls.md, decisions/out-of-scope/README.md, concepts/release-train-framework.md
worktree_head: 0e8e9ce77b91f14f3c1dd8d996f57f8bf782da76
next_action: "Finish-ready at 0e8e9ce in /tmp/wiki-driver-memory; awaiting operator finish/ship authorization alongside Issue #114"
updated: 2026-11-30
shipped_date: 2026-11-30
shipped_commit: 0e8e9ce
receipt_sha256: none
summary: "Codified Hindsight multi-bank isolation, tools-only role gating, and adapter scoping rules"
---

# Change Brief: External Agent Memory — Multi-Bank Isolation, Role Gating & Adapter Rules

## Goal

Codify a clean, fail-closed integration pattern for sharing external episodic memory (**Hindsight** via Streamable HTTP `/mcp` and Hermes plugin) across heterogeneous coding agents (**Antigravity (`agy`)**, **Hermes**, **Claude Code**, **Codex**) so project-specific insights stay hard-isolated per repository, cross-project lessons remain accessible from the operational wiki, and neither stale conversational beliefs nor shared memory contaminate frozen OpenSpec Driver execution or sealed Direct-CLI Independent Reviews.

## Evaluation Results

1. **Provider Fit (`Hindsight` vs. `Honcho` & Structural Code Indexes):**
   - **Hindsight (`vectorize.io`):** Strong fit for explicit, entity-aware episodic recall (`retain`, `recall`, `reflect`) of debugging root causes, rejected spikes, and cross-project toolchain quirks that are too tactical for an ADR.
   - **Honcho (`honcho.dev`):** Not recommended for this control plane—dialectic user-persona inference duplicates explicit rules in [[_meta/voice]] and host-local `SOUL.md` while risking softened fail-closed Decision Card stops (the default-picking hazard guarded in [[runbooks/adapters/hermes]]).
   - **Code structure vs. episodic memory:** Target-repo symbol/call-graph queries stay on deterministic AST/graph tools (`codebase-memory-mcp`, `ripgrep`); live delivery state and behavioral contracts stay strictly Git-tracked (`briefs/now/`, `openspec/`, `<repo>/docs/`, `<repo>/adr/`).
2. **Antigravity (`agy`) Scoping Baseline:**
   - `<appDataDir>/brain/<conversation-id>/` (Artifacts, `scratch/`, `transcript.jsonl`) is **strictly single-conversation**—not loaded automatically by subsequent `agy` sessions in the same repo and invisible to other harnesses.
   - Durable `agy` customizations persist via `/learn` (with human artifact approval) into **Workspace scope** (`<repo>/AGENTS.md`, `GEMINI.md`, `.agents/{rules,skills}/`) or **Global scope** (`~/.gemini/GEMINI.md`, `~/.gemini/config/{rules,skills}/`).
   - `~/.gemini/config/mcp_config.json` is **global across all `agy` workspaces** unless scoped inside a workspace plugin (`.agents/plugins/<name>/mcp_config.json`); mounting a flat memory server globally leaks project-private context across repositories unless isolated by Hindsight Bank.
3. **Hermes Profile `bank_id` Trap:**
   - Hermes's native Hindsight plugin (`$HERMES_HOME/hindsight/config.json`) binds **one static `bank_id` per Hermes profile**, not per `--in "$TARGET_DIR"` working directory. Leaving `auto_retain: true` enabled on a shared `hermes-dev` profile mixes multiple repositories into a single bank.
4. **3-Bucket Knowledge Routing:**
   - **Bucket 1 — Commit-coupled repo contracts, architecture, & test invariants:** Git-tracked `<repo>/AGENTS.md`, `<repo>/docs/`, `<repo>/adr/`, and `openspec/` ([[concepts/release-train-framework]]).
   - **Bucket 2 — Project-only episodic memory** (debugging war stories, local fixture quirks, rejected spikes): Hindsight **Single-Bank URL** (`/mcp/<repo-slug>/`) in `tools`-only mode—shared across agents on `<repo-slug>`, invisible to other repos.
   - **Bucket 3 — Cross-project / toolchain insights** (OS/runner quirks, provider behavior, harness gotchas): Hindsight **`wiki-shared` bank** during discovery, promoted into [[runbooks/pitfalls]] or [[decisions/README]] once settled.

## Scope (Implementation Plan)

1. **Multi-Bank Routing & Role-Gating Rules Across Adapter Sheets (`runbooks/adapters/{hermes,antigravity,codex,README}.md`):**
   - **Product Repositories → Single-Bank URL Lock (`/mcp/<repo-slug>/`):** Configure repo-local MCP clients (Claude Code `.mcp.json`, Codex project config, and gitignored `.agents/plugins/local-memory/mcp_config.json` in `agy`) against `http://localhost:8888/mcp/<repo-slug>/` (or hosted `/mcp/<repo-slug>/`). URL-path bank binding has highest precedence in Hindsight, making cross-project leakage impossible without relying on fragile LLM `recall_tags` discipline.
   - **Operational Wiki → Multi-Bank Root URL (`/mcp/`):** Configure interactive Supervisor / cross-project shaping sessions inside the wiki against the root Multi-Bank endpoint (`/mcp/` with default `X-Bank-Id: wiki-shared`), enabling `wiki-shared` writes plus explicit `bank_id: "<repo-slug>"` recall across projects listed in [[hot]].
   - **Tools-Only Mode Everywhere (`memory_mode: "tools"`):** Set `auto_recall: false` and `auto_retain: false` (and omit per-turn auto-capture hooks in Codex/Claude/`agy`) so agents invoke `retain`, `recall`, and `reflect` explicitly without silent system-prompt pollution or per-turn reranker latency.
   - **Hermes Profile Isolation (`runbooks/adapters/hermes.md`):** Document either keeping `hermes-dev`'s native plugin strictly `tools`-only on `bank_id: "wiki-shared"` or disabling `hermes memory off` in favor of explicit `/mcp` bank routing.
   - **Strict Role Gating:**
     - *Interactive Pairing & Supervisor Diagnostic Triage (`hermes-dev`, interactive CLI/IDE):* Explicit `tools`-only Hindsight access enabled.
     - *Autonomous Worktree Drivers (`hermes-dev-exec`, headless Codex Drivers under frozen OpenSpec plans):* Disabled so execution relies strictly on frozen `openspec/` + repo docs and avoids flooding banks with noisy test-loop output.
     - *Independent Reviewers (`hermes-dev-review`, isolated Direct-CLI worker homes):* Strictly forbidden (zero memory plugins, zero `/mcp` memory mounts) to preserve sealed-packet independence under [[decisions/001-direct-cli-reviewer-simplification]].
2. **Control-Plane Policy Alignment ([[decisions/out-of-scope/README]] & [[concepts/release-train-framework]]):**
   - Clarify in `decisions/out-of-scope/README.md` that vault-indexing daemons and `auto_recall`/`auto_retain` prompt injection remain rejected, while host-local `tools`-only episodic MCP memory with URL-enforced bank isolation is permitted for interactive pairing and Supervisor sessions.
   - Add a concise pointer in `concepts/release-train-framework.md` reinforcing that external agent memory never substitutes for commit-coupled `<product-repo>/docs/` or `openspec/specs/`.
3. **Downstream Starter-Vault Alignment:**
   - Carry the adapter memory-isolation rules forward into [[delivery-ops-dataview-and-handover-templates-01m8hyfrzda2za2xyegrezsfb3]] (or a follow-up `ai-coding-agent-skills` brief if already in flight) so packaged `wiki-delivery-sync` templates stay aligned.

## Hard Invariants

- Never enable `auto_recall: true` or `auto_retain: true` (`hybrid` / `context` modes) on Supervisor or Driver sessions; Git, `briefs/now/`, and target-repo `openspec/` remain the sole authoritative state.
- Never rely on optional LLM tag filters (`recall_tags`) inside a single shared bank to protect project-private insights; enforce URL-path Single-Bank isolation (`/mcp/<repo-slug>/`) for per-repository sessions.
- Never mount external memory plugins or `/mcp` memory servers inside Direct-CLI or `hermes-dev-review` Independent Reviewer homes.
- Never commit Hindsight URLs, `HINDSIGHT_API_KEY`, auth headers, or host-local `.agents/plugins/local-memory/` configs to tracked public files, and never ingest gitignored `_meta/local.md` into any memory bank.

## Non-Goals

- Adding Hindsight server/container lifecycle commands or third-party SDK dependencies to `scripts/wiki.mjs`.
- Replacing structural AST/call-graph code indexing (`codebase-memory-mcp`) or Git-tracked ADRs/specs with vector search.

## Done Looks Like

- `runbooks/adapters/{hermes,antigravity,codex,README}.md`, `decisions/out-of-scope/README.md`, and `concepts/release-train-framework.md` document the `/mcp/<repo-slug>/` vs. `/mcp/` (`wiki-shared`) architecture, `agy` `brain/` vs. `/learn` vs. workspace plugin MCP scoping, Hermes static-`bank_id` isolation, and Driver/Reviewer exclusions.
- `node scripts/wiki-check.mjs --strict`, `node scripts/wiki.mjs doctor`, and `node scripts/wiki.mjs view --project wiki` pass with zero errors or hygiene warnings.

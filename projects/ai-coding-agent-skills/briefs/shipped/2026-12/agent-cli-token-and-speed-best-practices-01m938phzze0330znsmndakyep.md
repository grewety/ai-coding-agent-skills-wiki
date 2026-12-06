---
title: Change Brief — Agent-Specific Token Efficiency and Execution Speed Best Practices
type: brief
project: ai-coding-agent-skills
slug: agent-cli-token-and-speed-best-practices
change_id: agent-cli-token-and-speed-best-practices-01m938phzze0330znsmndakyep
github_issue: 230
prs: none
lane: shipped
status: shipped
stage: proposing
worktree_head: e3fbe52
next_action: Wave 5B dispatched in parallel with Wave 5A (#229) on Orca; Phase 1 proposal, frozen plan, and claude-opus-5-5 charter review in flight
priority: 8
depends_on: pitfall-elimination-driver-adapters-and-worktree-hygiene-01m939ny8sb8zvnd4twt1a8fbw
scope_paths: skills/delivery-operations/release-train-supervisor, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, docs/openspec-operator-runbook.md, docs/claude-reviewer.md, AGENTS.md, README.md, .claude-plugin/marketplace.json, tests/delivery-operations.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: release-train-supervision
updated: 2026-12-06
shipped_date: 2026-12-06
shipped_commit: 2f9de3b
receipt_sha256: none
summary: "Shipped Agent-Specific Token Efficiency and Execution Speed Best Practices (#230) via PR #232 (2d9a455) and Archive PR #233 (2f9de3b); passed full 3-OS CI + Aikido."
---

# Change Brief: Agent-Specific Token Efficiency and Execution Speed Best Practices

## Goal

Codify agent-specific token-efficiency and execution-speed best practices for the coding CLIs used across this repository (**Antigravity CLI `agy`**, **OpenAI Codex CLI `codex`**, **Claude Code CLI `claude`**, and **Grok CLI `grok`**) into the packaged Supervisor, Delivery, and Review skills and repository guidance—grounded in official vendor guidance (`antigravity.google/docs/cli/best-practices/`, `learn.chatgpt.com/guides/best-practices`, `code.claude.com/docs/en/best-practices`) and empirical Release-Train Wave 1–2 measurements (see [[references/agent-cli-token-and-speed-best-practices]]).

## Scope

1. **Packaged Supervisor Dispatch & Agent-Specific Token/Speed Playbooks (`release-train-supervisor` & operator docs):**
   - *(Note: `openspec-delivery` / `autonomous-implementation-review` targeted-first TDD & output-bounding defaults are delivered in Wave 4 via [[pitfall-elimination-delivery-and-review-automation-01m939ny6qrntb2x6x4sq781nj]], keeping this brief 100% file-disjoint from [[windows-herdr-implementer-runtime-multiplexing-01m939hvt215m4r9vv7nvxkceq]] for parallel Wave 5 execution.)*
   - Standardize compact disk-backed phase instructions (`phase1-instructions.md` / `phase2-instructions.md`) with 4-block structure (Goal, Exact `scope_paths` + `parallel_companions`, Constraints + integrated token-mode caps, Exact Verification Commands) and short `<= 300–500`-char TUI triggers.
   - Codify **targeted-first, full-suite-once** TDD verification (run affected `node --test tests/<file>.test.mjs` during iterations; run full `npm test` + `npm run build` + `openspec validate --all --strict` once before candidate freeze) and output bounding so multi-thousand-line logs do not bloat context.
   - Document per-agent token/speed levers cleanly:
     - **`agy`:** `@` file/directory targeting, Explore → Plan → Execute, `/compact` at 60–70%, `/btw` side queries, `/effort` right-sizing, static `--settings` tool-denied `--print=` cross-family audits.
     - **`codex`:** 4-block issue-style prompts, `apply_patch` micro-diffs (no full-file rewrites or heredocs), `medium` effort default + selective `/fast`, `-c check_for_update_on_startup=false`, zero external memory MCPs on autonomous worktree Drivers.
     - **`claude`:** One task / one session (`/clear`) + structured handoff notes before clear, proactive `/compact <focus>`, lean hierarchical `CLAUDE.md` (`< 200` lines / subtree scoping) for prompt caching, bounded-return subagents as a context firewall for noisy discovery, zero-token deterministic `PostToolUse`/`Stop` hooks (exit code `2` on failure) over prompt prose, pruned MCP tool schemas (`0` MCPs for isolated reviewers), `claude -p --output-format json --allowedTools` / native worktrees, and single-turn `claude-opus-5-5` `receipt-only` primary reviews.
     - **`grok`:** Stay under 200K soft context threshold, `prompt_cache_key`, bounded packet sizes for `medium`/`high` reasoning.
2. **Skill & Spec Byte/File-Count Hygiene:**
   - Keep `release-train-supervisor` within Hermes packaging limits (`<= 50` files, `verdict: safe` / `addedFindings: 0`) and keep `skills/software-development/**` and `skills/autonomous-ai-agents/**` untouched so Wave 5 runs in parallel with [[windows-herdr-implementer-runtime-multiplexing-01m939hvt215m4r9vv7nvxkceq]].
3. **Documentation & Packaging Companion Sync:**
   - Update affected `docs/`, `AGENTS.md`, `README.md`, `.claude-plugin/marketplace.json`, and packaging/documentation tests in the same change.

## Hard Invariants

- **Zero weakening of governance or fail-closed verification:** Token-saving and speed optimizations must never skip `openspec validate --all --strict`, frozen-plan contracts, independent review receipts, shift-left security scans, or separate `finish` publication authority.
- **Byte & file ceilings preserved:** Maintain exact `autonomous-implementation-review` `50`-file cap, `openspec-delivery <= 50`-file cap, and `openspec/specs/openspec-integration/spec.md <= 45,000` bytes.
- **Public-repo hygiene:** Keep all skill files, docs, and tests free of machine-local paths, usernames, and private host configs.

## Non-Goals

- Bypassing vendor ToS, disabling sandboxes, or weakening independent reviewer isolation to save tokens.
- Hardcoding specific ephemeral model names where runtime configuration (`host.json` / local config) owns model pinning.

## Done Looks Like

- Packaged skills (`release-train-supervisor`, `openspec-delivery`, `autonomous-implementation-review`) and docs encode concrete, agent-specific token-efficiency and speed practices for `agy`, `codex`, `claude`, and `grok` without breaching any file/byte ceiling.
- `npm test`, `npm run build`, `openspec validate --all --strict`, and `npm run validate:openspec -- --require-issue` pass across Linux, macOS, and Windows.

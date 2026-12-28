---
title: AI Coding Agent CLI Best Practices — Token Efficiency & Execution Speed
type: reference
tags: [architecture, best-practices, tokens, performance, antigravity, codex, claude-code, grok, release-train]
date: 2026-12-05
updated: 2026-12-28
---

# AI Coding Agent CLI Best Practices — Token Efficiency & Execution Speed

> **Purpose:** Actionable, agent-specific practices for minimizing token consumption, preventing context drift, and speeding up autonomous and interactive execution across the coding agents used in our Release-Train stack (**Antigravity CLI `agy`**, **OpenAI Codex CLI `codex`**, **Claude Code CLI `claude`**, **Grok CLI `grok`**, and operator-requested **MiniMax Code `mcode`**). Synthesizes official guidance ([Antigravity CLI Best Practices](https://antigravity.google/docs/cli/best-practices/), [ChatGPT / OpenAI Codex Best Practices](https://learn.chatgpt.com/guides/best-practices), and [Claude Code Best Practices](https://code.claude.com/docs/en/best-practices)) with empirical Wave 1–2 Release-Train telemetry. Machine-specific model pins and local paths stay in gitignored `_meta/local.md`.

## 1. Cross-Agent Principles (High-Leverage Multipliers)

1. **Cost and latency scale with agent reading/processing work, not prompt count:** Every extra file read, sprawling directory search, verbose terminal log, or accumulated turn re-processes context on every subsequent turn.
2. **Name exact targets up front:** Pass exact file paths, line ranges, `scope_paths`, `parallel_companions`, and exact test/build commands in the opening prompt or instruction file (`phase1-instructions.md`). Eliminating blind `grep`/`glob` discovery is the single largest token win on fresh sessions.
3. **Explore → Plan → Execute (separate read-only from writes):** Never let an agent burn tokens on trial-and-error edits before mapping interfaces and confirming a tight plan (`openspec-propose` / Plan Mode / `charter-v1`).
4. **Targeted-first, full-suite-once verification:** Run focused tests (`node --test tests/<affected>.test.mjs`) during red-green-refactor iterations; run the full test/build/validation suite once at candidate freeze and gate capture. Pipe or bound noisy terminal logs rather than dumping thousands of lines into context.
5. **One task, one clean session:** Rotate Drivers at phase boundaries (`Phase 1` → `Phase 2` → `PR-fix`) and compact proactively at `60–70%` context utilization before reasoning quality degrades past `80%`.
6. **Prune per-turn static overhead:** Keep root `AGENTS.md`, `CLAUDE.md`, and `GEMINI.md` terse and directive (exact commands + hard invariants, zero conversational fluff) and disable unused MCP servers—every mounted MCP adds thousands of tool-schema tokens to every single turn.
7. **Right-size model & reasoning effort per phase:** Use `low` for mechanical/docs/archive closure, `medium` for default planning/coding/review, and `high` for security, concurrency, hard debugging, or an explicit tag. Start on a capable model; increase effort for verified depth misses, and increase model tier or switch families for contract/specification/architecture misunderstandings. Automatic retries stop at `high`; `xhigh`/`max` require explicit operator approval (see [[references/agent-model-routing]] and [[bounded-triage-recovery-and-between-wave-update-01maw39n21q3j2zaxmnsf68tbr]]).

## 2. Google Antigravity CLI (`agy`)

Grounded in [Antigravity CLI Best Practices](https://antigravity.google/docs/cli/best-practices/) and [[runbooks/adapters/antigravity]]:

- **Attach exact context with `@` autocompletion:** Explicitly reference target files/directories instead of asking `agy` to scan the workspace.
- **Control context & quota actively:**
  - Start fresh sessions for distinct tasks; use `/compact` with a focus cue before switching sub-tasks, `/btw [question]` for isolated side queries that must not pollute main context, and `/usage` + `/context` to watch headroom.
  - Keep `GEMINI.md` / workspace rules concise (loaded every turn).
- **Tune `/effort` and model family:** Use `medium` effort for routine implementation and orchestration (except the permanent wiki Supervisor, pinned to `gemini-4-hydrogen-high --effort high`, and pinned `gemini-4-neon-high --effort high` coding/review routes), `low` / `gemini-4-hydrogen` for trivial edits, and `high` for security, concurrency, hard debugging, or an explicit tag. Automatic escalation is capped at `high`; `xhigh`/`max` require explicit operator approval. A missed check calls for more effort on the same capable model; a misunderstood contract or repeated family blind spot calls for a model-tier increase or family switch.
- **Tie execution to a local verification loop:** Always specify the exact test command (`npm test`, `node --test ...`, `node scripts/wiki-check.mjs --strict`) so `agy` iterates locally without manual back-and-forth.
- **Static read-only headless audits:** For cross-family second-opinion reviews, invoke `agy --model claude-opus-5-5-medium --mode plan --disable-slash-commands --settings <deny-command.json> "--print=<prompt>"` so zero shell commands or redundant 5-minute test runs fire inside the print timeout (Pitfalls `#43`, `#48`).

## 3. OpenAI Codex CLI (`codex`)

Grounded in [ChatGPT / Codex Best Practices](https://learn.chatgpt.com/guides/best-practices), `developers.openai.com/codex`, and [[runbooks/adapters/codex]]:

- **Structure opening prompts like a crisp GitHub Issue (4 blocks):**
  1. **Goal** (exact outcome, not vague exploration)
  2. **Context** (exact file paths, relevant symbols/errors, `scope_paths`)
  3. **Constraints** (hard invariants, byte/file ceilings, exact integrated token-mode caps `1M`/`10M`/`20M`)
  4. **Acceptance Test** (exact commands that prove done)
- **Progressive disclosure via disk-backed state:** Keep long instructions in `$RECORDS_ROOT/changes/<change_id>/phase1-instructions.md` and progress in `tasks.md` / `driver-handover.json`; pass only a `<= 300–500`-char 1-line trigger into Orca/Herdr so TUI bracketed paste never stalls (Pitfall `#44`).
- **Micro-diffs & prefix-safe tooling:** Prefer `apply_patch` over full-file rewrites; never emit shell heredocs (`<<EOF`) or compound `set -e` wrappers that defeat `--approve-for-me` Auto-review prefix allow-rules and burn approval roundtrips.
- **Balance reasoning effort & speed modes:** Default to `medium` (`gpt-6.2-sol`) for Phase 2 coding; use `gpt-6.3-astra` at `medium` by default and `high` for targeted complex debugging or reviews. Automatic escalation is capped at `high`; `xhigh`/`max` need explicit operator approval. Use `/fast` (`service_tier = "fast"`) selectively when wall-clock speed matters more than rolling-window burn.
- **Pre-bundle every phase grant & cap up front:** Include exact integrated token-mode budgets, `maxRounds`, `maxPackets`, and `host.json` `tokenQualification` metadata in turn 1 so Drivers never pause to ask clarifying questions.
- **Disable startup modals & memory mounts on autonomous Drivers:** Launch with `-c check_for_update_on_startup=false` (Pitfall `#40`) and zero external memory MCPs.

## 4. Anthropic Claude Code CLI (`claude`)

Grounded in [Claude Code Best Practices](https://code.claude.com/docs/en/best-practices) and our Direct-CLI reviewer configuration:

- **One task, one session (`/clear`), structured handoffs, & proactive `/compact`:** Clear between unrelated tasks; before clearing an unfinished thread, write a concise handoff note (`NOTES.md` / `driver-handover.json`: goal, touched files, next step) so the next session starts clean. Run `/compact <focus>` around `60–70%` context capacity (compaction is lossy, so encode compaction-preservation rules—file paths, failing tests, key decisions—directly in `CLAUDE.md`).
- **Keep `CLAUDE.md` lean (`< 200` lines / `< 500` tokens) & hierarchical for prompt caching:** Only put facts Claude cannot deduce from the repo (exact build/test/lint commands, non-default conventions, forbidden paths). Push subtree-specific rules into `<repo>/subdir/CLAUDE.md` so they load dynamically only when working in that subtree, keeping the static root prefix small and cache-friendly.
- **Offload noisy discovery to bounded Subagents (context firewall):** Delegate wide `grep`/`glob`/log investigations to isolated subagents scoped to a single question with an explicit compact return shape (`file:line` list or table) so raw search noise never bloats the main conversation.
- **Zero-token deterministic Hooks over prompt reminders:** Enforce non-negotiable mechanical rules (formatting, fast lint/typecheck, forbidden-path blocks) via `PostToolUse` / `Stop` hooks and explicit deny rules instead of conversational prose—hooks cost `0` model tokens (return exit code `2` on failure so Claude acts immediately rather than treating exit code `1` as a soft notice).
- **Prune MCP servers & bound command output:** Name exact target files/line ranges up front, run targeted tests first, truncate noisy logs (`head`/`tail`), enable only project-relevant MCPs in interactive sessions, and mount `0` MCP servers on isolated Direct-CLI reviews and autonomous worktree Drivers.
- **Headless CLI (`claude -p`), native worktrees, & Writer/Reviewer pairing:** Use `claude -p --output-format json --allowedTools ...` for unattended scripts/reviews, isolate parallel tasks via worktrees (`claude --worktree` + `.worktreeinclude` for untracked local files; practical human-review cap of 3–4 parallel worktrees), and use single-turn `claude-opus-5-6` (`reasoningEffort: "medium"`, `receipt-only`, `65 KB` packet cap) as primary independent reviewer (with `agy` `claude-opus-5-5-medium` → `gemini-4-carbon-medium` as cross-family fallback).
- **Direct CLI host OAuth on Windows:** Omit `"authentication"` in `host.json` for `claude` so `openspec-delivery` uses host OAuth (`USERPROFILE`) cleanly without tripping `privatePath()` on `C:\Users\<user>`.

## 5. xAI Grok CLI (`grok`)

Grounded in [[runbooks/adapters/grok]] and [[references/agent-model-routing]]:

- **Respect the 200K soft context threshold:** Although Grok supports 500K context, keep prompts and packets well below 200K for responsive latency and clean prompt caching (`prompt_cache_key`).
- **Bound reasoning vs. packet size:** Avoid large inline review packets at `medium`/`high` reasoning (timeout risk) and avoid `low` on strict structured receipts (truncation risk); prefer `receipt-only` + smaller packet caps when opted in.
- **Monitor via handover + timeout floor:** Skip `herdr agent wait` when `grok` runs detached background tasks; rely on `driver-handover.json` and the Supervisor timeout floor.

## 6. MiniMax Code CLI (`mcode`, Operator-Requested Reviews)

Grounded in [[runbooks/adapters/mcode]] and [[references/agent-model-routing]]:

- **Prefer `--mode lightweight --no-ptc` for inline diff/packet reviews:** Strips all tools (`0` tool-schema overhead and zero MCP leakage) and pairs cleanly with `--output-format json --output-schema <file>` (`native_strict` on `minimax/MiniMax-M4`).
- **Isolate `--mode standard` with a dedicated `--profile`:** `--config` alone does not disable the default profile's `mcp.json`, and redirecting `HOME`/`MINIMAX_DATA_DIR` breaks Token Plan OAuth. Use a dedicated `--profile` with empty `mcp.json` and `agents.default.tools: [read, grep, glob]`.
- **Avoid `--permission off` and `mcode.ps1` stdin pipes:** `--permission off` disables permission checks (`bypassPermissions`); use `--permission smart`. On Windows, pass `--input -` via `mcode.cmd` or `node.exe cli.js` so stdin receives EOF cleanly.

## 7. Release-Train Wave Execution Checklist (Applied Wave 3+)

Apply these concrete rules on every wave dispatch to cut token burn and wall-clock time without weakening any governance invariant:

| Lever | Concrete Rule | Savings |
| :--- | :--- | :--- |
| **Turn-1 Prompt Completeness** | Put exact `scope_paths`, `parallel_companions`, exact verification commands, integrated token-mode caps (`1M`/`10M`/`20M`), and live `host.json` `sha256`/qualification into `phase1-instructions.md` | Eliminates discovery loops & clarification pauses |
| **Compact TUI Triggers** | Keep Orca `--spec` / Herdr triggers `<= 300–500` chars pointing at files on disk | Eliminates bracketed-paste stalls & startup retries |
| **Targeted-First TDD** | Instruct Drivers to iterate on `node --test tests/<affected>.test.mjs`, running full `npm test` + `npm run build` once before candidate freeze | Cuts per-iteration runtime & log tokens by 5–10× |
| **Skip Unneeded V8 Parity** | Omit serial baseline-vs-candidate V8 coverage parity unless refactoring test suites (Pitfall `#17`) | Saves ~20+ min per change |
| **Primary Opus 5.6 Reviewer** | Use `claude-opus-5-6` (`medium`, `receipt-only`) primary + `agy` (`claude-opus-5-5-medium`) fallback for Direct-CLI reviews | Cuts 4-round review thrash down to 1–2 rounds |
| **Shift-Left Local SAST** | Run local `opengrep-cli` / `skills-guard` in `< 2s` before PR creation | Eliminates 3-OS CI & Aikido rework roundtrips |
| **Zero-Noise Reviewer & Driver MCPs** | Mount `0` external memory or unused MCP servers on worktree Drivers and isolated reviewers | Saves thousands of schema tokens per turn |
| **Fresh-Session Phase Rotation** | Rotate Drivers at phase boundaries (`Phase 1` → `Phase 2` → `PR-fix`) and Supervisors between waves (`0%` context) | Prevents quadratic token growth & late-context drift |

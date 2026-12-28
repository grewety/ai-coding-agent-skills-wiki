---
title: Role-Based Agent & Model Routing Reference
type: reference
tags: [architecture, routing, agents, models, release-train, subscriptions]
date: 2026-12-01
updated: 2026-12-28
---

# Role-Based Agent & Model Routing Reference

> **Purpose:** Cross-project guide for selecting agent + model combinations by task type (orchestration, coding, independent review, and special/overflow tasks) across subscription-backed CLIs and token-priced gateways. Machine-specific model pins, host configs, and credential locations stay in gitignored `_meta/local.md`. For per-agent token-efficiency and execution-speed practices (`agy`, `codex`, `claude`, `grok`, `mcode`), see [[references/agent-cli-token-and-speed-best-practices]].

## 1. Billing Tier Separation

Separate routine subscription-backed workloads from token-priced gateways:

- **Flat-rate subscriptions (default for routine work):**
  - **OpenAI Codex CLI (`codex`)** — ChatGPT Plus/Pro/Business/Enterprise rolling 5-hour / weekly windows.
  - **Google Antigravity CLI (`agy`)** — Google AI Pro / Ultra rolling 5-hour / weekly windows + AI credit pool.
  - **xAI Grok CLI (`grok`)** — SuperGrok / X OAuth pool (fallback for long-context exploration or small-packet tasks).
  - **MiniMax Code (`mcode`)** — MiniMax Token Plan OAuth (operator-requested cross-family read-only / second-opinion reviews with `minimax/MiniMax-M4`).
- **Token-priced gateways (reserved for special, burst, or overflow tasks):**
  - **Pi Coding Agent (`pi`) + Kilo Gateway (`kilo-pi-provider`)** — pay-as-you-go Kilo Credits / coding-plan pool.
  - **Hermes Agent (`hermes`) + Nous Portal (`portal.nousresearch.com`)** — token-priced multi-model + tool-gateway usage.

## 2. Stack Capabilities & Constraints

| Stack | Pricing Model | Strengths & Routing Features | Best Role | Key Constraints / Gotchas |
| :--- | :--- | :--- | :--- | :--- |
| **Codex CLI (`codex`)** | Flat-rate subscription (or API key) | Rust-native, kernel sandbox, explicit `-m <model>` + `model_reasoning_effort` + `/fast` (`service_tier = "fast"`). Distinct model families: `luna` (superfast mechanical/simple tasks), `terra` (efficient orchestration & visual/computer-use), `sol` (go-to coding), `astra` (deep review & complex architecture), plus `Codex-Spark` (Cerebras >1,000 tok/s preview where provisioned). | Mechanical/closure (`luna`), orchestration/GUI (`terra`), coding Drivers (`sol`), independent reviews (`astra`) | No native auto-routing; rolling windows drain faster with `astra` or `/fast` mode; CLI omits USD cost telemetry. |
| **Antigravity (`agy`)** | Flat-rate subscription + AI credit pool | Single Google OAuth login serving **two model families** with explicit `--model` + `--effort`: **Claude 5.5** (`claude-opus-5-5-{low,medium,high}`, `claude-sonnet-5-5-{low,medium,high}`) and **Gemini 4** (`gemini-4-neon-{low..xhigh}` deep reasoning, `gemini-4-carbon-{low..high}` balanced coding/review, `gemini-4-hydrogen-{low..xhigh}` fast/lightweight), plus native **Orchestrators** (`gemini-pro-orchestrator-{neon,argon}`, `gemini-pro-orchestrator`). | Supervisor, coding Drivers (`claude-opus-5-5-medium` / `claude-sonnet-5-5-medium`), independent & second-opinion reviews (`claude-opus-5-5-medium` → `gemini-4-carbon-medium` / `gemini-4-neon-high`) | Never proxy official `agy` OAuth tokens through unauthorized third-party harnesses (ToS risk); use native `agy` CLI (`native-home`). |
| **Grok Build (`grok`)** | Flat-rate subscription pool (or `XAI_API_KEY`) | Large **500K** native context window (soft threshold above 200K), strong prompt caching (`prompt_cache_key`). | Long-context exploration / fallback coding; small-packet reviews only | Heavy internal reasoning tokens at `medium`/`high` can time out on large inline review packets, while `low` can truncate; OAuth spending blocks return HTTP `403` (`personal-team-blocked:spending-limit`) rather than `429`. |
| **MiniMax Code (`mcode`)** | Token Plan OAuth (or `MINIMAX_API_KEY`) | Independent `minimax/MiniMax-M4` model family (`400k`/`1000k` context), `native_strict` `--output-schema`, zero-tool `--mode lightweight`, structured `ExecResult` JSON & token telemetry. | **Operator-requested** cross-family read-only / second-opinion review (`mcode exec`) | Not wired into `review-candidate.mjs` / `run-readonly-review.mjs`; `--permission off` disables all permission checks; `--mode standard` requires an isolated `--profile` with empty `mcp.json`; Windows `--input -` must use `mcode.cmd` or `node cli.js` (not `mcode.ps1`). See [[runbooks/adapters/mcode]]. |
| **Pi + Kilo Gateway (`pi`)** | **Token-priced** (Kilo Credits / pooled plans) | Unified OpenAI-compatible gateway across hundreds of frontier & open-weight models; virtual routing groups (`router/coding-high`, `router/coding-low`) with automatic failover & circuit breakers; Code Mode (low-token MCP); live `/kilo-usage` token/cache/cost tracking. | **Special tasks:** cross-vendor independent review with exact token telemetry, multi-provider failover coding when subscriptions throttle | Token-priced — reserve for special tasks or overflow rather than routine loops. Requires `pi install git:github.com/Kilo-Org/kilo-pi-provider`. |
| **Hermes + Nous Portal (`hermes`)** | **Token-priced** (Nous Portal usage) | Single OAuth login (`hermes setup --portal`) covering hundreds of models + bundled **Tool Gateway** (cloud browser, web search, image gen) with dynamic backend routing and `/model` switching. | **Special tasks:** research/web-heavy autonomous runs, specialized multi-profile overflow when OpenAI/Google windows throttle | Token-priced — reserve for special tasks. Keep external memory disabled on autonomous execution Drivers and isolated reviewers per [[runbooks/adapters/README]]. |

## 3. Recommended Role-Based Routing Matrix

### Best-Fit Task & Effort Guide

Use the model that can handle the task at its baseline effort. Effort adds depth within a model; it does not replace a more capable model when the task is misunderstood.

| Agent / model | Best-fit work | Sweet-spot effort | Known cliff / routing note |
| :--- | :--- | :--- | :--- |
| `codex` — `gpt-6-luna` / `Codex-Spark` | Mechanical edits, docs, archive closure | `low` | Move to a stronger model for reasoning-heavy changes. Spark is a speed-focused preview where provisioned. |
| `codex` — `gpt-6.1-terra` | Planning, orchestration, visual/computer-use work | `medium` | Prefer `gpt-6.2-sol` for balanced implementation. |
| `codex` — `gpt-6.2-sol` | Balanced coding and routine debugging | `medium` | Raise effort for a verified missed check; change tier for a misunderstood contract. |
| `codex` — `gpt-6.3-astra` | Complex implementation, deep review, architecture | `medium` default; `high` targeted | Reserve `high` for a specific depth gap; `xhigh`/`max` require explicit operator approval. |
| `claude` — `claude-haiku-5-5` | Fast lightweight classification and mechanical checks | `low` | Escalate model for nuanced analysis or complex implementation. |
| `claude` — `claude-sonnet-5-6` | Balanced coding and analysis | `medium` | Escalate to Opus or another family for architectural ambiguity. |
| `claude` — `claude-opus-5-6` | Primary independent review and high-stakes architecture | `medium` default; `high` targeted | Direct-CLI host OAuth review is `receipt-only`; keep host pins in `_meta/local.md`. |
| `agy` — `gemini-4-hydrogen` | Lightweight edits; permanent wiki Supervisor default | Supervisor `gemini-4-hydrogen-high` at `high`; lightweight edits `low`/`medium` | Keep Supervisor pin at `gemini-4-hydrogen-high --effort high`; use stronger tier for complex reasoning. |
| `agy` — `gemini-4-carbon` | Balanced coding and review | `medium`; `high` targeted | Use Neon for deep reasoning or repeated family blind spots. |
| `agy` — `gemini-4-neon` | Deep reasoning, complex coding, and independent / post-R1 second-opinion review | `high` pinned exception (`gemini-4-neon-high --effort high`) for coding/review/post-R1; `medium` for lighter bounded tasks | Expensive in latency/context; keep pinned `high` for complex coding/review and use `gemini-4-carbon` (`medium`) for routine work. |
| `agy` — `claude-sonnet-5-5` / `claude-opus-5-5` | Cross-family fallback coding or review | `medium` | Use as a family switch when Gemini misses a contract or repeats a blind spot. |
| `agy` — `gemini-pro-orchestrator-*` | Orchestration fallback | Provider default / `medium` where supported | Orchestration focused; route implementation to a coding model. |
| `grok` | 500K-context exploration and fallback | `medium` for bounded tasks | Keep active prompts below the 200K soft threshold. Large inline review packets can time out at `medium`/`high`, truncate JSON at `low`, and spending limits can return HTTP `403`. |
| `mcode` — `minimax/MiniMax-M4` | Operator-requested cross-family read-only review | `medium` | Use `--mode lightweight --no-ptc`, generous `--max-tokens` headroom for interleaved `<think>` and final JSON; never use `--permission off` or `mcode.ps1` stdin pipes. |

### Baseline & Retry Escalation

- **Three-tier baseline:** `low` for mechanical/docs/archive closure; `medium` for default planning, coding, and review; `high` for security, concurrency, hard debugging, explicit tags, or explicitly pinned high-effort defaults (the permanent wiki Supervisor `gemini-4-hydrogen-high --effort high` and `gemini-4-neon-high --effort high` coding/review/post-R1 routes).
- **Capable-model-first:** Start on a model capable of the task, usually at `medium`. For a verified depth miss (a missed file, test, or edge-case check), increase effort on that same model: `low` → `medium` → `high`.
- **Choose the right escalation axis:** For a contract, specification, or architectural misunderstanding—or a repeated model-family blind spot—step up the model tier or switch families. Do not retry the same misunderstanding at higher effort alone.
- **Automatic ceiling:** Auto-escalation stops at `high`. `xhigh` and `max` are reserved strictly for explicit operator approval.

This policy is aligned with [[bounded-triage-recovery-and-between-wave-update-01maw39n21q3j2zaxmnsf68tbr]].

### Phase-Based Routing Matrix

Because the Supervisor rotates Drivers into fresh tabs at clean phase boundaries (`Phase 1` → `Phase 2` → `PR-fix` / `Review`), select the agent + model per phase:

| Phase / Task | Primary (Subscription) | Secondary / Fallback (Subscription) | Special / Overflow (Token-Priced) |
| :--- | :--- | :--- | :--- |
| **Supervision, Phase 1 Planning & Visual/Computer-Use** | `agy` (`gemini-4-hydrogen-high`, `--effort high` — permanent Supervisor default for this delivery wiki) or `codex -m gpt-6.1-terra` | `agy` (`gemini-pro-orchestrator-neon` / `gemini-4-carbon-medium` / `claude-sonnet-5-5-medium`) | `hermes` (Nous Portal) for web/research-heavy shaping |
| **Fast Mechanical, Docs & Archive Closure Tasks** | `codex -m gpt-6-luna -c model_reasoning_effort=low` (or `Codex-Spark` where provisioned) | `agy` (`gemini-4-hydrogen-low` / `gemini-4-hydrogen-medium`) | `pi` + Kilo Gateway (`router/coding-low`) |
| **Phase 2 Coding / Implementation / PR-Fix** | `codex -m gpt-6.3-astra` **or** `agy` (`gemini-4-neon-high`, `--effort high` — primary alternative to `codex` / `astra`) | `agy` (`claude-opus-5-5-medium` / `claude-sonnet-5-5-medium` / `gemini-4-carbon-high`) or `grok` (long-context exploration) | `pi` + Kilo Gateway (`router/coding-high` circuit-breaker failover) |
| **Independent Code & Plan Reviews** | `claude` (`claude-opus-5-6`, medium) **or** `codex -m gpt-6.3-astra` / `agy` (`gemini-4-neon-high`, `--effort high` — alternative to `codex` / `astra`) | `agy` (`claude-opus-5-5-medium` / `gemini-4-carbon-high`), or operator-requested `mcode` (`minimax/MiniMax-M4`, read-only `exec`) — cross-family switch across OpenAI, Anthropic, Google, and MiniMax | `pi` + Kilo Gateway (exact token telemetry + cross-vendor independence) |

### Cross-Family Pairing & Second-Opinion Reviews

Combining `codex`, `claude`, and `agy` gives **three distinct model families** (OpenAI, Anthropic, Google) on flat-rate subscriptions:

- **Cross-family Driver ↔ Reviewer pairing:** When `codex` (`gpt-6.3-astra`) implements, pair with `claude` (`claude-opus-5-6` medium, `agy` `claude-opus-5-5-medium` fallback) or `agy` (`gemini-4-neon-high`, `--effort high`) for independent review; when `agy` (`gemini-4-neon-high` or `claude-opus-5-5-medium`) implements as the `codex`/`astra` alternative, pair with `claude` (`claude-opus-5-6`) or `codex` (`gpt-6.3-astra`).
- **Second-opinion triage:** When a primary reviewer flags an ambiguous architectural defect or enters a non-converging remediation loop, run a focused second opinion from a different family (e.g., `claude` `claude-opus-5-6` / `codex` `gpt-6.3-astra` → `agy` `claude-opus-5-5-medium` / `gemini-4-neon-high`) to separate genuine bugs from model-specific style/threat-model bias.
- **Rolling-window failover:** If one subscription's 5-hour/weekly window throttles, fail over across `codex` ↔ `agy` (Claude 5.5) ↔ `agy` (Gemini 4) ↔ `grok` before touching token-priced gateways (`pi` + Kilo Gateway / `hermes` + Nous Portal).

## 4. Operational Prerequisites

- **Context-window prerequisite:** Before selecting a reviewer model/client, verify its effective context window and reasoning-token headroom against the review packet size (see `[[reviewer-context-window-prerequisite-and-smaller-packets-01m8s0d0ca2s557rvjsvfcd34f]]`).
- **Budget accounting:** Subscription-backed CLIs should use token-oriented or `unlimited` + max-rounds circuit-breaker budgets rather than artificial USD reservations (see `[[token-oriented-review-budget-and-unlimited-mode-01m8s36wafh7342yy72h6hbhd1]]`).
- **Context hygiene:** Rotate coding Drivers into fresh tabs at phase boundaries or `> 60%` context utilization so each phase runs with the right model and a lean context window.

---
title: Role-Based Agent & Model Routing Reference
type: reference
tags: [architecture, routing, agents, models, release-train, subscriptions]
date: 2026-12-01
updated: 2026-12-01
---

# Role-Based Agent & Model Routing Reference

> **Purpose:** Cross-project guide for selecting agent + model combinations by task type (orchestration, coding, independent review, and special/overflow tasks) across subscription-backed CLIs and token-priced gateways. Machine-specific model pins, host configs, and credential locations stay in gitignored `_meta/local.md`.

## 1. Billing Tier Separation

Separate routine subscription-backed workloads from token-priced gateways:

- **Flat-rate subscriptions (default for routine work):**
  - **OpenAI Codex CLI (`codex`)** — ChatGPT Plus/Pro/Business/Enterprise rolling 5-hour / weekly windows.
  - **Google Antigravity CLI (`agy`)** — Google AI Pro / Ultra rolling 5-hour / weekly windows + AI credit pool.
  - **xAI Grok CLI (`grok`)** — SuperGrok / X OAuth pool (fallback for long-context exploration or small-packet tasks).
- **Token-priced gateways (reserved for special, burst, or overflow tasks):**
  - **Pi Coding Agent (`pi`) + Kilo Gateway (`kilo-pi-provider`)** — pay-as-you-go Kilo Credits / coding-plan pool.
  - **Hermes Agent (`hermes`) + Nous Portal (`portal.nousresearch.com`)** — token-priced multi-model + tool-gateway usage.

## 2. Stack Capabilities & Constraints

| Stack | Pricing Model | Strengths & Routing Features | Best Role | Key Constraints / Gotchas |
| :--- | :--- | :--- | :--- | :--- |
| **Codex CLI (`codex`)** | Flat-rate subscription (or API key) | Rust-native, kernel sandbox, explicit `-m <model>` + `model_reasoning_effort` + `/fast` (`service_tier = "fast"`). Distinct model families: `luna` (superfast mechanical/simple tasks), `terra` (efficient orchestration & visual/computer-use), `sol` (go-to coding), `astra` (deep review & complex architecture), plus `Codex-Spark` (Cerebras >1,000 tok/s preview where provisioned). | Mechanical/closure (`luna`), orchestration/GUI (`terra`), coding Drivers (`sol`), independent reviews (`astra`) | No native auto-routing; rolling windows drain faster with `astra` or `/fast` mode; CLI omits USD cost telemetry. |
| **Antigravity (`agy`)** | Flat-rate subscription + AI credit pool | Single Google OAuth login serving both **Claude Opus/Sonnet** and **Gemini 4** (Neon, Carbon, Hydrogen, Argon); native `--model` and built-in planner → executor orchestration. | Supervisor, coding Drivers (`opus`), independent reviews (`opus` → `gemini-4-carbon` fallback) | Never proxy official `agy` OAuth tokens through unauthorized third-party harnesses (ToS risk); use native `agy` CLI (`native-home`). |
| **Grok Build (`grok`)** | Flat-rate subscription pool (or `XAI_API_KEY`) | Large **500K** native context window (soft threshold above 200K), strong prompt caching (`prompt_cache_key`). | Long-context exploration / fallback coding; small-packet reviews only | Heavy internal reasoning tokens at `medium`/`high` can time out on large inline review packets, while `low` can truncate; OAuth spending blocks return HTTP `403` (`personal-team-blocked:spending-limit`) rather than `429`. |
| **Pi + Kilo Gateway (`pi`)** | **Token-priced** (Kilo Credits / pooled plans) | Unified OpenAI-compatible gateway across hundreds of frontier & open-weight models; virtual routing groups (`router/coding-high`, `router/coding-low`) with automatic failover & circuit breakers; Code Mode (low-token MCP); live `/kilo-usage` token/cache/cost tracking. | **Special tasks:** cross-vendor independent review with exact token telemetry, multi-provider failover coding when subscriptions throttle | Token-priced — reserve for special tasks or overflow rather than routine loops. Requires `pi install git:github.com/Kilo-Org/kilo-pi-provider`. |
| **Hermes + Nous Portal (`hermes`)** | **Token-priced** (Nous Portal usage) | Single OAuth login (`hermes setup --portal`) covering hundreds of models + bundled **Tool Gateway** (cloud browser, web search, image gen) with dynamic backend routing and `/model` switching. | **Special tasks:** research/web-heavy autonomous runs, specialized multi-profile overflow when OpenAI/Google windows throttle | Token-priced — reserve for special tasks. Keep external memory disabled on autonomous execution Drivers and isolated reviewers per [[runbooks/adapters/README]]. |

## 3. Recommended Role-Based Routing Matrix

Because the Supervisor rotates Drivers into fresh tabs at clean phase boundaries (`Phase 1` → `Phase 2` → `PR-fix` / `Review`), select the agent + model per phase:

| Phase / Task | Primary (Subscription) | Secondary / Fallback (Subscription) | Special / Overflow (Token-Priced) |
| :--- | :--- | :--- | :--- |
| **Supervision, Phase 1 Planning & Visual/Computer-Use** | `agy` (Supervisor) or `codex -m gpt-6.1-terra` | `agy` (`gemini-4` / `claude-sonnet`) | `hermes` (Nous Portal) for web/research-heavy shaping |
| **Fast Mechanical, Docs & Archive Closure Tasks** | `codex -m gpt-6-luna -c model_reasoning_effort=low` (or `Codex-Spark` where provisioned) | `agy` (`gemini-4-hydrogen` / `argon`) | `pi` + Kilo Gateway (`router/coding-low`) |
| **Phase 2 Coding / Implementation / PR-Fix** | `codex -m gpt-6.2-sol` **or** `agy` (`claude-opus-5-5-medium`) | `grok` (long-context exploration / small focused edits) | `pi` + Kilo Gateway (`router/coding-high` circuit-breaker failover) |
| **Independent Code & Plan Reviews** | `codex -m gpt-6.2-astra` **or** `agy` (`claude-opus-5-5-medium` → `gemini-4-carbon-medium`) | Cross-family switch between `codex` and `agy` | `pi` + Kilo Gateway (exact token telemetry + cross-vendor independence) |

## 4. Operational Prerequisites

- **Context-window prerequisite:** Before selecting a reviewer model/client, verify its effective context window and reasoning-token headroom against the review packet size (see `[[reviewer-context-window-prerequisite-and-smaller-packets-01m8s0d0ca2s557rvjsvfcd34f]]`).
- **Budget accounting:** Subscription-backed CLIs should use token-oriented or `unlimited` + max-rounds circuit-breaker budgets rather than artificial USD reservations (see `[[token-oriented-review-budget-and-unlimited-mode-01m8s36wafh7342yy72h6hbhd1]]`).
- **Context hygiene:** Rotate coding Drivers into fresh tabs at phase boundaries or `> 60%` context utilization so each phase runs with the right model and a lean context window.

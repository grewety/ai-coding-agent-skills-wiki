---
title: Change Brief — Expand agent-model routing guide with per-model strengths and effort tiers
type: brief
project: wiki
slug: agent-model-effort-best-fit-guide
change_id: agent-model-effort-best-fit-guide-01maw7z3pvv4h256y3k9ykpcna
github_issue: null
scope_paths: references/agent-model-routing.md, references/agent-cli-token-and-speed-best-practices.md
scope_specs: none
lane: shipped
status: shipped
stage: shipped
shipped_date: 2026-12-28
shipped_commit: 776339a19a4ba3860b925742669039b204f6e94a
review_gates_required: none
receipt_sha256: none
summary: "Expanded agent-model-routing.md and agent-cli-token-and-speed-best-practices.md with per-agent/model best-fit effort matrix, orthogonal model-vs-effort rule, and high-capped retry escalation (776339a; Claude Opus 5.6 R2 0-finding approved)"
priority: 6
depends_on: none
prs: []
next_action: none
worktree_head: null
updated: 2026-12-28
---

# Change Brief: Expand agent-model routing guide with per-model strengths and effort tiers

## Goal

Update `references/agent-model-routing.md` and `references/agent-cli-token-and-speed-best-practices.md` with a concise, vendor-grounded per-agent and per-model **best-fit task & effort guide** across `agy`, `claude`, `codex`, `grok`, and `mcode`, aligned with the `capable-model-first` and `high` auto-escalation ceiling policy implemented in `[[bounded-triage-recovery-and-between-wave-update-01maw39n21q3j2zaxmnsf68tbr]]` (Wave C).

## Scope

1. Document the orthogonal **Model vs. Effort** diagnostic rule (missed file/test/edge check → step up effort; contract/architectural misunderstanding → step up model tier or switch family).
2. Add a concise per-agent/per-model strength, sweet-spot effort, and known-cliff matrix covering:
   - `codex` (`gpt-6-luna` / `Codex-Spark`, `gpt-6.1-terra`, `gpt-6.2-sol`, `gpt-6.3-astra`),
   - `claude` (`claude-haiku-5-5`, `claude-sonnet-5-6`, `claude-opus-5-6`),
   - `agy` (`gemini-4-hydrogen`, `gemini-4-carbon`, `gemini-4-neon`, `claude-sonnet-5-5`, `claude-opus-5-5`, `gemini-pro-orchestrator-*`),
   - `grok` (500K long-context exploration/fallback vs. packet-review reasoning timeouts at `medium`/`high` and JSON truncation at `low`),
   - `mcode` (`minimax/MiniMax-M4` cross-family read-only reviews, generous `max_tokens` for interleaved `<think>` + final output).
3. Document the 3-tier baseline (`low` mechanical/docs/closure, `medium` default, `high` security/concurrency/explicit tag) and the **capable-model-first retry escalation rule** (`medium -> high`, auto-escalation capped strictly at `high`, reserving `xhigh`/`max` for explicit operator approval).

## Hard Invariants

- Keep machine-local pins, credentials, and host paths strictly in gitignored `_meta/local.md`.
- Keep all cross-links valid (`node scripts/wiki-check.mjs --strict`).

## Non-Goals

- Implementing automated retry-escalation code (owned by Wave C `[[bounded-triage-recovery-and-between-wave-update-01maw39n21q3j2zaxmnsf68tbr]]` in `ai-coding-agent-skills`).

## Done Looks Like

- `references/agent-model-routing.md` and `references/agent-cli-token-and-speed-best-practices.md` contain the per-agent/per-model strength & effort matrix plus the `capable-model-first` / `high`-capped retry policy, passing `node scripts/wiki-check.mjs --strict`.

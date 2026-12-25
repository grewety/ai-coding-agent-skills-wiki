---
title: "Change Brief — Headroom Phase 2 — Lean AGENTS.md (<12 KB), single-source limits, retire byte ratchets, slim SKILL.md"
type: brief
project: ai-coding-agent-skills
slug: headroom-single-source-limits
change_id: headroom-single-source-limits-01mapn381r3q3khyk8mvn0ct4g
github_issue: "1016"
lane: shipped
status: shipped
stage: propose
prs: "1017, 1018"
track: architecture
priority: 90
depends_on: headroom-policy-unify-caps-01mapn33g03nydp5whtp0tf388
scope_paths: AGENTS.md, CLAUDE.md, scripts/limits.json, scripts/check-candidate-contracts.mjs, scripts/check-candidate.mjs, scripts/archive-change.mjs, skills/software-development/AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, skills/delivery-operations/AGENTS.md, skills/software-development/openspec-delivery/SKILL.md, skills/software-development/openspec-delivery/references/, docs/, tests/check-candidate.test.mjs, tests/documentation.test.mjs
scope_specs: openspec-integration
next_action: "Wave 6 Codex Driver executing Phase 2 in isolated worktree"
updated: 2026-12-25
shipped_date: 2026-12-25
shipped_commit: 6140afe5e04648a44a0548414ee058a5de8e8011
receipt_sha256: none
summary: "Phase 2 headroom redesign: scripts/limits.json, retired ratchets, lean AGENTS.md (10.1 KB, all chains <22.8 KB), slimmed openspec-delivery SKILL.md (14 KB / 223 lines), daily guardrails (#1016, PR #1017/#1018)"
---

# Change Brief: Headroom Phase 2 — Lean `AGENTS.md` (`< 12 KB`), single-source limits, retire byte ratchets, slim `SKILL.md`

## Goal (Decision Card `I1`)

Bring our repository instruction architecture in line with 2026 frontier-model and multi-agent best practices—prioritizing **reliability, deterministic cross-platform / cross-agent procedures, and a stable brief-processing workflow** over self-defined caps, and **refactoring superseded aspects by default**.

## Why This Matters

- OpenAI Codex's default `project_doc_max_bytes` is **`32,768` B cumulative** across root `AGENTS.md` + child `AGENTS.md` files; with root `AGENTS.md` at `~30.6 KB`, loading *any* child `AGENTS.md` risks silent truncation.
- Anthropic Agent Skills progressive disclosure rewards concise Tier 2 `SKILL.md` (`< 500` lines) with heavy detail in Tier 3 `references/` and `scripts/` (0 startup tokens). `openspec-delivery/SKILL.md` currently carries a grandfathered `30,008` B exception.
- Exact-byte ratchets that fail on "unused space" actively punish refactoring and force mechanical digit-chasing churn.

## Scope

1. **Single source of truth for caps & versions:**
   - Introduce `scripts/limits.json` (or dedicated JS module) read directly by `check-candidate-contracts.mjs`, `check-candidate.mjs`, `archive-change.mjs`, `run-readonly-review.mjs`, and tests.
   - Remove duplicated exact skill/bundle version pins and cap recitals from root `AGENTS.md` and `skills/*/AGENTS.md` (versions live solely in `.claude-plugin/marketplace.json`; limits live solely in `scripts/limits.json`).
   - Retire the ~100 lines of cross-file prose regex syncing in `checkAgentLimits()`.
2. **Retire exact-byte "unused space" ratchets:**
   - Replace *"lower ceiling to exact new byte count / fail on unused space"* with clean, maintainable budgets that reward simplification and refactoring.
3. **Slim root `AGENTS.md` to `< 12 KB` / `< 150` lines (eliminating Codex's cumulative 32 KiB truncation risk):**
   - Put exact commands first, concise `Always / Ask First / Never` boundaries, and links to deeper `docs/` / `CONTRIBUTING.md`.
   - Move detailed operational prose and already-CI-enforced recitals out to `docs/` and deterministic checks — **never drop an invariant**; verify every moved rule remains enforced in code, tests, or linked canonical docs.
   - **Restore clarity compressed in `697d72b3` (`#948`) and `08f97822` (`#1013`):** verify owning `docs/*.md` guides retain the full explicit wording and pointers lost during the Dec 13 Codex-budget squeeze (`docs-lab/` ownership, `docs/configurable-backends.md`, `docs/openspec-operator-runbook.md#records-and-scratch-retention`, `docs/openspec-metadata.md`, `docs/openspec-review-configuration.md`, `README.md` 300-line/16 KB rule, full `propose-to-finish-ready` / `low-touch` / native-copy / cumulative-packet-cap prose, and `"explicit reason"` for skipped OS fixtures).
4. **Refactor `openspec-delivery/SKILL.md` (`30,008` B exception) via progressive disclosure:**
   - Move verbose workflow detail into Tier 3 `references/` files so `SKILL.md` acts as a crisp Tier 2 router under `< 500` lines (aligned with `autonomous-implementation-review/SKILL.md` and the repo's default `SKILL.md` budget).
   - Retire the `30,008` B grandfather exception once below the default ceiling.
5. **Cross-agent canonical parity (Codex, Claude, Gemini, Grok, DeepSeek, MiniMax, Kimi):**
   - Keep **one single canonical `AGENTS.md`** with exact literal CLI commands, flags, and `Always / Ask First / Never` boundaries at the top (so both heavy reasoning models and fast/smaller executors like Flash/MiniMax/DeepSeek comply deterministically).
   - If adding `CLAUDE.md` or `GEMINI.md` compatibility files, make them **1–2 line pointers only** (`See AGENTS.md.`) — never copied duplicates, because multi-filename harnesses like Grok CLI load multiple compatibility files and would double-load rules into context. Verify Windows/macOS/Linux portability.
6. **Daily-tool readable guardrails (turn best practices into signals):**
   - `check-candidate` computes and reports **cumulative `AGENTS.md` chain bytes** (`root + child AGENTS.md`) against Codex's `32,768` B default (warning well before truncation), **Tier 2 `SKILL.md` line counts** (`<= 500` lines progressive-disclosure check), and flags any duplicated/oversized sibling instruction files (`CLAUDE.md` / `GEMINI.md`).
   - `run-readonly-review.mjs` consumes `scripts/limits.json` and emits those exact readable guardrail metrics in every review packet so reviewers and `wave-recap` see real iteration markers automatically.

## Hard Invariants

- **Zero quality degradation:** no lost behavioral, security, or governance invariants; every moved invariant remains authoritative and verified.
- Keep `root AGENTS.md` + any single child `AGENTS.md` comfortably below `32,768` B combined (target root `< 12 KB`, `< 150` lines).
- Refactor superseded ratchets/regexes cleanly rather than layering compat shims.
- Cross-platform Windows/macOS/Linux portability preserved (especially if adding `CLAUDE.md` pointer).
- Bump `openspec-delivery` and companion versions cleanly if packaged `SKILL.md` / `references/` change.

## Non-Goals

- Splitting large OpenSpec capability specs (`release-train-supervision`, `openspec-integration`, `delivery-wiki`) or the 3 near-46 KB `wiki-*.mjs` scripts (Phase 3: `headroom-domain-splits-01mapn3ckpmca6619f1qs95ags`).

## Done Looks Like

- `AGENTS.md` is `< 12 KB` and `< 150` lines; combined root + any child `AGENTS.md` fits well inside Codex's cumulative `32,768` B default.
- `openspec-delivery/SKILL.md` is `< 500` lines with heavy detail in Tier 3 `references/`, and the `30,008` B exception is retired.
- One machine-readable limits config + `marketplace.json` replace prose regex syncing and exact-byte "unused space" ratchets.
- Cross-agent `AGENTS.md` / `CLAUDE.md` parity is documented and verified on Linux, macOS, and Windows.
- `npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `npm run check:candidate` pass.

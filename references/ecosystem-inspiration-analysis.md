---
title: Ecosystem Inspiration Analysis — Planning, Skills, Plugins, and Obsidian Wiki
type: reference
tags: [evaluation, architecture, hardening, obsidian-wiki, skills, release-train]
date: 2026-11-28
updated: 2026-11-28
---

# Ecosystem Inspiration Analysis

> **Reference snapshot (2026-11-28):** Follow-up comparison to [[references/wiki-architecture-evaluation]], evaluating `ai-coding-agent-skills-wiki` after [[decisions/003-control-plane-hardening]] and [[decisions/004-dataview-directory-lanes]] against four concrete repositories: `OthmanAdi/planning-with-files`, `mattpocock/skills`, `cursor-plugins`, and `Ar9av/obsidian-wiki`.

## 1. Status Since Initial Evaluation

Nearly all P0 and P1 items from [[references/wiki-architecture-evaluation]] shipped under ADR 003 and ADR 004:
- Fail-closed public-repo hygiene, `.obsidian/` and `_meta/local.md` enforcement, and wikilink/frontmatter validation in `scripts/wiki-check.mjs`, `.githooks/pre-commit`, and GitHub Actions.
- Zero-dependency Node ESM CLI (`scripts/wiki.mjs`) with `.wiki.lock` and atomic writes (`brief-new`, `brief-move`, `brief-ship`, `log-new`, `view`, `reconcile`).
- Directory-based release-train lanes (`briefs/{now,next,later,parked,shipped/YYYY-MM}/<change_id>.md`) with invariant filenames, brief-owned live state, and static Obsidian Dataview dashboards—eliminating `STATE.md`, `SHIPPED.md`, `corrections.md`, and `hot.md` duplication.
- Harness command sheets separated under [[runbooks/adapters/README]] and the 1-line resume trigger placed in each project's `TRAIN.md`.

### Residual P0 Gaps Identified (2026-11-28)

1. **Post-ADR-004 doc drift:** [[concepts/release-train-framework]] and [[concepts/operator-prompting-guide]] still referenced retired `STATE.md`, `SHIPPED.md`, `corrections.md`, and `briefs/archive/` paths; [[decisions/002-lane-based-obsidian-release-train]] and [[decisions/003-control-plane-hardening]] lacked `superseded_by` links to [[decisions/004-dataview-directory-lanes]].
2. **CRLF frontmatter fragility:** `scripts/lib.mjs` `parseFrontmatter()` assumed LF-only (`---\n`), risking silent parse failures after Windows Obsidian edits.
3. **Non-atomic `brief-move` / `brief-ship` failure window:** Writing updated frontmatter in place before `git mv` left mismatched `lane:` metadata if `git mv` failed.
4. **Single-project `reconcile` cap and coarse git drift:** `scripts/wiki.mjs reconcile` errored if more than one project had `repo:` frontmatter and did not distinguish `ahead`, `behind`, `not_ancestor` (rebased), or `unavailable` checkouts.

---

## 2. Comparison Across Four Reference Repositories

| Repository | Focus | High-Value Patterns Adopted or Queued | Explicitly Excluded |
| :--- | :--- | :--- | :--- |
| **`OthmanAdi/planning-with-files`** | Single-session execution memory (`task_plan.md`, `findings.md`, `progress.md`) + hooks | One-pass `doctor` self-diagnostic; fail-closed selectors & loud `unavailable` degradation; honest Host Capability Tiers (Tier 1/2/3); untrusted-data framing; 3-strike diagnostic escalation | Ephemeral 3-file task lists (violates OpenSpec `tasks.md` authority); per-tool-call hooks; Bash/PS/Python triplication |
| **`mattpocock/skills`** | Composable engineering & prompting skills | `GLOSSARY.md` (`_Avoid_` lists); 3-part ADR gate; `.out-of-scope/` rejected-concepts KB; frontier grilling (`➡️` defaults); behavioral briefs + test seams; `Merge Danger` (`Door` + `Blast radius`); `writing-for-agents` pruning; `retro` mechanical-vs-judgement split; dated history rule; 5-step phase-boundary tree | `/to-spec` + `/to-tickets` issue graphs & parallel merger subagents (duplicates OpenSpec `tasks.md` and conflicts with serial governance stops) |
| **`cursor-plugins`** | Multi-plugin marketplace, cross-harness adapters, validation & hooks | Adapter capability-coverage linting; docs-vs-tree drift checks (`#heading-anchor`, CLI subcommands); `cli-for-agent` ergonomics (`--help`, `--dry-run`, idempotency, actionable errors); `?`-aware stop-hook deferral; `disable-model-invocation: true` | Marketplace schemas, generated mirror trees, Bun/`ajv` deps, `.mdc` rules, unbounded loops (`ralph-loop`), auto-mutating `AGENTS.md` |
| **`Ar9av/obsidian-wiki`** | Personal digital brain (Python CLI, skills, hooks, graph/session engines) | `run_doctor` preflight; nuanced git staleness (`behind`/`not_ancestor`/`unavailable`); two-tier `lint` (`fail`/`warn`) + Obsidian nearest-folder ambiguity + `>1 MB` guard + `superseded_by` + CRLF tolerance; optional `SessionStart` recap hook with untrusted-data framing; token-capped `context_pack`; CAS revision pinning | Session TF-IDF/kNN graph, history ingestors, GraphRAG/AST extractors, `_staging/` queue, `.manifest.json`, HTTP server, Chrome extension |

---

## 3. Prioritized Improvement Queue

### P0 — Applied Immediately (2026-11-28)
- Reconciled [[concepts/release-train-framework]] and [[concepts/operator-prompting-guide]] with [[decisions/004-dataview-directory-lanes]]; stamped `superseded_by` on ADRs 002 and 003.
- Made `scripts/lib.mjs` CRLF-tolerant (`parseFrontmatter`, `upsertField`).
- Added rollback-safe `brief-move` / `brief-ship` (plus idempotent same-lane `brief-move`) and multi-project, nuanced `reconcile` (`ahead` / `behind` / `not_ancestor` / `unavailable`) in `scripts/wiki.mjs`.

### P1 / P2 — Queued as Observations in `projects/wiki/briefs/later/`
1. **`wiki.mjs doctor`, two-tier `wiki-check.mjs`, and `cli-for-agent` ergonomics:** Read-only setup preflight, `fail`/`warn` validator tiers (`#anchor`, CLI subcommand existence, adapter coverage, `superseded_by`, `>1 MB` guard, ambiguous stems, orphans, stale `now/`), `--help`/`--dry-run`/CAS `--expected-sha`.
2. **Host Capability Matrix, `wiki.mjs recap`, and optional `SessionStart` hook:** Honest Tier 1/2/3 capability matrix in [[runbooks/adapters/README]], token-capped `recap` output with untrusted-data framing, and an opt-in silent-on-failure `SessionStart` hook template.
3. **Control-Plane Glossary, Rejected-Concepts KB, and Prompting/Card Craft:** `GLOSSARY.md` (`_Avoid_` lists), `decisions/out-of-scope/` + 3-part ADR gate, `Merge Danger` + refer-by-name in Decision Cards, pre-propose frontier grilling + test seams + 5-step phase-boundary tree in [[concepts/operator-prompting-guide]], 3-strike diagnostic rule + untrusted-data boundary in [[runbooks/supervisor-dispatch]], and mechanical-vs-judgement `retro` audits of [[runbooks/pitfalls]].

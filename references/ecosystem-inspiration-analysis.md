---
title: Ecosystem Inspiration Analysis — Planning, Skills, Plugins, Intent-Driven OpenSpec, and Obsidian Wiki
type: reference
tags: [evaluation, architecture, hardening, obsidian-wiki, skills, openspec, intent-driven, release-train]
date: 2026-11-28
updated: 2026-11-29
---

# Ecosystem Inspiration Analysis

> **Reference snapshot (2026-11-28, updated 2026-11-29):** Follow-up comparison to [Wiki Architecture Evaluation](wiki-architecture-evaluation.md), evaluating `ai-coding-agent-skills` and `ai-coding-agent-skills-wiki` after ADR 003 and [ADR 004](../decisions/004-dataview-directory-lanes.md) against five concrete repositories: `OthmanAdi/planning-with-files`, `mattpocock/skills`, `cursor-plugins`, `Ar9av/obsidian-wiki`, and `intent-driven-dev/intent-driven-template`.

## 1. Status Since Initial Evaluation

Nearly all P0 and P1 items from [Wiki Architecture Evaluation](wiki-architecture-evaluation.md) shipped under ADR 003 and ADR 004:
- Fail-closed public-repo hygiene, `.obsidian/` and `_meta/local.md` enforcement, and wikilink/frontmatter validation in `scripts/wiki-check.mjs`, `.githooks/pre-commit`, and GitHub Actions.
- Zero-dependency Node ESM CLI (`scripts/wiki.mjs`) with `.wiki.lock` and atomic writes (`brief-new`, `brief-move`, `brief-ship`, `log-new`, `view`, `reconcile`).
- Directory-based release-train lanes (`briefs/{now,next,later,parked,shipped/YYYY-MM}/<change_id>.md`) with invariant filenames, brief-owned live state, and static Obsidian Dataview dashboards—eliminating `STATE.md`, `SHIPPED.md`, `corrections.md`, and `hot.md` duplication.
- Harness command sheets separated under [Harness Adapters](../runbooks/adapters/README.md) and the 1-line resume trigger placed in each project's `TRAIN.md`.

### Residual P0 Gaps Identified (2026-11-28)

1. **Post-ADR-004 doc drift:** [Release Train Framework](../concepts/release-train-framework.md) and [Operator Prompting Guide](../concepts/operator-prompting-guide.md) still referenced retired `STATE.md`, `SHIPPED.md`, `corrections.md`, and `briefs/archive/` paths; retired ADRs 002 and 003 lacked `superseded_by` links to [ADR 004](../decisions/004-dataview-directory-lanes.md) (later removed from the active tree into Git history).
2. **CRLF frontmatter fragility:** `scripts/lib.mjs` `parseFrontmatter()` assumed LF-only (`---\n`), risking silent parse failures after Windows Obsidian edits.
3. **Non-atomic `brief-move` / `brief-ship` failure window:** Writing updated frontmatter in place before `git mv` left mismatched `lane:` metadata if `git mv` failed.
4. **Single-project `reconcile` cap and coarse git drift:** `scripts/wiki.mjs reconcile` errored if more than one project had `repo:` frontmatter and did not distinguish `ahead`, `behind`, `not_ancestor` (rebased), or `unavailable` checkouts.

---

## 2. Comparison Across Five Reference Repositories

| Repository | Focus | High-Value Patterns Adopted or Queued | Explicitly Excluded |
| :--- | :--- | :--- | :--- |
| **`OthmanAdi/planning-with-files`** | Single-session execution memory (`task_plan.md`, `findings.md`, `progress.md`) + hooks | One-pass `doctor` self-diagnostic; fail-closed selectors & loud `unavailable` degradation; honest Host Capability Tiers (Tier 1/2/3); untrusted-data framing; 3-strike diagnostic escalation | Ephemeral 3-file task lists (violates OpenSpec `tasks.md` authority); per-tool-call hooks; Bash/PS/Python triplication |
| **`mattpocock/skills`** | Composable engineering & prompting skills | `GLOSSARY.md` (`_Avoid_` lists); 3-part ADR gate; `.out-of-scope/` rejected-concepts KB; frontier grilling (`➡️` defaults); behavioral briefs + test seams; `Merge Danger` (`Door` + `Blast radius`); `writing-for-agents` pruning; `retro` mechanical-vs-judgement split; dated history rule; 5-step phase-boundary tree | `/to-spec` + `/to-tickets` issue graphs & parallel merger subagents (duplicates OpenSpec `tasks.md` and conflicts with serial governance stops) |
| **`cursor-plugins`** | Multi-plugin marketplace, cross-harness adapters, validation, hooks, & `pstack/skills/statechart` | Adapter capability-coverage linting; docs-vs-tree drift checks (`#heading-anchor`, CLI subcommands); `cli-for-agent` ergonomics (`--help`, `--dry-run`, idempotency, actionable errors); `?`-aware stop-hook deferral; `disable-model-invocation: true`; `statechart` reader-vocabulary projections, explicit `"Rules not checked"` bounds, and code-level counterexample replay | Marketplace schemas, generated mirror trees, Bun/`ajv` deps, `.mdc` rules, unbounded loops (`ralph-loop`), auto-mutating `AGENTS.md`, `statechart`'s network first-run `mise`/Java/TLC installer & Pele binary |
| **`Ar9av/obsidian-wiki`** | Personal digital brain (Python CLI, skills, hooks, graph/session engines) | `run_doctor` preflight; nuanced git staleness (`behind`/`not_ancestor`/`unavailable`); two-tier `lint` (`fail`/`warn`) + Obsidian nearest-folder ambiguity + `>1 MB` guard + `superseded_by` + CRLF tolerance; optional `SessionStart` recap hook with untrusted-data framing; token-capped `context_pack`; CAS revision pinning | Session TF-IDF/kNN graph, history ingestors, GraphRAG/AST extractors, `_staging/` queue, `.manifest.json`, HTTP server, Chrome extension |
| **`intent-driven-dev/intent-driven-template`** | OpenSpec 2.x `intent-driven` schema (`proposal -> specs -> design -> adr -> tasks`), `spec-as-source` executable Gherkin, & companion `.agents/` skills | 1:1 line-preserving `spec.md` -> `.feature` extractor (`EXTRACTION.md`) + delta-aware effective-spec composer (`COMPOSITION.md`, JS & Python parity); `intent-driven` `adr` stage (`openspec/changes/<id>/adr.md` manifest + `<repo>/adr/` `Supersedes:` graph walk); focused `gherkin-authoring`, `test-driven-development`, `c4-diagrams` (plain Mermaid), and immutable MADR templates | `openspec-git-discipline` (merges proposals to `main` before apply, breaking `change/<slug>-<ulid>` `propose-to-freeze` branches); `spec-as-source` BDD git-zone rules (replaced by Freeze boundary); `adversarial-authoring` `*.council.md` & `glossary` `*-glossary-reference.md` sidecars inside `openspec/`; self-mutating `preferences.md`; `grill-me` inside `rules.proposal` |

---

## 3. Prioritized Improvement Queue

### P0 — Applied Immediately (2026-11-28)
- Reconciled [Release Train Framework](../concepts/release-train-framework.md) and [Operator Prompting Guide](../concepts/operator-prompting-guide.md) with [ADR 004](../decisions/004-dataview-directory-lanes.md); stamped `superseded_by` on ADRs 002 and 003.
- Made `scripts/lib.mjs` CRLF-tolerant (`parseFrontmatter`, `upsertField`).
- Added rollback-safe `brief-move` / `brief-ship` (plus idempotent same-lane `brief-move`) and multi-project, nuanced `reconcile` (`ahead` / `behind` / `not_ancestor` / `unavailable`) in `scripts/wiki.mjs`.

### P1 / P2 — Queued as Observations in `projects/wiki/briefs/later/`
1. **`wiki.mjs doctor`, two-tier `wiki-check.mjs`, and `cli-for-agent` ergonomics:** Read-only setup preflight, `fail`/`warn` validator tiers (`#anchor`, CLI subcommand existence, adapter coverage, `superseded_by`, `>1 MB` guard, ambiguous stems, orphans, stale `now/`), `--help`/`--dry-run`/CAS `--expected-sha`.
2. **Host Capability Matrix, `wiki.mjs recap`, and optional `SessionStart` hook:** Honest Tier 1/2/3 capability matrix in [Harness Adapters](../runbooks/adapters/README.md), token-capped `recap` output with untrusted-data framing, and an opt-in silent-on-failure `SessionStart` hook template.
3. **Control-Plane Glossary, Rejected-Concepts KB, and Prompting/Card Craft:** `GLOSSARY.md` (`_Avoid_` lists), `decisions/out-of-scope/` + 3-part ADR gate, `Merge Danger` + refer-by-name in Decision Cards, pre-propose frontier grilling + test seams + 5-step phase-boundary tree in [Operator Prompting Guide](../concepts/operator-prompting-guide.md), 3-strike diagnostic rule + untrusted-data boundary in [Supervisor Dispatch](../runbooks/supervisor-dispatch.md), and mechanical-vs-judgement `retro` audits of [Operational Pitfalls](../runbooks/pitfalls.md).

---

## 4. `intent-driven-dev/intent-driven-template` & `.agents/` Salvage Evaluation (2026-11-29)

Evaluated [`intent-driven-dev/intent-driven-template`](https://github.com/intent-driven-dev/intent-driven-template) (v2.0, MIT) and [`intent-driven-dev/openspec-schemas`](https://github.com/intent-driven-dev/openspec-schemas) for incorporation into `grewety/ai-coding-agent-skills` (`openspec-delivery` and companion `software-development` skills).

### A) OpenSpec Schema & Lifecycle Fit

1. **`intent-driven` 5-stage artifact DAG (`proposal -> specs + design -> adr -> tasks`):**
   - **Worth adopting as a supported schema:** Walking `<repo>/adr/` `Supersedes:` links during `design` and recording a per-change completion manifest (`openspec/changes/<id>/adr.md`) prevents agents from treating superseded ADRs as live constraints or silently editing accepted ADRs in place.
   - **Required `openspec-delivery` reconciliation:** `openspec-delivery`'s plan-only freeze guard (`change-guard.mjs`) restricts pre-freeze writes to `openspec/changes/<id>/` and covers planning artifacts in the frozen digest. Either:
     - *(Preferred)* Keep planning strictly inside `openspec/changes/<id>/` (including `adr.md` with proposed ADR text/metadata) so Freeze stays pure, and promote accepted `<repo>/adr/NNNN-<slug>.md` files during execution/closeout; **or**
     - Explicitly extend `change-guard.mjs` and the plan-digest hash set to admit `proposed` `<repo>/adr/NNNN-*.md` files when `schema: intent-driven` is active.
2. **Executable `spec-as-source` (`EXTRACTION.md` + `COMPOSITION.md`):**
   - **Highest-value technical asset in the template:** Synthesizing `.extracted/.../spec.feature` with strict 1:1 line fidelity (`line N` in `.feature` === `line N` in `spec.md`) and computing the delta-aware **effective spec** (`openspec/specs/` minus `MODIFIED`/`REMOVED` rules in active `openspec/changes/*/specs/`, plus active deltas, double-filtering `changes/archive/`) solves executable BDD on OpenSpec Markdown deltas cleanly across JavaScript (`cucumber-js`) and Python (`behave`).
   - **Required `openspec-delivery` reconciliation:** Drop `spec-as-source`'s separate "BDD Zone" uncommitted git-stash/commit rules. `openspec-delivery`'s cryptographic Freeze boundary already enforces plan-before-code separation, and its single-writer orchestrator owns commit batching under Goal-First and Task-Guided modes.
3. **`openspec/config.yaml` rule hygiene for autonomous Drivers:**
   - Never enable interactive `Must use grill-me skill` inside `openspec/config.yaml` `rules.proposal` on `propose-to-freeze` projects—it stalls unattended Driver planning runs. Keep frontier grilling pre-propose at the brief stage ([Operator Prompting Guide](../concepts/operator-prompting-guide.md)).

### B) `.agents/` Skill & Role Salvage Matrix

| Asset in `.agents/` | Verdict | Action & Required Adaptation |
| :--- | :--- | :--- |
| **`acceptance-test-authoring`** + **`spec-as-source`** (`EXTRACTION.md`, `COMPOSITION.md`, JS & Python extractors/composers, `.gherkin-lintrc`) | **Salvage (Top Priority)** | Package as an opt-in executable-BDD companion skill (or `openspec-executable-specs` in `software-development`) with MIT attribution; replace BDD git-zone rules with `openspec-delivery` Freeze + gate hooks. |
| **`gherkin-authoring`** | **Salvage (Fold)** | Fold its domain-language rules, Markdown-wrapper preservation, and step-keyword collision checks into the executable-specs skill references rather than shipping a tiny standalone skill. |
| **`test-driven-development`** (`SKILL.md`, `best-practices.md`, `collaborators.md`) | **Salvage** | Clean, stack-agnostic guidance (~150 lines) against self-fulfilling tests, mocking owned internals instead of system boundaries, and horizontal test batching. Works cleanly inside `openspec-delivery` implementer runs. |
| **`c4-diagrams`** (`SKILL.md`, `templates.md`) | **Salvage (Light / Fold)** | Useful design-phase companion enforcing portable plain Mermaid (`flowchart` / `sequenceDiagram` over brittle `C4Context`) and minimum-viable C4 levels; remove blocking interactive prompts when running inside unattended `propose-to-freeze`. |
| **`architectural-decision-records`** (`SKILL.md`, MADR/Nygard/Y-statement templates) | **Salvage Selectively** | Keep MADR-minimal templates and immutable `Supersedes:` discipline for product `<repo>/adr/`; **remove self-mutating `preferences.md`** inside the skill folder (read style from `openspec/config.yaml` or `AGENTS.md`) and enforce the [Architecture Decisions](../decisions/README.md) 3-part ADR gate. |
| **`grill-me`** | **Skip (Already Covered)** | Unmodified upstream `mattpocock/skills` copy (`skills-lock.json`); already integrated as Pre-Propose Frontier Grilling (`➡️` defaults) in [Operator Prompting Guide](../concepts/operator-prompting-guide.md) and native `/grill-me`. |
| **`adversarial-authoring`** (+ `adversarial-author` / `adversarial-reviewer`) | **Skip (Superseded)** | Superseded by `autonomous-implementation-review` Direct-CLI cross-model approach and candidate review with sealed packets and SHA-bound receipts; avoid tracking `*.council.md` sidecars inside `openspec/`. |
| **`glossary`** | **Skip (Sidecar Bloat)** | Creates `*-glossary-reference.md` sidecars next to every artifact (`proposal`, `design`, `spec`, `adr`, `tasks`). Keep a single repo/vault [Glossary](../GLOSSARY.md) (`Term \| Canonical Meaning \| _Avoid_`) instead. |
| **`openspec-bulk-apply-change`** | **Skip (Reference Only)** | Worktree lifecycle and review gates are owned by `openspec-delivery` + `release-train-supervisor` (see parked `multi-change-supervisor-dispatch`); retain only its canonical `git rev-parse --show-toplevel` subagent root check idiom. |
| **`openspec-git-discipline`** | **Reject (Conflicts)** | Requires merging unimplemented proposals to `main` before `apply`, directly breaking `openspec-delivery`'s clean-`main` `change/<slug>-<ulid>` `propose-to-freeze` branch workflow. |
| **Stock `openspec-*` (9 skills) & `.agents/agents/*` (4 shims)** | **Ignore** | Upstream Fission-AI generated skills (already pinned separately) and 10-line role shims duplicated across `.claude/`, `.codex/`, `.opencode/`, and `.github/`. |

### C) Formal State Modeling & Counterexample Replay (`cursor-plugins` `pstack/skills/statechart`)

`pstack/skills/statechart` checks bounded TLA+ models and projects state graphs into reader-facing Mermaid statecharts (`state(vars)`, `step(action, from, to)`). Evaluating it alongside `aidenybai/tla-ts` yields a sharp split between **method** and **runtime**:

- **Method worth salvaging (distill into design/verification references):**
  1. *Reader-vocabulary state projections:* Label states and transitions in domain/operator words rather than internal variable names; never merge states into one visual node if they break different invariants (`breaks` vs. `mayBreak`), and declare any hidden transitions explicitly.
  2. *Honest boundedness reporting:* Always surface `"Rules not checked"` when exploration bounds or errors halt checking—never treat an incomplete bounded run as a pass.
  3. *Mandatory code-level counterexample replay:* Replay every model bug path step-by-step against real application code as a deterministic RED/GREEN test; if code and model diverge, investigate model correspondence before claiming an application defect.
- **Runtime explicitly excluded from packaged skills:** The upstream `statechart` CLI auto-installs Java and TLC via `mise` over the network on first run, bundles a ~35-file TypeScript/Java compiler pipeline and Pele renderer, and violates zero-install portability and Hermes community scanner (`skills-guard-v16`) boundaries. When a target product repository genuinely has concurrency, protocol, or multi-step authorization races, keep formal checking **repo-local and opt-in** (for example, pinned offline `tla-ts` `.tla` checks) rather than bundling a Java/TLC downloader into `ai-coding-agent-skills`.

### D) Canonical Home for Salvaged Capabilities & `intent-driven` Adoption Boundaries

1. **Where salvaged capabilities live:** Canonical source belongs in **`grewety/ai-coding-agent-skills` (`skills/software-development/`)**—never vendored ad hoc per product repository and never stored inside this operational wiki:
   - Fold `schema: intent-driven` (`adr.md` + `<repo>/adr/` `Supersedes:` walk + Freeze/digest support), MADR-minimal templates, plain-Mermaid C4 guidance, and `statechart`'s reader-projection/counterexample-replay rules into **`openspec-delivery`** (`references/`) and `docs/openspec-workflow.md` (queued in [[intent-driven-adr-schema-support-01m8k0ta6123fgh24asbwhad3p]]).
   - Package **`openspec-spec-as-source`** (combining `spec-as-source`, `acceptance-test-authoring` JS/Python extractors & effective-spec composers, and `gherkin-authoring` with MIT attribution) and **`test-driven-development`** under `skills/software-development/` as opt-in packages verified through `npm test` and `skills-guard-v16` (queued in [[executable-specs-and-tdd-skills-01m8k0ta87hctr8bk7ehxv6byg]]).
2. **Which repositories adopt `schema: intent-driven` (settled operator decision, 2026-11-29):**
   - **This operational wiki (`ai-coding-agent-skills-wiki`) — No:** Stays a lightweight Dataview control plane (`briefs/` + `decisions/`). Adding OpenSpec `proposal -> specs -> design -> adr -> tasks` inside the wiki would recreate heavy two-layer ceremony.
   - **`grewety/ai-coding-agent-skills` — No (stays on `schema: spec-driven`):** Ships and tests `schema: intent-driven`, `openspec-spec-as-source`, and `test-driven-development` against isolated synthetic fixtures strictly for downstream product repositories while preserving its own lean `spec-driven` workflow and fast Node `npm test` suite.
   - **Target product/application repositories — Yes (full stack):** Adopt `schema: intent-driven` + `<repo>/adr/` + `<repo>/docs/` + opt-in `openspec-spec-as-source` + `test-driven-development` inside the product repo, coordinated externally by a Dataview operational wiki.

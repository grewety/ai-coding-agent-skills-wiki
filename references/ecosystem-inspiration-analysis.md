---
title: Ecosystem Inspiration Analysis — Planning, Skills, Plugins, Intent-Driven OpenSpec, and Obsidian Wiki
type: reference
tags: [evaluation, architecture, hardening, obsidian-wiki, skills, openspec, intent-driven, release-train]
date: 2026-11-28
updated: 2027-01-02
---

# Ecosystem Inspiration Analysis

> **Reference snapshot (2026-11-28, updated 2026-11-29 & 2027-01-02):** Follow-up comparison to [Wiki Architecture Evaluation](wiki-architecture-evaluation.md), evaluating `ai-coding-agent-skills` and `ai-coding-agent-skills-wiki` after ADR 003 and [ADR 004](../decisions/004-dataview-directory-lanes.md) against five concrete repositories: `OthmanAdi/planning-with-files`, `mattpocock/skills`, `cursor-plugins`, `Ar9av/obsidian-wiki`, and `intent-driven-dev/intent-driven-template`, plus the 2027-01-02 non-Java TLA+ & Lean 4 verification-tier audit (`mattzcarey/everystate`, `aidenybai/tla-ts`, `fabracht/tla-rs`, `tlaplus-x/tlx`, `quint-co/quint`).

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
| **`cursor-plugins`** | Multi-plugin marketplace, cross-harness adapters, validation, hooks, & `pstack` MIT formal-verification skills (`statechart`, `create-formal-verification-skill`, `maintain-formal-verification-skill`) | Adapter capability-coverage linting; docs-vs-tree drift checks (`#heading-anchor`, CLI subcommands); `cli-for-agent` ergonomics (`--help`, `--dry-run`, idempotency, actionable errors); `?`-aware stop-hook deferral; `disable-model-invocation: true`; `pstack` MIT 3-skill TLA+ workflow (`statechart` reader-vocabulary projections, `"Rules not checked"` bounds, shortest bug paths, `create-formal-verification-skill` broken-variant proof, `maintain-formal-verification-skill` sync-commit drift-vs-bug loop) adapted to `everystate` + plain Mermaid | Marketplace schemas, generated mirror trees, Bun/`ajv` deps, `.mdc` rules, unbounded loops (`ralph-loop`), auto-mutating `AGENTS.md`, `statechart`'s network first-run `mise`/Java/TLC installer, `pele` SVG renderer, and bundling Lean 4 inside the TLA+ `statechart` skill (keep Lean 4 separated) |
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

### C) Four-Tier Verification Model, Non-Java TLA+ Selection, Lean 4 Separation & `pstack` Skill Fork (Updated 2027-01-02)

#### 1. Four-Tier Verification Taxonomy (Lightest → Heaviest)

Lumping everything beyond Gherkin under "formal" is too coarse: bounded state-space model checking (**TLA+**) and interactive theorem proving (**Lean 4**) have fundamentally different rigor, authoring cost, and toolchains. **Lean 4 is heavier than TLA+ (not lighter, and not an alternative to Gherkin)**:

| Tier | Verification Level | Mechanism & Tooling | Best Fit | What Drift It Catches |
| :--- | :--- | :--- | :--- | :--- |
| **1** | **Prose OpenSpec + tests** | `openspec validate` + repo unit/integration tests + review | UI/UX, docs, tooling, refactors, low-risk glue | Spec structure & silent scenario drops on `MODIFIED` deltas; behavior checked by ordinary tests |
| **2** | **Executable Gherkin** | `openspec-spec-as-source` + `cucumber-js` / `behave` | Core business rules, permissions, domain/API workflows | Deterministic 1:1 spec-to-code acceptance drift on specified examples *(currently all-or-nothing per `openspec/` root; selective capability opt-in requires explicit metadata so missing fences never silently downgrade to prose)* |
| **3** | **Bounded model checking — TLA+** | `mattzcarey/everystate` (MIT, zero-Java) + forked `pstack` TLA+ skills | Concurrency, retries, locks/leases, protocols, multi-step guarded workflows | Exhaustive interleavings/deadlocks/invariants within finite bounds + `everystate conform` runtime trace conformance + counterexample replay |
| **4** | **Theorem proving — Lean 4** | Native `elan` + `lean` + `lake` (plus standalone `lake build` + axiom gate) | Unbounded mathematical/structural/kernel invariants across *all* input sizes | Proof gaps (`sorry`), open goals, failing steps, `native_decide`, custom axioms *(heaviest tier; kept strictly separate from TLA+ skills)* |

#### 2. Non-Java TLA+ Toolchain Evaluation (2027-01-02)

Re-auditing non-Java TLA+ checkers against live GitHub `LICENSE` files, published tags/release assets, and upstream conformance reports supersedes the earlier 2026-11-29 note referencing `aidenybai/tla-ts`:

| Project | Verified License | Maintenance & Stars | Cross-Platform Prebuilt Binaries | Agent-Host Install | Upstream-Reported Conformance & Capabilities *(inspected 2027-01-02; independent 3-OS qualification pending)* | Verdict |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
| **`mattzcarey/everystate`** (Rust + WASM) | **MIT** (`Copyright (c) 2026 Matt Carey`, pure OSI) | 1,334★, published **`v0.4.14`** (`2ac4793c49a5c90adf77b3951b0ef61733040488`, 2026-12-22; `main` at `0.4.15` 2026-12-30), 7 open issues | **Windows x64, macOS arm64/x64, Linux arm64/x64** + WASM fallback | Separately installed pinned binary (`npm i -g everystate@0.4.14`, `brew`, or `cargo`; `npx --no-install` only at verification time); zero Java | Upstream `CONFORMANCE.md` reports: 122/122 `tlaplus/Examples` (≤5s), 161/161 (≤60s, earlier measurement), 391/414 TLC `test-model`, 2,996/2,996 FuzzTLA agreement at `5e44822` (2026-12-10, 4 TLC crashes excluded; ~36× faster than TLC), **33/33 byte-identical** on `pstack`'s unmodified `statechart` corpus via `everystate java`; `-json`, `test --junit`, PlusCal, **`everystate conform`** trace conformance | **Selected** |
| **`fabracht/tla-rs`** (Rust + WASM) | **MIT OR Apache-2.0** | 94★, `v0.24.12` (2027-01-02), 217 open issues | Windows x64, macOS arm64/x64, Linux x64 + WASM (`tla-mcp`) | GitHub binaries, `cargo install tla-checker`, Homebrew tap | Solid CLI/TUI/MCP/TLC exit codes, smaller differential conformance coverage than `everystate` | Runner-up |
| **`quint-co/quint`** (TS) | **Apache-2.0** | 2,497★, `v0.35.1` (2026-12-23) | Windows/macOS/Linux | `npm i -g @informalsystems/quint` | Different spec language (`.qnt`, not `.tla`); exhaustive `quint verify` still needs Java/Apalache | Excluded (non-TLA+ syntax + Java verify) |
| **`tlaplus-x/tlx`** (Rust) | **MIT** | 36★, `v0.4.1` (2026-12-30) | macOS arm64, Linux x64/arm64 — **no Windows** | `curl`, `brew`, `cargo` | Fast native JIT/C + Lean-certified reductions | Excluded (no Windows) |
| **`aidenybai/tla-ts`** (TS) | **Non-OSI custom (`NOASSERTION`)** | 1,666★, `0.0.37` (2027-01-02) | Node/npm | `npm i tla` / `npx tla` | Modified MIT restricts **(1) use as input/evaluation in ML/AI pipelines** and **(2) commercial/hosted/SaaS use** without written permission | **Disqualified (license)** |

#### 3. `pstack` Formal-Verification Skill Cluster (MIT) & Lean 4 Toolchain Audit

After syncing `cursor-plugins` (`v0.15.51`, commit `6806285baa693aa11896f68bdb1b9d12d54ff779`, upstream `cursor/plugins`, 2027-01-02), `pstack` (MIT License, `Copyright (c) 2026 Lauren Tan`) contains a 3-skill formal-verification cluster (`create-verification-skill` / `maintain-verification-skill` are unrelated E2E feature-map skills):
- **`pstack/skills/statechart`**: Now supports **two mutually exclusive modes** selected by input extension (`.tla` via TLC vs. `.lean` via Lean 4 `v4.34.1`, with `--config` TLA+-only, `--tactics` Lean-only, and separate `--view` APIs). Its non-Lean, non-test TypeScript runtime is 28 files (~4,077 LOC). Its optional SVG renderer (`references/render.md`) references `pele@1.9.0` (MIT, `obsidianmd/pele`).
- **`pstack/skills/create-formal-verification-skill`**: Selects high-risk targets, proves checks fail on a broken code variant, records covered files + sync commit, hands TLA+ reading off to `/statechart`, and points to `/maintain-formal-verification-skill`.
- **`pstack/skills/maintain-formal-verification-skill`**: Diffs covered code since the recorded sync commit, updates verification from code (never weakening properties), re-proves the updated check can still fail, replays counterexamples, and separates *verification drift* from *product bugs* (falling back to `/create-formal-verification-skill` when no verify skill exists).
- **Lean 4 toolchain requirements:** Checking Lean 4 proofs requires native `lean` + `lake` (normally installed via **`elan`** following `lean-toolchain`). Upstream `statechart/scripts/lean/toolchain.ts` hard-pins exact `v4.34.1` and publishes `mise` fallback assets only for macOS and Linux (no Windows release asset); `SKILL.md` also notes tactic extraction does not replace a standalone `lake build` + explicit theorem/axiom check gate.

#### 4. Settled Adoption Decisions (2027-01-02)

- **Fork and adapt the 3 MIT `pstack` formal-verification skills** for downstream `ai-coding-agent-skills` adoption, incorporating `everystate`'s MIT `skills/formal-verification` trace-conformance (`everystate conform`) and `everystate test --junit` patterns:
  1. **Replace `mise`/Java/TLC with pre-installed `everystate` (MIT, pinned `v0.4.14`):** Zero Java and zero network downloads at verification time after separately authorized installation (no unpinned `npx` auto-downloads; Windows shim resolution without `shell: true`; Hermes `skills-guard` clean).
  2. **Drop `pele` completely:** Emit portable plain Mermaid `.mmd` blocks only (no extra renderer installation).
  3. **Separate Lean 4 from TLA+:** Strip Lean 4 out of the forked TLA+ `statechart` skill so TLA+ model checking and Lean 4 theorem proving stay cleanly decoupled; document Lean 4 (`elan`/`lean`/`lake`) separately as Tier 4 (optional future/separate proof-audit skill if ever needed).
  4. **Update documentation, runbooks, and optional skill bundles:** Document the 4-tier verification model (`prose` | `gherkin` | `tla+` | `lean4`), `everystate` installation, Lean 4 toolchain requirements, and opt-in formal verification workflow cleanly via reviewed Change Briefs submitted to the `ai-coding-agent-skills` delivery wiki after operator approval.

### D) Canonical Home for Salvaged Capabilities & `intent-driven` Adoption Boundaries

1. **Where salvaged capabilities live:** Canonical source belongs in **`grewety/ai-coding-agent-skills` (`skills/software-development/`)**—never vendored ad hoc per product repository and never stored inside this operational wiki:
   - Fold `schema: intent-driven` (`adr.md` + `<repo>/adr/` `Supersedes:` walk + Freeze/digest support), MADR-minimal templates, plain-Mermaid C4 guidance, and `statechart`'s reader-projection/counterexample-replay rules into **`openspec-delivery`** (`references/`) and `docs/openspec-workflow.md` (queued in [[intent-driven-adr-schema-support-01m8k0ta6123fgh24asbwhad3p]]).
   - Package **`openspec-spec-as-source`** (combining `spec-as-source`, `acceptance-test-authoring` JS/Python extractors & effective-spec composers, and `gherkin-authoring` with MIT attribution) and **`test-driven-development`** under `skills/software-development/` as opt-in packages verified through `npm test` and `skills-guard-v16` (queued in [[executable-specs-and-tdd-skills-01m8k0ta87hctr8bk7ehxv6byg]]).
2. **Which repositories adopt `schema: intent-driven` (settled operator decision, 2026-11-29):**
   - **This operational wiki (`ai-coding-agent-skills-wiki`) — No:** Stays a lightweight Dataview control plane (`briefs/` + `decisions/`). Adding OpenSpec `proposal -> specs -> design -> adr -> tasks` inside the wiki would recreate heavy two-layer ceremony.
   - **`grewety/ai-coding-agent-skills` — No (stays on `schema: spec-driven`):** Ships and tests `schema: intent-driven`, `openspec-spec-as-source`, and `test-driven-development` against isolated synthetic fixtures strictly for downstream product repositories while preserving its own lean `spec-driven` workflow and fast Node `npm test` suite.
   - **Target product/application repositories — Yes (full stack):** Adopt `schema: intent-driven` + `<repo>/adr/` + `<repo>/docs/` + opt-in `openspec-spec-as-source` + `test-driven-development` inside the product repo, coordinated externally by a Dataview operational wiki.

---
title: "Change Brief — Document Four-Tier Verification Model, Everystate TLA+ Setup, and Lean 4 Separation"
type: brief
project: ai-coding-agent-skills
slug: four-tier-verification-docs-and-runbooks
change_id: four-tier-verification-docs-and-runbooks-01mbar69dpywy6vc4c9r8wnr9p
github_issue: null
scope_paths: docs/openspec-installation.md, docs/environment-preparation.md, docs/openspec-workflow.md, docs/openspec-operator-runbook.md, docs-lab/guides/tdd-and-executable-specs.md, docs-lab/reference/supported-tools.md, docs-lab/start/overview.md, tests/documentation.test.mjs, tests/docs-site.test.mjs
scope_specs: none
lane: later
status: brief
stage: brief
priority: 40
depends_on: none
prs: []
next_action: Ready for promotion to next when prioritized; rebase against upgrade-openspec-2-5-0-prerequisites if landed first
worktree_head: null
updated: 2027-01-02
---

# Change Brief: Document Four-Tier Verification Model, `everystate` TLA+ Setup, and Lean 4 Separation

## Goal

Update `grewety/ai-coding-agent-skills` documentation, guides, and operator runbooks (**strictly docs-only — zero skill-file edits and zero bundle/plugin version bumps**) to replace vague "formal verification" wording with an explicit, risk-proportional **four-tier verification taxonomy** ordered strictly from lightest to heaviest:

1. **Tier 1 — Prose OpenSpec + unit/integration tests:** `openspec validate` structural/scenario-loss checks + standard test suite + independent review.
2. **Tier 2 — Executable Gherkin (opt-in):** `openspec-spec-as-source` + separately installed `cucumber-js` / `behave` for concrete behavioral acceptance scenarios bound 1:1 to Markdown line numbers (explicitly documenting the current all-or-nothing per-`openspec/`-root extraction contract and showing a complete OpenSpec 2.4.2 `--strict`-compatible scenario with external `**WHEN**`/`**GIVEN**` + `**THEN**` lines above the column-zero ```` ```gherkin ```` block).
3. **Tier 3 — Bounded state-space model checking — TLA+ (opt-in):** **`mattzcarey/everystate` (MIT, pinned `v0.4.14`, `2ac4793c49a5c90adf77b3951b0ef61733040488`)** as the recommended cross-platform, zero-Java TLA+ engine (separately installed via `npm install -g everystate@0.4.14`, `brew`, or `cargo`, with `npx --no-install` only at verification time; native Windows x64, macOS arm64/x64, Linux arm64/x64 + WASM fallback; TLC-compatible CLI, `-json`, `everystate test suite.json --junit report.xml`, and `everystate conform -trace run.jsonl Spec.tla`), paired with code-level counterexample replay.
4. **Tier 4 — Unbounded interactive theorem proving — Lean 4 (opt-in):** Strictly separated from TLA+ (heavier than TLA+, not an alternative to Gherkin), requiring the native Lean 4 toolchain (`elan` + `lean` + `lake` pinned via `lean-toolchain`) plus both a standalone `lake build` and an explicit theorem/permitted-axiom verification gate (since `lake build` alone does not verify axiom cleanliness).

## Origin

Follow-up from the 2027-01-02 `cursor-plugins` sync and live license/conformance audit recorded in [[references/ecosystem-inspiration-analysis]] (which disqualified `aidenybai/tla-ts` due to its custom non-OSI license clauses restricting ML/AI pipeline and commercial use, selected MIT-licensed `mattzcarey/everystate`, and established strict separation between TLA+ bounded model checking and Lean 4 theorem proving). Reviewed by Opus 5.6 High and Astra 6.3 High (2027-01-02) with all findings incorporated.

## Scope

1. **Four-tier verification taxonomy & risk-selection guides (`docs-lab/` & `docs/`):**
   - Update `docs-lab/guides/tdd-and-executable-specs.md`, `docs-lab/start/overview.md`, `docs-lab/reference/supported-tools.md`, and `docs/openspec-workflow.md` to explain when to choose each tier (`prose` → `gherkin` → `tla+` → `lean4`), clarifying that Lean 4 is heavier than TLA+ and not a substitute for Gherkin acceptance scenarios, and that Tiers 3 and 4 complement—never replace—executable code tests and are **never mandatory delivery gates**.
   - In `docs-lab/guides/tdd-and-executable-specs.md`, add a complete scenario example with external `- **WHEN**` / `- **THEN**` lines above the column-zero ```` ```gherkin ```` block (compatible with OpenSpec 2.4.2 `--strict` fence masking) and clarify that `openspec-spec-as-source` currently scans all `openspec/specs/**/spec.md` and active deltas fail-closed (no silent per-file mixing).
2. **Optional toolchain prerequisites & operator runbook updates (`docs/`):**
   - Update `docs/openspec-installation.md`, `docs/environment-preparation.md`, and `docs/openspec-operator-runbook.md` to document optional downstream prerequisites while preserving the repository's **Node 22+** baseline vs. OpenSpec 2.4.2's **Node 22.20.0+** requirement:
     - **Tier 2 (optional):** `cucumber-js` or `behave` (installed in target project).
     - **Tier 3 (optional TLA+):** `everystate@0.4.14` (MIT; separately authorized pinned install via `npm install -g everystate@0.4.14`, `brew`, or `cargo`; zero Java / zero `mise`; zero network download at verification time; no `pele`; explicitly note why `aidenybai/tla-ts` is excluded due to non-OSI license restrictions).
     - **Tier 4 (optional Lean 4):** `elan` + `lean` + `lake` (pinned via `lean-toolchain`; requires standalone `lake build` plus explicit theorem and permitted-axiom check, e.g., restricting to `propext`, `Classical.choice`, `Quot.sound` with zero `sorry`/custom axioms/unchecked native computation).
3. **Documentation regression checks:**
   - Run `node --test tests/documentation.test.mjs tests/docs-site.test.mjs` and ensure all headings, internal anchors (preserving `#four-bundles-and-nine-skills` until [[tla-formal-verification-skills-everystate-01mbar69k97ymajs9xp9e1m2bt]] updates bundles), and `README.md` headroom remain intact.

## Hard Invariants

- **Strictly documentation-only:** Zero edits under `skills/`, `.claude-plugin/`, `plugin.json`, `.codex-plugin/`, `.cursor-plugin/`, `.agents/`, `README.md`, or `openspec/specs/`; zero skill or plugin version bumps.
- **Unambiguous four-tier ordering:** Always order `prose` → `gherkin` → `tla+` → `lean4`; never imply Lean 4 is lighter than TLA+ or an alternative to Gherkin.
- **Strict optionality & zero bloat:** Tiers 2, 3, and 4 are strictly opt-in downstream tools and never a delivery gate (`openspec/specs/intent-driven-adr/spec.md` and `openspec-delivery/references/delivery-policy.md` remain satisfied without any verifier, Java, TLC, `mise`, or `pele`). Never recommend `aidenybai/tla-ts` or unpinned runtime `npx` downloads.
- **Accurate upstream attribution:** Label `everystate` conformance figures as upstream-reported with revisions/dates until locally reproduced; do not overclaim unverified 3-OS parity.
- **Sequencing:** If `upgrade-openspec-2-5-0-prerequisites-01mb99dr5hpv7npcv6xpz3dx5e` lands first on `docs/openspec-installation.md`, `docs/environment-preparation.md`, or `docs/openspec-workflow.md`, rebase cleanly before freeze/finish.

## Non-Goals

- Editing `skills/software-development/openspec-delivery/` or `skills/software-development/openspec-spec-as-source/` (handled separately if ever needed to avoid premature multi-manifest version churn).
- Forking or packaging the `pstack` TLA+ skills (owned by [[tla-formal-verification-skills-everystate-01mbar69k97ymajs9xp9e1m2bt]]).
- Implementing selective per-capability `openspec-spec-as-source` filtering, retrofitting Gherkin/TLA+/Lean onto `grewety/ai-coding-agent-skills`'s own specs, or creating a Lean 4 verification skill.

## Done Looks Like

- **Planning Acceptance:** Verified documentation-only `github_issue` bound before frozen-plan approval (`github_issue: null` at intake); frozen plan lists exact doc files/anchors touched, confirms `skip_specs: true` (no normative spec changes), and confirms zero skill/bundle bumps.
- **Execution Acceptance:**
  - All affected guides, installation docs, and runbooks clearly distinguish `prose`, `gherkin`, `TLA+` (`everystate@0.4.14`, MIT, zero-Java, pinned install), and `Lean 4` (`elan`/`lean`/`lake`, separated, standalone build + axiom check), with zero broken links or stale anchors.
  - `node --test tests/documentation.test.mjs tests/docs-site.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass cleanly, followed by independent exact-candidate review before finish readiness.

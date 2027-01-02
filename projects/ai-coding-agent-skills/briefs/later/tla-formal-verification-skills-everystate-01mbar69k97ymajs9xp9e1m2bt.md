---
title: "Change Brief — Fork and Adapt Opt-In TLA+ Formal-Verification Skills (everystate, Plain Mermaid, Lean 4 Separated)"
type: brief
project: ai-coding-agent-skills
slug: tla-formal-verification-skills-everystate
change_id: tla-formal-verification-skills-everystate-01mbar69k97ymajs9xp9e1m2bt
github_issue: null
scope_paths: skills/software-development/tla-statechart/, skills/software-development/create-tla-verification-skill/, skills/software-development/maintain-tla-verification-skill/, skills/software-development/AGENTS.md, skills/AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, scripts/AGENTS.md, scripts/build-distribution.mjs, scripts/check-skill-security.py, scripts/check-candidate.mjs, scripts/shard-weights.json, .claude-plugin/marketplace.json, .cursor-plugin/rules/openspec-skills.mdc, .windsurf/rules/openspec-skills.md, CONTRIBUTING.md, README.md, AGENTS.md, CHANGELOG.md, docs/claude-installation.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/package-installation.md, docs/harnesses.md, docs-lab/guides/tdd-and-executable-specs.md, docs-lab/help/faq.md, docs-lab/reference/skills.md, docs-lab/reference/supported-tools.md, docs-lab/start/installation.md, docs-lab/start/overview.md, docs-lab/start/quickstart.md, openspec/specs/tla-formal-verification/, openspec/specs/openspec-integration/spec.md, openspec/specs/local-skill-installation/spec.md, openspec/specs/delivery-preflight-and-parity/spec.md, tests/fixtures/tla-statechart/, tests/tla-formal-verification.test.mjs, tests/skills.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/native-installation.test.mjs, tests/local-profile-installation.test.mjs, tests/publishing.test.mjs, tests/documentation.test.mjs, tests/docs-site.test.mjs, tests/harness-manifests.mjs, tests/test-shards.mjs, tests/security_scan_test.py, tests/check-candidate.test.mjs, tests/fixture-durations.json, tests/fixture-shards.json
scope_specs: tla-formal-verification, openspec-integration, local-skill-installation, delivery-preflight-and-parity
lane: later
status: brief
stage: brief
priority: 45
depends_on: four-tier-verification-docs-and-runbooks-01mbar69dpywy6vc4c9r8wnr9p
prs: []
next_action: Ready for promotion after four-tier-verification-docs-and-runbooks-01mbar69dpywy6vc4c9r8wnr9p; rebase/recount if upgrade-openspec-2-5-0-prerequisites or modernize-candidate-guardrails ships first
worktree_head: null
updated: 2027-01-02
---

# Change Brief: Fork and Adapt Opt-In TLA+ Formal-Verification Skills (`everystate`, Plain Mermaid, Lean 4 Separated)

## Goal

Fork, adapt, and publish the three mandatory MIT-licensed TLA+ formal-verification skills from `cursor-plugins/pstack` `v0.15.51` (commit `6806285baa693aa11896f68bdb1b9d12d54ff779`, `Copyright (c) 2026 Lauren Tan`, upstream `cursor/plugins`: `statechart`, `create-formal-verification-skill`, `maintain-formal-verification-skill`) — enriched with trace-conformance (`everystate conform`) and CI suite (`everystate test --junit`) guidance from `mattzcarey/everystate` `v0.4.14` (commit `2ac4793c49a5c90adf77b3951b0ef61733040488`, `Copyright (c) 2026 Matt Carey`, MIT) — as a **dedicated opt-in marketplace bundle** `formal-verification-tla` (`1.0.0`) in `grewety/ai-coding-agent-skills`:

1. **Zero-Java, zero-`mise`, zero-runtime-download TLA+ execution via `everystate@0.4.14` (MIT):** Pre-installed `everystate` replaces `pstack`'s `mise` + `java@temurin-25` + `tla2tools.jar` auto-installer completely (no Java fallback).
2. **Plain Mermaid output only (zero `pele`):** Remove `references/render.md` and all `pele@1.9.0` instructions; emit portable `.mmd` Mermaid statecharts and Markdown `report.md` directly.
3. **Strict Lean 4 separation:** Remove `scripts/lean/` **and** all Lean imports, CLI flags (`--tactics`), and Lean branches from `statechart.mjs` and `worker.mjs` so Tier 3 TLA+ bounded model checking and Tier 4 Lean 4 theorem proving stay cleanly decoupled.
4. **Intentional I/O, security-scanner, and Windows/macOS/Linux hardening:** Adapt the 28 upstream non-Lean `.ts` runtime files (~4,077 LOC) into pure 2-space-indented Node 22+ `.mjs` modules that satisfy `scripts/check-candidate-sinks.mjs`, `scripts/recursive-cleanup-check.mjs`, `scripts/limits.json`, `tests/skills.test.mjs`, and Hermes `skills-guard` without weakening any gate.

## Origin

Operator decision (2027-01-02) following the live license/conformance audit in [[references/ecosystem-inspiration-analysis]] and independent brief reviews by **Opus 5.6 High** and **Astra 6.3 High** (2027-01-02), with all review findings incorporated:
- Upstream `mattzcarey/everystate` `CONFORMANCE.md` (inspected 2027-01-02; published `v0.4.14` at `2ac4793c49a5c90adf77b3951b0ef61733040488`, MIT) reports **33/33 byte-identical** outputs on `pstack`'s unmodified `statechart` corpus via `everystate java`, **122/122** `tlaplus/Examples` (≤5s), and **2,996/2,996** FuzzTLA agreement at `5e44822` (2026-12-10, 4 TLC crashes excluded). Independent 3-OS qualification of `everystate java` is an explicit Gate-1 proof task inside this change.
- `cursor-plugins/pstack` (`v0.15.51`, `6806285baa693aa11896f68bdb1b9d12d54ff779`, MIT) confirmed the 3-skill dependency graph (`create-formal-verification-skill` → `statechart` + `maintain-formal-verification-skill`; `maintain-formal-verification-skill` → fallback to `create-formal-verification-skill`; `create-verification-skill` / `maintain-verification-skill` are unrelated E2E skills and excluded).

## Scope

### 0. Mandatory Gate-1 Proof Task (Before Full Runtime Port)
- Qualify pinned `everystate@0.4.14` (`everystate java` interface) across **Linux, macOS, and Windows** against every entry point `pstack/skills/statechart/scripts/run.ts:285-330,358-378,434-445` relies on:
  - `tla2sany.xml.XMLExporter`, `tla2sany.SANY`, and `tlc2.TLC` invocations;
  - `-tool` framing, `-dump dot,actionlabels`, `-workers 1`, `-fp 0`, module lookup, generated `.cfg` / `CONSTRAINT` bounded reruns, and TLC exit codes (`0`, `11`, `12`, `13`, `150`, `151`);
  - Clarify whether `everystate`'s WASM fallback supports `everystate java` or if the prebuilt native binary is required.
- **Stop condition:** If any required `everystate java` entry point fails on any target OS, halt and report a Decision Card before proceeding with the runtime port.

### 1. Three Opt-In Packages under `skills/software-development/`
All three skills carry `version: 1.0.0`, `disable-model-invocation: true`, and `<= 60`-character descriptions ending in `.` (`tests/skills.test.mjs:105-125`), plus complete `references/LICENSE.md` containing verbatim MIT texts (`Copyright (c) 2026 Lauren Tan` and, where adapted, `Copyright (c) 2026 Matt Carey`), upstream repo URLs, exact commit/tag pins (`6806285baa693aa11896f68bdb1b9d12d54ff779` / `v0.15.51`; `2ac4793c49a5c90adf77b3951b0ef61733040488` / `v0.4.14`), source-path map, and adaptation summary:

- **`skills/software-development/tla-statechart/`** (`description: "Check TLA+ models with everystate and draw Mermaid charts."` — 58 chars):
  - **TLA+-only pure `.mjs` adaptation** of the 28 upstream non-Lean `.ts` files (~4,077 LOC; well within `defaultPackageFileMax: 50`, `defaultScriptMaxBytes: 54,999`, `skillMdMaxBytes: 24,000`). Delete `lean/`, remove all Lean imports/flags/branches from `statechart.mjs` and `worker.mjs`, remove `references/render.md` / `pele`, and remove the POSIX-only shell wrapper in favor of import-safe `scripts/statechart.mjs`.
  - **Strict zero-Java, zero-download `everystate` resolver:**
    1. Validated absolute executable path from `EVERYSTATE` env var;
    2. Else project-local installed `everystate`;
    3. Else globally installed `everystate` on `PATH`.
    - Launch with argument arrays only (**never `shell: true`**). On Windows, resolve npm `.cmd` shims to their underlying JS/native entrypoint (running JS with `process.execPath`, following the repo's `runWindowsTool` pattern in a self-contained helper) rather than spawning `.cmd` directly.
    - Reject unsupported shims, invalid overrides, and missing binaries with an actionable pinned setup diagnostic (`npm install -g everystate@0.4.14`; never auto-download at runtime; never fall back to `JAVA`/`TLA2TOOLS`).
  - **Intentional I/O, cleanup & scanner-safe rewrite (not a mechanical port):**
    - Replace all 5 upstream dynamic-path `openSync` sites (`run.ts:44,108,162`; `worker.ts:30,48`) with `O_RDONLY | O_NOFOLLOW` guarded reads, stream-piped child stdout/stderr (no dynamic write fds), and safe exclusive-create output writes so `scripts/check-candidate-sinks.mjs` passes unmodified.
    - Add bounded `maxRetries` / `retryDelay` to all recursive cleanup calls (`statechart.ts:225-226`, `janitor.ts:13`, `run.ts:498`) so `scripts/recursive-cleanup-check.mjs` passes unmodified.
    - Replace `charCodeAt`/`String.fromCharCode` patterns flagged as `js_char_code` by Hermes `skills-guard` (`frontends/value.ts` 10×, `backends/mermaid.ts` 3×, `frontends/marks.ts` 1×) with clean Unicode-safe codepoint/regex/lookup logic preserving identical output.
    - Never write unpinned `npm install -g everystate` in `SKILL.md` / references (pin `everystate@0.4.14` to avoid `unpinned_npm_install`).
  - **Explicit `--view` trust contract (`worker.ts:22,41`):**
    - Prefer declarative JSON view projection files (supporting `title`, `colors`, and state/step/group mapping) by default. If executable JS `--view` modules are retained, require an explicit `--view` path (zero implicit discovery), document that JS views execute with full local Node privileges and must only come from trusted, reviewed project code (never unreviewed external contributions), and test that rejected/invalid views cannot execute or mutate the repository.
  - **Worker lifecycle & output safety:**
    - Require explicit `--out DIR` outside the canonical input tree; reject symlinks and Windows junctions across output ancestry; handle pre-existing empty `--out` directories cleanly on Windows; emit zero partial output on operational failure (exit `2`); decide and document `tlc.out`/`tlc-*.out` diagnostic retention; test worker startup errors, timeouts, Windows `taskkill` + `windowsHide` tree cleanup, and POSIX-only `SIGTERM` (`143`) handling.

- **`skills/software-development/create-tla-verification-skill/`** (`description: "Create a project-local TLA+ check using everystate."` — 51 chars):
  - Adapted from `pstack/skills/create-formal-verification-skill` + MIT `everystate/skills/formal-verification`.
  - Guides target selection (races, retries, timeouts, locks/leases, guarded workflows), TLA+ modeling with `everystate@0.4.14`, mandatory broken-variant proof, project-local verify-skill generation (covered files + sync commit), `/tla-statechart` Mermaid handoff, `everystate test suite.json --junit report.xml` CI suites, and `everystate conform -trace run.jsonl Spec.tla` trace conformance (defining how inconclusive traces, malformed traces, exploration bounds, and unchecked temporal properties are reported).
  - Points explicitly to Tier 4 Lean 4 docs when an unbounded proof is genuinely needed; honors `openspec-delivery` Driver-only Git and `tasks.md` custody.

- **`skills/software-development/maintain-tla-verification-skill/`** (`description: "Audit and update TLA+ checks after code changes."` — 48 chars):
  - Adapted from `pstack/skills/maintain-formal-verification-skill`.
  - Audits git diffs on covered files since sync commit (including moved/renamed functions and new writers to guarded state), updates models strictly from code (never weakening properties), re-proves the updated check can still fail on a synthetic break, replays counterexamples against real code, pairs with `everystate conform` CI drift checks, and classifies outcomes (`in sync`, `updated`, `bug`, `blocked`).
  - Falls back to `/create-tla-verification-skill`; respects `openspec-delivery` Driver custody (never edits product code without authorization; keeps verification updates separate from product fixes).

### 2. Hermes Parity Adapter Extension & Distribution Wiring
- **Narrow additive-package parity extension (`scripts/check-skill-security.py`, `scripts/check-candidate.mjs`):**
  - Keep upstream Hermes scanner (`skills-guard`) and strict release-gate visibility completely unchanged.
  - Extend `scan_parity()` so an explicit allowlist of declared newly added packages (here the 3 new TLA+ skills) is permitted during the 9 → 12 transition **only if** every existing package maintains exact finding-by-finding parity (zero new findings), every removed/renamed/undeclared package still hard-fails, and each declared addition achieves a `safe` verdict, allowed community installation, and zero High/Critical findings (targeting 0 findings overall, with any unavoidable Medium requiring explicit written disposition).
  - Add regression tests in `tests/security_scan_test.py` and `tests/check-candidate.test.mjs`.
- **Dedicated opt-in bundle `formal-verification-tla` `1.0.0`:**
  - Add `formal-verification-tla` (`1.0.0`) to `.claude-plugin/marketplace.json` and wire `expectedBundleSkills`, `bundleScope`, and `optional` download labels in `scripts/build-distribution.mjs:21-33,283-287` (total canonical packages: `9 → 12`, total plugin bundles: `4 → 5`, total distribution ZIPs in `tests/docs-site.test.mjs`: `14 → 18`).
  - Add bundle version test pin and companion entry in root `AGENTS.md`.
- **Synchronized companions, manifests, OpenSpec deltas & docs:**
  - Update `CONTRIBUTING.md`, `scripts/AGENTS.md`, `skills/AGENTS.md`, `skills/software-development/AGENTS.md`, `skills/autonomous-ai-agents/AGENTS.md`, `AGENTS.md`, `README.md` (strictly keeping `README.md <= 16,000 B` by tightening catalog prose and linking to detailed guides), `CHANGELOG.md`, `.cursor-plugin/rules/openspec-skills.mdc`, `.windsurf/rules/openspec-skills.md`, `docs/{claude-installation,delivery-operations,environment-preparation,openspec-installation,openspec-workflow,package-installation,harnesses}.md`, and `docs-lab/{guides/tdd-and-executable-specs,help/faq,reference/skills,reference/supported-tools,start/installation,start/overview,start/quickstart}.md` (updating `#four-bundles-and-nine-skills` heading and cross-links atomically).
  - Author OpenSpec deltas for `tla-formal-verification`, `openspec-integration`, `local-skill-installation`, and `delivery-preflight-and-parity` (leaving historical `openspec/specs/macos-qualification/spec.md:92` untouched).
  - Register `tests/tla-formal-verification.test.mjs` in `scripts/shard-weights.json` (`win32` and `darwin` entries) and `tests/test-shards.mjs` (plus `tests/fixture-durations.json` / `tests/fixture-shards.json` if calibrated).

### 3. Tests & Fixtures
- Keep a compact, MIT-attributed fixture corpus under `tests/fixtures/tla-statechart/` (outside published packages so ZIPs stay lean).
- `tests/tla-formal-verification.test.mjs`:
  - Offline synthetic fixtures covering SANY XML, TLC `-tool`, DOT graph export, flat/nested/regions Mermaid output, `breaks`/`mayBreak`, shortest bug paths, `CHECK_DEADLOCK`, `CONSTRAINT` bounded reruns, `"Rules not checked"`, Lean flag/input rejection, zero Lean imports, `--view` trust rejection, symlink/junction/overlap rejection, spaces/Unicode paths, Windows `.cmd` shim resolution, missing/invalid `EVERYSTATE` diagnostics, worker cancellation/timeout/cleanup, and MIT `references/LICENSE.md` presence in individual and bundle ZIPs.
  - Optional gated live `everystate@0.4.14` integration test (explicit skip reason when binary is absent in offline CI, matching `AGENTS.md`).

## Hard Invariants

- **Strict license & provenance compliance:** Complete MIT texts for `pstack` (`Copyright (c) 2026 Lauren Tan`, `6806285baa693aa11896f68bdb1b9d12d54ff779`) and `everystate` (`Copyright (c) 2026 Matt Carey`, `2ac4793c49a5c90adf77b3951b0ef61733040488`) inside each package's `references/LICENSE.md` and `tests/fixtures/tla-statechart/`. Zero code or guidance from `aidenybai/tla-ts`.
- **Zero Java, zero `mise`, zero `pele`, zero Lean 4, zero runtime downloads:** No `JAVA`/`TLA2TOOLS` fallback, no `mise`, no `pele`, no Lean 4 code/flags/imports, and no unpinned `npx` auto-downloads at runtime.
- **Zero impact on existing bundles or repo specs:** Existing 4 bundles (`openspec-development`, `autonomous-orchestration`, `delivery-operations`, `intent-driven-testing`) keep exact membership and opt-in behavior; `grewety/ai-coding-agent-skills`'s own `openspec/` specs and offline `npm test` remain independent of `everystate`.
- **No weakened gates:** Preserve `check-candidate-sinks.mjs`, `recursive-cleanup-check.mjs`, Hermes scanner rules, `README.md <= 16,000 B`, and strict publication readiness visibility unchanged.
- **Driver-only custody:** All three skills preserve `openspec-delivery` single-writer Git and native `tasks.md` boundaries.
- **Sequencing:** Rebase and recount if `upgrade-openspec-2-5-0-prerequisites-01mb99dr5hpv7npcv6xpz3dx5e` or `modernize-candidate-guardrails-and-modularity-caps-01mb844gja5qkre9c7g5cxy4r7` lands first.

## Non-Goals

- Implementing a Lean 4 theorem-proving skill (kept strictly separate as Tier 4).
- Bundling `everystate` binaries or WASM blobs inside `ai-coding-agent-skills` ZIPs.
- Adopting `pstack`'s `create-verification-skill` / `maintain-verification-skill` E2E skills or `pele` SVG rendering.
- Modifying the upstream Hermes scanner or weakening baseline strict publication blocks on existing packages.

## Done Looks Like

- **Planning Acceptance:**
  - Verified `github_issue` bound before frozen-plan approval (`github_issue: null` at intake).
  - Gate-1 `everystate@0.4.14` compatibility proof across Linux, macOS, and Windows is planned as the first gating step; frozen OpenSpec plan specifies exact package layouts, compliant frontmatter, MIT provenance, `--view` trust contract, `formal-verification-tla` `1.0.0` bundle wiring, additive parity contract, and OpenSpec deltas across all four `scope_specs`.
- **Execution Acceptance:**
  - Gate-1 `everystate@0.4.14` proof passes on Linux, macOS, and Windows (or escalates cleanly if blocked).
  - `tests/tla-formal-verification.test.mjs`, `tests/security_scan_test.py`, `tests/check-candidate.test.mjs`, `tests/harness-manifests.mjs`, `tests/docs-site.test.mjs`, full sharded `npm test`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build` (12 skills, 5 bundles, 18 ZIPs), `npm run check:candidate -- --base origin/main --json`, Hermes additive parity (existing 9 unchanged, 3 new packages `safe` with zero High/Critical/refusals; strict publication visibility preserved), local `opengrep`/SAST scan, and independent exact-candidate review all pass cleanly across Linux, macOS, and Windows.

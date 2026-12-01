---
title: Change Brief — 3-Role Direct-Driver Consolidation, propose-to-finish-ready Default, Deterministic $0 Closure & Cap Headroom
type: brief
project: ai-coding-agent-skills
slug: direct-driver-autopilot-zero-cost-closure-and-headroom
change_id: direct-driver-autopilot-zero-cost-closure-and-headroom-01m8pnzyp4eag523gd89mnyt4n
github_issue: null
lane: next
status: brief
depends_on: autopilot-direct-custody-and-pr-shift-left-01m8nema6ank17t6e64azwtd3c
scope_paths: AGENTS.md, README.md, .claude-plugin/marketplace.json, skills/software-development/AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, skills/software-development/openspec-delivery, skills/autonomous-ai-agents/autonomous-implementation-review, skills/delivery-operations, scripts, docs, openspec/specs, tests
scope_specs: openspec-integration, lossless-closeout-evidence, contained-independent-review, delivery-preflight-and-parity, exclusive-worker-runtime, release-train-supervision
updated: 2026-12-01
---

# Change Brief: 3-Role Direct-Driver Consolidation, `propose-to-finish-ready` Default, Deterministic `$0` Closure & Cap Headroom

## Goal

Drive routine feature delivery down to **strictly 1 operator touch (`finish`)** and **1 continuous local Driver turn (`propose -> finish-ready`)** while preserving Stage 2 multi-change compatibility ([[multi-change-supervisor-dispatch-01m8ffwy0027aspc38bxsfzk4j]]): consolidate the misleading 4-role `"Orchestrator vs. Implementer"` wording into the canonical **3-role Release Train model (`Operator -> Supervisor -> Driver + Independent Reviewer`)**, switch this repository to `openspec-proposal: propose-to-finish-ready` with an implicit companion-file allowlist for mandatory version/DOX sync files, replace paid LLM review packets on 100% record-only archive closures with deterministic `$0` `change-guard.mjs receipt` + `relocatedPlan` verification, and restore `>= 10 KB` of byte-cap headroom on core scripts and specs currently sitting at `99.9%` capacity. **Fail-closed alternative:** reject any closure commit that alters a single non-archive byte without independent code review, reject any edit outside declared `Goal Contract.scope` + verified mechanical version/DOX companions, keep `separate(worktree, reviewerWorkspace)` mandatory for all planning/candidate/PR-fix reviews, and preserve `openspec-worker-runtime: exclusive` (`run-implementer.mjs`) as an opt-in sub-worker mode.

## Empirical Motivation (`#110` & `#114` Session Telemetry)

1. **Misleading `"Orchestrator vs. Implementer"` Contract Wording (`+1` TUI Stall on `#114`):**
   - Root `AGENTS.md` and `openspec-delivery` still state *"the orchestrator owns planning/Git/tasks, qualified implementers own source/test/implementation-documentation edits"*, a leftover from pre-Release-Train single-chat sessions. Because the Herdr/Orca **Driver** is already an isolated worktree coding agent, `#114` paused mid-run (`[ . ] Action Required`) to ask whether orchestrator direct-edit was authorized.
   - Stage 2 parallel dispatch ([[multi-change-supervisor-dispatch-01m8ffwy0027aspc38bxsfzk4j]]) fans out **across Drivers** (`Driver A` in `$WT_A` + `Driver B` in `$WT_B` via `overlap-check`), not via nested single-change `run-implementer.mjs` children—so making `Driver == Implementer` canonical eliminates nested `CODEX_HOME` slot contention.
2. **Unnecessary Phase 1→2 Handoff & Mechanical Companion Scope Interrupts (`+1` Operator Card + `~8m` Roundtrip on `#114`):**
   - Root `AGENTS.md` still selects `openspec-proposal: propose-to-freeze` instead of `propose-to-finish-ready` (shipped in [[low-touch-ledger-and-rebase-hardening-01m8hrnp177pxdch1rj6zchnj9]]), forcing an extra Driver stop and Supervisor relay at Freeze.
   - Pre-spec briefs touching `skills/**` paused before `propose` whenever `.claude-plugin/marketplace.json`, `README.md`, or `AGENTS.md` were omitted from `scope_paths`, even though `AGENTS.md` and `tests/claude-packaging.test.mjs` mechanically require updating them on every bundled skill bump.
3. **Redundant Paid LLM Review on Cryptographically Verified Record-Only Closures (`+1` LLM Call + `~10m`):**
   - Once [[autopilot-direct-custody-and-pr-shift-left-01m8nema6ank17t6e64azwtd3c]] (`#114`) ships `schemaVersion: 2` direct-edit custody, an archive closure commit contains **zero code, test, or spec prose changes**—only byte-identical `git mv` of already-reviewed planning files (`relocatedPlan`) plus machine-sealed `evidence/receipt.json` verified offline by `change-guard.mjs receipt`. Paying an LLM reviewer to re-read immutable hashes adds latency and failure modes without adding security.
4. **Core Files at `99.9%` of Hard Byte Caps (`delivery-cli.mjs` `65,533/65,536`B; `openspec-integration/spec.md` `63,487/63,488`B):**
   - Four core scripts (`delivery-cli.mjs`, `review-inputs.mjs`, `change-guard.mjs`, `protected-finish.mjs`) and `openspec/specs/openspec-integration/spec.md` (`1` byte of headroom!) force brittle byte-golfing and extra PR roundtrips on every change.

## Scope

1. **Canonical Role Naming Alignment (`Operator`, `Supervisor`, `Driver`, `Independent Reviewer`) — Eliminating `"Orchestrator"` / `"Director"` / `"Implementer"` Drift:**
   - Replace ambiguous `"orchestrator"` / `"director"` / standalone `"implementer"` prose across root `AGENTS.md`, child `skills/*/AGENTS.md`, `openspec-delivery` (`SKILL.md` + `references/`), `autonomous-implementation-review` (`SKILL.md` + `references/`), `delivery-operations` (`SKILL.md` + `templates/`), and `docs/{openspec-workflow,openspec-operator-runbook,configurable-backends,worker-runtime,delivery-operations}.md` with one unambiguous vocabulary shared with the delivery wiki (`GLOSSARY.md`):
     - **Operator:** Human decision-maker.
     - **Supervisor:** Optional external Release-Train control-plane session reconciling wiki/GitHub state and monitoring Driver panes (never called `"orchestrator"` or `"director"`).
     - **Driver:** The isolated worktree coding agent that directly authors OpenSpec plans, code/test/doc edits, gate runs, `tasks.md` updates, local Git commits, and authorized `finish` steps whenever `openspec-worker-runtime: exclusive` is not enabled (retiring `"orchestrator"` / `"director"` / `"implementer"` synonyms in prose, while keeping legacy serialized JSON keys such as `implementerSession` or script filename `run-implementer.mjs` backward-compatible for historical receipt replay).
     - **Independent Reviewer:** Fresh, read-only, separate-workspace reviewer session (`review-candidate.mjs`).
   - Reframe `run-implementer.mjs` (`openspec-worker-runtime: exclusive`) explicitly as an **opt-in Sub-Worker** isolation / disjoint parallel fan-out tool ([[agy-implementer-qualification-01m8gvt1jgb0hjps603gqzqfcn]]), keeping Stage 2 multi-Driver dispatch ([[multi-change-supervisor-dispatch-01m8ffwy0027aspc38bxsfzk4j]]) clean and slot-conflict-free.
2. **Adopt `propose-to-finish-ready` in Root `AGENTS.md`, `$30.00` Ceiling Alignment & Mechanical Companion Allowlist (`openspec-delivery` + `autonomous-implementation-review`):**
   - Switch root `AGENTS.md` from `<!-- openspec-proposal: propose-to-freeze -->` to `<!-- openspec-proposal: propose-to-finish-ready -->`, default Frozen-Plan approval records to `contentDigest` binding (rather than legacy parent-SHA-bound `planDigest`, which invalidates approval whenever a parallel train rebases onto a newer `origin/main` as observed on `#118`), align `low-touch-policy.mjs`'s default review ceiling (`$25 -> $30`, `maxReviews: 12` / `maxPackets: 10` so multi-group changes never stall on a `5`-packet limit as observed on `#126`) with `PROJECT.md`, and reject/flag private absolute host paths in `gate-capture.mjs` command arrays up front so `schemaVersion: 2` `receipt.json` never needs a Phase 3 evidence refresh (`#127`).
   - In `review-candidate.mjs --mode approach` (`charter-v1` prompt and receipt validator): treat read-only sandbox inability to execute shell commands or rehash external files as `containment-boundary` (never `packet-gap` / `repair-packet`), preventing the 2–3 extra approach-review retries observed on `#116`.
   - In `sealBrief` / `delivery-preflight.mjs` / `delivery-policy.mjs`: allow repository-declared mechanical companion files (`.claude-plugin/marketplace.json`, `README.md`, root/child `AGENTS.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, and `docs/{openspec-installation,claude-installation,claude-reviewer,worker-runtime,openspec-workflow,delivery-operations}.md` version/count rows when `skills/**` is in `scope`) without triggering a pre-propose or Phase 2 scope-drift interrupt (eliminating the pre-propose and mid-Phase-2 pauses observed on `#118` and `#119`), and teach Phase 1 planning preflight to scan `tests/` for exact package-version / file-inventory assertions on modified `skills/**` packages before Freeze, while still failing closed on any undeclared product script, reference, or test directory.
3. **Deterministic `$0` Record-Only Closure & Public-Repository `protected-finish` Auto-Detection (`protected-finish.mjs` / `change-guard.mjs`):**
   - Allow `schemaVersion: 2` `protected-finish` and `replayDirectEditCustody` / `change-guard.mjs receipt` to accept a **deterministic `$0` closure proof** (verified `relocatedPlan` byte-identical `git mv` + `change-guard.mjs receipt` exact hash/lineage/merge readback + passing closure gates) without launching a paid LLM closure review packet whenever the closure diff touches zero paths outside the dated archive directory (`openspec/changes/archive/YYYY-MM-DD-<change>/`). Require full independent code review if any path outside that dated archive directory changes.
   - When `gh api repos/<owner>/<repo>` confirms `"private": false` and operator `finish` authority is present, treat public GitHub Actions and configured check apps (`Aikido Security`) as standing zero-cost public triggers without failing on personal-account `HTTP 403 /user/installations` or `HTTP 404` billing endpoints (`#107`/`#110`/`#114`/`#118`), and allow `finish-readiness` / `replayDirectEditCustody` to carry a verified candidate review across a clean rebase onto `origin/main` (required by strict up-to-date branch rulesets during parallel trains) whenever `git range-diff` + exact disposable candidate gates prove zero code-hunk changes outside mechanical companion union-merges (`<= 1` targeted delta packet if a companion hunk changed, `$0` if patch-identical).
4. **Script & Spec Byte-Cap Headroom Restoration (`>= 10 KB` Free on Core Files):**
   - Refactor `openspec/specs/openspec-integration/spec.md` (`63,487`B) by splitting cohesive sub-domains (such as `openspec-planning-and-freeze` / `openspec-protected-finish`) into dedicated `openspec/specs/<capability>/spec.md` files (preserving 100% of active normative requirements and scenarios while bringing every `spec.md <= 45,000` bytes).
   - Extract/consolidate verbose helper blocks from `delivery-cli.mjs` (`65,533`B), `change-guard.mjs` (`65,229`B), `review-inputs.mjs` (`65,250`B), and `protected-finish.mjs` (`64,472`B) into roomy existing sibling modules (`finish-readiness.mjs`, `delivery-preflight.mjs`, `pr-fix-lineage.mjs`, `operator-records.mjs`, `review-preflight.mjs`) so every script sits `<= 55,000` bytes (`>= 10 KB` headroom) and every skill package remains `<= 50` files.
5. **Tests & Synchronized Versions/Documentation:**
   - Add positive and negative unit tests covering Direct-Driver default execution (no spurious implementer-route block), `propose-to-finish-ready` end-to-end auto-continuation + companion allowlist vs. unauthorized scope-drift rejection, deterministic `$0` record-only closure acceptance vs. non-record-only diff rejection, and `<= 55,000`B / `<= 45,000`B headroom regression checks on refactored core files.
   - Bump affected skill/plugin versions (`1.15.0` / `0.30.0` / `1.20.0` or next patch) and synchronize all guides and packaging assertions.

## Hard Invariants

- Never weaken `separate(worktree, reviewerWorkspace)` independence, exact-SHA candidate/gate/review/merge custody, or `Goal Contract.scope` path enforcement.
- Deterministic `$0` closure applies **exclusively** to diffs confined 100% to `openspec/changes/<change> -> openspec/changes/archive/YYYY-MM-DD-<change>` (`relocatedPlan` byte-identical + `evidence/receipt.json`); any non-archive file diff fails closed and requires independent code review.
- Keep all skill packages `<= 50` files, all scripts `<= 65,536` bytes (`<= 55,000`B target on refactored core scripts), all `openspec/specs/*/spec.md <= 63,488` bytes (`<= 45,000`B target), and both `low-touch-policy.mjs` copies byte-identical.
- Preserve existing archived `schemaVersion: 1` and `schemaVersion: 2` receipt replay compatibility and opt-in `openspec-worker-runtime: exclusive` support.

## Non-Goals

- Unattended remote `git push` or PR merge without explicit operator `finish` authorization.
- Removing `run-implementer.mjs` (retained as opt-in sub-worker / parallel fan-out tooling).

## Done Looks Like

- A new brief on `ai-coding-agent-skills` runs from Dispatch to verified `finish-ready` in **1 continuous Driver turn** (`0` intermediate operator touches, `0` Freeze relay pauses, `0` nested-implementer prompts) and closes out after operator `finish` with `$0` deterministic record-only closure verification.
- Every script in `skills/**` has `>= 10 KB` of byte headroom (`<= 55,000`B) and every `openspec/specs/*/spec.md` is `<= 45,000`B with 100% preserved requirements.
- All 6 repository gates and detached Direct-CLI candidate review pass with `0` findings and `0` waivers.

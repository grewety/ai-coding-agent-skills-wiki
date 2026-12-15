---
title: Change Brief — Per-Project Parallelism & Conflict-Resolution Playbook Framework
type: brief
project: wiki
slug: parallel-skill-isolation-and-public-finish
change_id: parallel-skill-isolation-and-public-finish-01m8pt5xwp8nmk05pq1azz3zzc
github_issue: null
lane: shipped
status: shipped
stage: finish-ready
worktree_head: 1ee153e625b6da34e9a2070f572950b76718d0b0
next_action: "Finish-ready at 1ee153e (8 files, 18/18 tests pass, wiki-check --strict ok); awaiting operator ship authorization alongside #116/#118"
scope_paths: scripts/wiki.mjs, scripts/lib.mjs, scripts/wiki-check.mjs, scripts/wiki.test.mjs, concepts/release-train-framework.md, runbooks/supervisor-dispatch.md, projects/ai-coding-agent-skills/PROJECT.md, projects/wiki/PROJECT.md
updated: 2026-11-30
shipped_date: 2026-11-30
shipped_commit: 1ee153e
receipt_sha256: none
summary: Added Per-Project Parallelism and Conflict-Resolution Playbook Framework (PROJECT.md parallel_companions + smart overlap-check)
---

# Change Brief: Per-Project Parallelism & Conflict-Resolution Playbook Framework

## Goal

Establish a general, reusable **Per-Project Parallelism & Conflict-Resolution Playbook Framework** inside this operator wiki (`projects/<name>/PROJECT.md`, `scripts/wiki.mjs overlap-check`, and `runbooks/supervisor-dispatch.md`)—adaptable to every heterogeneous repository managed by the vault—so current and future AI agents (`Supervisor` and `Driver`) have a structured, deterministic place to declare parallel-safe vs. shared-companion paths, accumulate verified conflict-resolution and rebase recipes per project, and pre-configure repository `finish`/check profiles without hardcoding single-repo rules into the control plane. **Fail-closed alternative:** keep `overlap-check` failing closed on any overlapping exclusive code/spec prefix or unverified shared file that lacks an explicit conflict-resolution recipe in `projects/<name>/PROJECT.md`, and require operator promotion (`observation -> PROJECT.md` or `runbooks/pitfalls.md`) before newly observed conflict rules relax `overlap-check`.

## Motivation (Why a General Multi-Project Framework)

1. **Every Managed Project Has Distinct Shared Hotspots:**
   - In `ai-coding-agent-skills`, concurrent changes touching disjoint skills collide on shared catalog/manifest files (`.claude-plugin/marketplace.json`, `README.md` catalog tables, version-pin assertions). In other repositories managed by this wiki (monorepos, Rust/Python/TypeScript services, OpenAPI specs), concurrent `Driver`s collide on lockfiles (`Cargo.lock`, `pnpm-lock.yaml`), barrel exports, migration sequences, or generated schemas.
   - Without a project-scoped framework, `overlap-check` either blocks *all* parallel work (`28/28` pairwise conflicts when shared manifests are listed) or forces ad-hoc per-session workarounds that the next AI agent forgets.
2. **No Structured Home for Project-Specific Conflict-Resolution Recipes:**
   - `runbooks/pitfalls.md` holds *universal* control-plane rules, while `<product-repo>/AGENTS.md` holds single-change build/test contracts—leaving no standardized, machine-readable place per managed project (`projects/<name>/PROJECT.md`) where AI agents look up *how to partition parallel briefs* and *how the second-to-merge `Driver` deterministically resolves rebase conflicts on known shared files*.
3. **False-Positive Blockers in `overlap-check` & Repeated `finish` Discovery:**
   - `wiki.mjs overlap-check` currently treats informational `## Origin` / `## Sources` wikilinks as `[unmet_prerequisite]` blockers and rejects external-runner / clean-host qualification briefs (`scope_paths: none`) as `[unknown_scope]`.
   - Repository publication traits (e.g., `public` repo zero-cost CI triggers vs. `private` billing-gated workflows, optional `SKIPPED` check runs, and local shift-left SAST commands) are rediscovered by trial-and-error during `finish` unless declared in the project's profile.

## Architecture: The 3-Part Project Concurrency & Conflict Framework

### 1. Standardized `PROJECT.md` Concurrency & Conflict Schema (`projects/<name>/PROJECT.md`)
Extend each managed project's `PROJECT.md` (loaded automatically at Supervisor startup Step 4) with machine-parseable frontmatter keys + a structured **`## Parallelism & Conflict Playbook`** section:

- **Frontmatter Concurrency Keys (Parsed by `wiki.mjs` & Validated by `wiki-check.mjs`):**
  - `parallel_companions`: comma-separated repo-relative paths/globs of shared mechanical or regenerable files (e.g. `.claude-plugin/marketplace.json, README.md` or `pnpm-lock.yaml`) that may appear in 2+ concurrent briefs **only** when their primary exclusive paths/specs are disjoint **and** a matching resolution entry exists in `## Parallelism & Conflict Playbook`.
  - `repo_visibility`: `public | private | local` (informing `Supervisor` `finish` dispatch whether standing public CI/check triggers apply without org/billing API probes).
  - `optional_checks`: comma-separated check names where `SKIPPED`/`NEUTRAL` is acceptable on clean test-only or record-only PRs.
- **`## Parallelism & Conflict Playbook` Table / Entries (Agent-Readable Recipes):**
  Each known conflict hotspot in `<project>` records four fields:
  1. **Hotspot Path / Pattern** (e.g., `.claude-plugin/marketplace.json`, `openspec/specs/<shared>`, lockfiles, version tables)
  2. **Collision Trigger** (when two concurrent `Driver` branches collide on rebase)
  3. **Deterministic Resolution Recipe** (exact rebase strategy: e.g., take `origin/main` base + re-apply local skill entry / run `<regenerate-cmd>`, union-merge additive table rows sorted by key, or sequence via `depends_on` when semantic merge is unsafe)
  4. **Post-Rebase Verification Gate** (exact command proving the resolved merge is valid before `git push`)

### 2. Upgrade `scripts/wiki.mjs overlap-check` & `supervisor-dispatch.md`
- ** Companion-Aware `overlap-check`:**
  - Hard-fail (`exit 1`) on overlapping **exclusive** `scope_paths` or `scope_specs`, or on `depends_on` / `## Dependencies` prerequisites.
  - Ignore informational `## Origin`, `## Sources`, and `## See Also` cross-references when computing `[unmet_prerequisite]`.
  - Accept explicit `scope_paths: none` for external-host / read-only qualification briefs (e.g. clean-host runner checks).
  - When two briefs overlap **only** on paths declared in `projects/<name>/PROJECT.md`'s `parallel_companions`, exit `0` with an explicit advisory (`overlap-check ok — shared parallel_companions: <paths>; apply PROJECT.md Rebase Recipe on second finish`) so the `Supervisor` injects that project's exact conflict-resolution recipe into the second `Driver`'s `finish` instructions!
- **Validation (`wiki-check.mjs --strict`):**
  - Verify that every path listed in `parallel_companions` in `projects/<name>/PROJECT.md` is documented in that file's `## Parallelism & Conflict Playbook` (preventing unguarded shared-path exemptions).

### 3. Governance-Safe Agent Learning Loop (Storing Future Insights)
- **Capture (`status: observation`):** Whenever a `Supervisor` or `Driver` encounters a new merge/rebase collision, `overlap-check` false positive, or repo-specific CI/SAST quirk during parallel delivery on `projects/<name>`, it records a lightweight observation brief (`status: observation` in `projects/wiki/briefs/later/` or `projects/<name>/briefs/later/`) capturing `project`, `hotspot`, `collision`, and `verified_resolution` (and may also `retain` tactical debugging context in tools-only Hindsight `/mcp/<repo-slug>/` when enabled).
- **Promote (Operator-Approved):** On a Decision Card, project-specific conflict recipes promote into `projects/<name>/PROJECT.md` (`## Parallelism & Conflict Playbook`), while universal cross-project rules promote into `runbooks/pitfalls.md` or `runbooks/supervisor-dispatch.md`—preserving the standing rule against silent, unreviewed policy self-mutation.
- **Downstream Propagate (`wiki-delivery-sync` & Target Repo Tooling):** Carry the `PROJECT.md` Parallelism & Conflict Playbook template and upgraded `overlap-check` into `wiki-delivery-sync` (`init`, `project-add`, `upgrade`), and pair repo-side generator improvements (such as single-source skill catalog derivation or public-repo `protected-finish` auto-detection in `ai-coding-agent-skills`) as clean target-repo briefs when needed.

## Initial Seed Profiles Included in Scope

1. **`projects/ai-coding-agent-skills/PROJECT.md`:** Seed `parallel_companions`, `repo_visibility: public`, `optional_checks: Aikido Security: Deep Review`, and concrete conflict-resolution recipes for `.claude-plugin/marketplace.json`, `README.md` / `AGENTS.md` skill version tables, `low-touch-policy.mjs` dual-copy parity, and standalone-`.git` pre-PR `opengrep` SAST scanning.
2. **`projects/wiki/PROJECT.md`:** Seed conflict-resolution rules for directory-lane brief moves (`briefs/{now,next,later,shipped}`), numbered `runbooks/pitfalls.md` append collisions, and adapter index parity (`runbooks/adapters/README.md`).

## Hard Invariants

- Never exempt overlapping product source, capability spec, or unit-test prefixes unless explicitly listed in `parallel_companions` **with** a documented deterministic resolution recipe and verification gate in `projects/<name>/PROJECT.md`.
- Never allow agents to silently rewrite `PROJECT.md` or `runbooks/` mid-run without operator promotion.
- Zero third-party dependencies in `scripts/` (Node >= 20 built-ins only) and 100% public-repo hygiene (`node scripts/wiki-check.mjs --strict`).

## Done Looks Like

- `projects/<name>/PROJECT.md`, `concepts/release-train-framework.md`, and `runbooks/supervisor-dispatch.md` define and seed the Per-Project Parallelism & Conflict-Resolution Playbook Framework.
- `node scripts/wiki.mjs overlap-check` enforces exclusive prefixes, `parallel_companions` with playbook verification, `depends_on`-only prerequisites, and `scope_paths: none`, covered by unit tests in `scripts/wiki.test.mjs`.
- Future AI agents onboarding or supervising any project in this wiki automatically read, apply, and propose structured updates to that project's conflict-resolution playbook.

---
title: Architecture Evaluation — ai-coding-agent-skills-wiki
type: reference
tags: [evaluation, architecture, hardening, obsidian-wiki, release-train]
date: 2026-11-27
updated: 2026-11-27
---

# Architecture Evaluation: `ai-coding-agent-skills-wiki`

> **Reference snapshot (2026-11-27):** Point-in-time architectural review of this wiki control plane, comparing it against related LLM-wiki and Git-native orchestrator ecosystems and cataloging prioritized hardening work. Machine-local path examples are sanitized to generic placeholders per [[AGENTS]] public-repo hygiene rules.

## 1. Overall Verdict

The core design is strong and fills a real gap. Combining an Obsidian-friendly Markdown wiki with strict OpenSpec governance (single task authority in the target repo, mint-once ULIDs, numbered Decision Cards, and Git/archive as the audit trail) avoids the two failure modes that kill most AI project systems: bloated context files and duplicated ticket trackers.

The weakness is execution maturity: at evaluation time the entire control plane is prose-enforced, uncommitted, and already showing measurable multi-file drift and a public-repo leak hazard on Day 1.

---

## 2. Comparison with Comparable Projects

This project sits at the intersection of two active ecosystems:

### A) LLM-Maintained Obsidian Wikis & Agent Memory Systems

- **[`Ar9av/obsidian-wiki`](https://github.com/Ar9av/obsidian-wiki)**
  Stated pattern model; general personal digital brain rather than a software release train.
  - *Where it is ahead:*
    - Single-writer CLI (`obsidian-wiki memory sync`) with an advisory lock (`.memory.lock`) and atomic file replacement for `index.md`, `log.md`, and `hot.md` so parallel agents cannot clobber each other.
    - Programmatically generated `hot.md` with an enforced ~500-word cap (only a Key Takeaways slot is LLM-written).
    - Built-in `.manifest.json` (`last_commit_synced`), `wiki-lint`, and `impl-validator` checks.

- **[`kkonstvol-lab/obsidian-memory`](https://github.com/kkonstvol-lab/obsidian-memory)**
  Obsidian wiki + agent memory with runtime safety contracts and release safety checks.
  - *Where it is ahead:*
    - Explicit self-improvement loop (`memory_corrections.md` + `lesson-review`) where process mistakes are captured and promoted only after human review.
    - Separates shared operational state from durable knowledge and per-agent working notes.

- **[`akitaonrails/ai-memory`](https://github.com/akitaonrails/ai-memory)**
  Git-backed Markdown wiki across 20+ coding agent harnesses (Claude Code, Codex, Hermes, Grok, OpenCode, Pi, etc.).
  - *Where it is ahead:*
    - Lifecycle hooks auto-capture sanitized observations across heterogeneous harnesses instead of relying on manual prompt discipline.

- **[Cline Memory Bank](https://docs.cline.bot/best-practices/memory-bank) & [`shannhk/llm-wikid`](https://github.com/shannhk/llm-wikid)**
  Pure Markdown context schemas (`activeContext.md`, `progress.md`, `hot.md`). `llm-wikid` auto-injects `hot.md` on `SessionStart` and regenerates it on `Stop` via hooks.

### B) Git-Native Markdown Orchestrators & Task Control Planes

- **[`MrLesk/Backlog.md`](https://github.com/MrLesk/Backlog.md) & `kuwork/Backlog.md`**
  Git-native Markdown Kanban + CLI/TUI/WebUI with 3 human checkpoints (spec, plan, result) and an LLM wiki.
  - *Comparison:* Better out-of-the-box CLI/board UX and deterministic file mutations, but weaker governance discipline (no frozen-plan receipts, budget caps, or strict separation from target-repo spec tasks).

- **[Open-GSD / get-shit-done](https://github.com/open-gsd/gsd-core)** ([architecture docs](https://opengsd.net/docs/v1/architecture))
  Plain Markdown state in `.planning/` (`ROADMAP.md`, `STATE.md`, `PLAN.md`) driving isolated worktree execution.
  - *Where it is ahead:*
    - Thin deterministic CLI (`gsd-tools.cjs state update / patch / advance-plan`) owns state mutations instead of letting agents freehand-edit state Markdown.

- **[OpenAI Symphony](https://openai.com/index/open-source-codex-orchestration-symphony/)**
  Language-agnostic `SPEC.md` + `WORKFLOW.md` (YAML frontmatter + prompt template) + explicit state machine where only the orchestrator mutates scheduling state.
  - *Comparison:* Stronger formal state machine and reconciliation model; heavier runtime (daemon + Linear/issue tracker) compared to this zero-daemon Git-wiki approach.

- **[Steve Yegge's Gas Town / Beads](https://github.com/steveyegge/beads)**
  Git-backed issue records ("beads") with replayable event logs for multi-CLI fleets.
  - *Comparison:* Much heavier and aimed at large parallel agent fleets; overkill for a low-friction, single-operator/small-team governance model.

### Positioning Bottom Line

Almost every comparable tool is either a personal knowledge wiki **or** an unguarded task runner. Almost none combine an Obsidian wiki control plane with fail-closed delivery governance (Decision Cards, exact frozen-plan approval, budget caps, cryptographic review receipts) while keeping OpenSpec `tasks.md` as the sole mutable task authority. That niche is genuinely distinct and worth packaging.

---

## 3. Strengths (Keep These)

1. **Single task authority:** Refusing to duplicate `tasks.md` or OpenSpec internals inside the wiki eliminates the #1 source of agent confusion.
2. **Mint-once-at-brief-creation ULID (`<slug>-<ulid>`):** Prevents brief/branch/archive collisions across collaborators without needing a central database or ticket server.
3. **Ultra-lean fresh-session boot:** Replacing a 95 KB workbook with ~100 lines ([[AGENTS]] + [[hot]] + [[projects/ai-coding-agent-skills/STATE]]) is the highest-ROI context-engineering pattern here.
4. **Clear human/agent governance split:** The Escalation Filter + numbered Decision Cards draw a sharp line between Driver plumbing and real Operator authority (scope, spend, security, publication).
5. **Public/local boundary (`_meta/local.md`):** Designing for a public wiki with gitignored local bindings from day one is the right call.

---

## 4. Weaknesses & Concrete Defects Observed

1. **Multi-file state drift appeared immediately (even with ~12 files):**
   - At evaluation time, [[hot]] and [[projects/ai-coding-agent-skills/STATE]] reported `#77` stopped at `approach-02` (`invalid-native-output`) in pane `w1:p2` (`done`) on baseline `9ae0bb27`, while gitignored `_meta/local.md` reported `#77` paused for reboot in pane `w1:p3` on `approach-03`.
   - [[projects/ai-coding-agent-skills/briefs/archive/2026-11-28-review-proof-levels-policy-01m8evnwasn9sct0hwapqfchkt]] noted hotfix PR `#78` (`cb37fa2`) had already shipped, while [[hot]], [[projects/ai-coding-agent-skills/STATE]], [[projects/ai-coding-agent-skills/SHIPPED]], and [[log]] still reported `9ae0bb27` and omitted `#78`.
   - [[concepts/release-train-framework]] (Section 6) still listed completing `direct-cli-reviewer-simplification` (`#74`) as the current `Now` change, and [[projects/ai-coding-agent-skills/TRAIN]] still said "once `direct-cli-reviewer-simplification` lands" after it had already shipped.
   - [[concepts/release-train-framework]] (Section 3) still wrote `briefs/<slug>.md`, contradicting Section 4 (`briefs/<slug>-<ulid>.md`).

2. **Public-repo hygiene hazard in `.obsidian/` + zero commits:**
   - At evaluation time, the repo had no initial commit and `.obsidian/` was completely untracked.
   - `.gitignore` only excluded `workspace.json`, `workspace-mobile.json`, `graph.json`, and `.trash/`. Running `git add .` would commit full third-party plugin JS/WASM bundles (`native-powerpoint-doc-editor`, `dataview`, `editing-toolbar`, `editor-width-slider`, `Border` theme) and personal UI configs into a public repo.
   - No automated secret/path scanner existed to stop an agent from accidentally copying machine-local paths (home directories, Windows mount paths, cloud-workbook paths) or raw IPv4 addresses from `_meta/local.md` into a tracked file.

3. **Structural duplication between [[hot]] and [[projects/ai-coding-agent-skills/STATE]]:**
   - ~80% of `hot.md` (15 lines) repeats `STATE.md` (13 lines) almost verbatim. Updating both manually on every stop doubles the chance of drift and breaks down once a second project is added.

4. **Harness lock-in inside core control-plane docs:**
   - [[AGENTS]] and [[runbooks/supervisor-dispatch]] hardcode Antigravity's `schedule` tool, `herdr` CLI flags, and `aikido__aikido_scan_paths`. Other harnesses (Hermes CLI uses `cronjob_manage` / `terminal(background=true, notify=true)`, while Claude Code and Codex differ again) cannot follow those literal commands without adaptation.

5. **No locking, no atomic writes, and no ground-truth reconciliation:**
   - Unlike `Ar9av/obsidian-wiki` (`.memory.lock` + `memory sync`) or `gsd-tools.cjs`, concurrent edits (human in Obsidian + agent, or two agents) can silently drop updates.
   - On fresh-session boot, nothing enforces checking `STATE.md` against actual Git/GitHub truth (`git rev-parse HEAD`, `gh pr list`, `gh issue list`).

---

## 5. Hardening Roadmap (Without Losing Simplicity)

Prioritized to preserve the "plain Markdown, low friction" philosophy:

### P0 — Before First Commit / Public Push

1. **Ignore `.obsidian/` cleanly in `.gitignore`:**
   Ignore `.obsidian/` entirely (or at minimum `.obsidian/plugins/`, `.obsidian/themes/`, `.obsidian/community-plugins.json`, `.obsidian/appearance.json`). A public control-plane repo should never vendor personal Obsidian plugins and WASM blobs.

2. **Add a zero-dependency validator script (`scripts/wiki-check.mjs`) + GitHub Action + pre-commit hook:**
   Fail closed on:
   - Public-repo hygiene leaks in tracked files: `/home/`, `/mnt/[a-z]/`, `/Users/`, `OneDrive`, raw IPv4 addresses, API keys/tokens, or tracked `_meta/local.md`.
   - Broken `[[wikilinks]]`.
   - Brief frontmatter invariants: valid `slug`, `change_id` matching filename and lowercase ULID format, `lane` in `{now, next, later, parked}`, and brief `lane:` matching the section it appears under in `TRAIN.md`.
   - Budget enforcement: `STATE.md <= 40` lines, `hot.md <= 500` words.

3. **Reconcile current drift and make the initial commit:**
   Bring [[hot]], [[projects/ai-coding-agent-skills/STATE]], [[projects/ai-coding-agent-skills/SHIPPED]], [[log]], [[projects/ai-coding-agent-skills/TRAIN]], and [[concepts/release-train-framework]] into agreement with actual repo state.

### P1 — Before / Within the `delivery-operations` Skill Bundle (`#77`)

4. **Eliminate `hot.md` vs. `STATE.md` duplication:**
   - Keep `projects/<repo>/STATE.md` as the single mutable live state for each repo (strictly `<= 40` lines).
   - Make root `hot.md` either a generated rollup (1–2 lines per project + open decisions) or a thin cross-project index pointing to `projects/<repo>/STATE.md`. Never hand-maintain duplicate incident paragraphs in two files.

5. **Add a tiny deterministic state-mutation CLI (lightweight equivalent of `obsidian-wiki memory sync` / `gsd-tools.cjs`):**
   Use Node `>=22` with an advisory lockfile and atomic temp-file rename for the four recurring mutations:
   - `brief-new`: mints ULID once, writes frontmatter, updates `TRAIN.md` + `index.md`.
   - `brief-move`: updates brief `lane:` + moves entry in `TRAIN.md`.
   - `brief-ship`: moves brief to `briefs/archive/YYYY-MM-DD-<id>.md`, stamps `status: archived` / `shipped_commit` / `receipt_sha256`, appends 1 row to `SHIPPED.md` and `log.md`, clears `STATE.md`.
   - `reconcile`: compares `STATE.md` (`main` SHA, open PRs, open issues) against `$REPO_ROOT` + `gh` at session start and surfaces drift immediately before dispatching anything.

6. **Decouple abstract governance from harness adapters:**
   - Keep [[AGENTS]] and [[concepts/release-train-framework]] harness-neutral ("attach a reactive timer", "dispatch in isolated worktree", "run local security scan").
   - Move harness-specific commands (`herdr`, `schedule` vs. `cronjob_manage`, `aikido` MCP) into `runbooks/adapters/` (or `_meta/local.md`) so the same wiki works cleanly across Hermes, Antigravity, Codex, and Claude Code.

7. **Add a compact, human-curated `runbooks/pitfalls.md` (inspired by `obsidian-memory`):**
   Promote recurring operational gotchas (e.g., Herdr quoting, `HOME` pass-through, reviewer CLI upgrade breakage) as crisp 1-rule entries rather than scattering them across briefs and runbooks.

---

## 6. Where the Next-Session Starter Prompt Should Live

The starter prompt does **not** belong in [[concepts/release-train-framework]].

Currently [[concepts/release-train-framework]] mixes generic framework theory with two project-specific blocks:
- Section 5 hardcodes a copy-paste prompt for `grewety/ai-coding-agent-skills` and lists 6 filenames.
- Section 6 ("Packaging & Cutover Plan") hardcodes repo-specific cutover steps (`#74`, `#77`, legacy personal OneDrive folder) that drift quickly.

Both should move out of `concepts/release-train-framework.md`. Keep `concepts/` 100% project-agnostic (at most a generic `<repo>` example in Section 5, and move Section 6's remaining cutover item into [[projects/ai-coding-agent-skills/briefs/archive/2026-11-27-release-train-operations-skills-01m8dqv8kqjt236es3t80x0syh]] or [[projects/ai-coding-agent-skills/TRAIN]]).

### Why Putting the Raw 6-Line Prompt in `TRAIN.md` Is Only Half the Fix

- Putting a launch block in [[projects/ai-coding-agent-skills/TRAIN]] matches how a human uses Obsidian (`TRAIN.md` is the board you open to see what is `Now` / `Next`).
- However, duplicating a 6-line file list inside any prompt creates another thing that drifts whenever a control-plane file is renamed or added—and [[AGENTS]] already defines the exact Fresh-Session Startup Read Order.

### Recommended Design (Zero Duplication)

1. Make [[AGENTS]] the sole owner of the exact boot read order (plus a "reconcile against `git`/`gh`" step).
2. Shrink the copy-paste starter prompt to a single stable line that never needs editing when files change:

   ```text
   Act as Supervisor for projects/ai-coding-agent-skills per AGENTS.md. Reconcile live state, resume monitoring if work is in flight, or present the next Decision Card.
   ```

3. Turn [[projects/ai-coding-agent-skills/TRAIN]] into a single Obsidian cockpit by placing two small blocks at the top:
   - Top block: a compact "Resume Supervisor" callout with that 1-line trigger.
   - Directly below it: an Obsidian embed `![[projects/ai-coding-agent-skills/STATE]]` so opening `TRAIN.md` shows the resume trigger, live `STATE.md`, and the `Now / Next / Later / Parked` lanes in one view with zero text duplication on disk.
4. Long-term (once `#77` ships `release-train-supervisor`): replace manual copy-paste altogether with a single skill trigger (`/release-train-supervisor ai-coding-agent-skills`), leaving the 1-line prompt in `TRAIN.md` purely as the universal fallback for agents without the skill installed.

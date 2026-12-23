---
title: Getting Started — Multi-Project Setup & Agent Onboarding
type: concept
audience: human
tags: [getting-started, onboarding, setup, cross-platform, release-train]
updated: 2026-12-22
---

# Getting Started — Multi-Project Setup & Agent Onboarding

> **Audience: Human Operators** · AI agents should start with `AGENTS.md` and the [Agent Dispatch Contract](../runbooks/agent-dispatch-contract.md).

Set up OpenSpec delivery and an Obsidian release-train wiki on Linux, macOS or Windows.

---

## What This Is & Where the Value Is

Ad-hoc AI coding breaks down in two places: **context evaporates between chat sessions**, and **humans become full-time babysitters** reviewing unverified diffs and copying status across ticket boards.

This approach pairs two lightweight, Git-native layers that you can adopt one step at a time:

- **In each product repository (`OpenSpec + Companion Skills`):** Specifications and `tasks.md` live in the selected planning root. An isolated **Driver** worktree plans, implements, runs deterministic gates, and passes an **independent read-only AI review** before you inspect a PR. The diagrams show manual approval. Under this vault’s autopilot, a frozen plan can continue automatically after strict validation and a zero-finding `charter-v1` review if goal, scope and invariants match the brief. Publication still requires `finish` or an explicit Wave-Train grant.
- **Across your repositories (`Markdown Delivery Wiki`):** A Git-tracked Obsidian vault replaces Jira/Linear. Self-contained 1-page **Briefs** move across directory lanes (`now / next / later / parked / shipped/YYYY-MM`), Obsidian Dataview renders live dashboards with **zero merge conflicts**, and a **Supervisor** session resumes any project from a single line.

```mermaid
flowchart LR
  Op["You (Operator)"] -->|"Intent + 2 Decisions"| Sup["Supervisor + Delivery Wiki (Obsidian)"]
  Sup -->|"Dispatches & Monitors"| RepoA["Driver Worktree (Project A)"]
  Sup -->|"Dispatches & Monitors"| RepoB["Driver Worktree (Project B)"]
  RepoA -->|"Independent Check"| Rev["Read-Only Reviewer CLI"]
  RepoB -->|"Independent Check"| Rev
```

```mermaid
flowchart LR
  S1["1. 1-Page Brief"] --> S2["2. Plan Freeze (You: Approve & Run)"]
  S2 --> S3["3. Auto Build, Gates & Independent Review"]
  S3 --> S4["4. Ship & Archive (You: Finish)"]
```

- **Deep-dive architecture & boundaries:** [Release Train Framework](release-train-framework.md) · [ADR 004 (Dataview Directory Lanes)](../decisions/004-dataview-directory-lanes.md)
- **3–4 turn prompting & brief craft:** [Operator Prompting Guide](operator-prompting-guide.md) · [Glossary](../GLOSSARY.md)
- **Supervisor monitoring & harness adapters:** [Supervisor Dispatch](../runbooks/supervisor-dispatch.md) · [Harness Adapters](../runbooks/adapters/README.md)

---

## Rule of Thumb: How the Separation Works

Why are there **product repositories**, a **delivery wiki**, and **OS-local directories** instead of putting everything in one folder? Because each artifact has a different **versioning and trust lifecycle**. Route any file by asking one question:

> **"If a developer or Driver checks out `<product-repo>` at commit `X` without this wiki—or modifies product behavior in a PR—must this file exist there and update in lockstep with commit `X`?"**

```mermaid
flowchart TD
  Ask{"Must it update in the same Git commit as product code?"}
  Ask -->|"Yes"| InRepo["1. Product Repo (Git-tracked with code)"]
  Ask -->|"No — cross-project planning or control policy"| InWiki["2. Delivery Wiki (Git-tracked across repos)"]
  Ask -->|"No — machine paths, secrets, or run artifacts"| InOS["3. Local Host Only (Gitignored / OS XDG or AppData)"]
```

| Layer | What Lives Here | What Never Lives Here |
| :--- | :--- | :--- |
| **1. Product Repository** (`<product-repo>`) | By default, `openspec/specs/`, active `openspec/changes/<change_id>/`, `tasks.md` *(sole mutable task list)*, commit-coupled `docs/`, product `adr/`, and repo `AGENTS.md`. | A second wiki runtime, cross-repo roadmaps, or machine-local host paths. |
| **2. Delivery Wiki** (`<wiki-repo>`) | 1-page pre-spec `projects/<slug>/briefs/` (`now / next / later / parked / shipped`), cross-project `decisions/`, `runbooks/`, `concepts/`, and `references/`. | Duplicate `tasks.md` checklists, code-coupled API docs, or local filesystem paths. |
| **3. Local Host Only** (`_meta/local.md` + OS XDG / `AppData`) | Gitignored `_meta/local.md` checkout pointers, standalone reviewer `host-configs/*.json` (permanent), per-change verification records (**7-day post-ship TTL**), and scratch worktrees. | Anything that needs to be shared in Git or committed to a public repo. |

- **Two-way pushback rule (heuristic, not blind dogma):** An AI agent must stop with a numbered Decision Card (`1` recommended per [Operator Voice](../_meta/voice.md)) **both** when a draft leaks code-coupled docs/tasks into the wiki **and** when forcing a two-repo split contradicts your actual intent (such as a single-repo research spike or a docs-only repo).
- **Full details:** [Documentation Placement Rule of Thumb](release-train-framework.md#documentation-placement-rule-of-thumb-product-repo-vs-operational-wiki) · [ADR 005 (Standalone Config & 7-Day TTL)](../decisions/005-xdg-records-standalone-config-and-ttl.md).

---

## Cross-Platform Prerequisites & OS Paths

You do **not** need external databases, servers, or full-rig automation on Day 1.

| Requirement | Linux | macOS | Windows |
| :--- | :--- | :--- | :--- |
| **Runtime** | Node `22.20.0+`, Git | Node `22.20.0+`, Git | Node `22.20.0+`, Git for Windows (`core.longpaths=true`) |
| **Core CLI & Skills** | OpenSpec CLI `2.4.2+` (standalone `openspec install` or npm) + [`grewety/ai-coding-agent-skills`](https://github.com/grewety/ai-coding-agent-skills) (`openspec-development` & `delivery-operations`) | Same | Same |
| **Wiki CLI** | `@grewety/delivery-wiki` (`init` / `upgrade`) | Same | Same |
| **Optional UI & GitHub** | Obsidian (`Dataview` plugin), `gh` CLI | Same | Same |
| **Standalone Config** | `~/.config/openspec-delivery/<project>/` (`$XDG_CONFIG_HOME`) | `~/.config/openspec-delivery/<project>/` (`$XDG_CONFIG_HOME`) | `%APPDATA%\openspec-delivery\<project>\` |
| **Records & 7d TTL** | `~/.local/state/openspec-delivery/<project>/` (`$XDG_STATE_HOME`) | `~/.local/state/openspec-delivery/<project>/` (`$XDG_STATE_HOME`) | `%LOCALAPPDATA%\openspec-delivery\<project>\state\` |
| **Scratch Worktrees** | `~/.cache/openspec-delivery/<project>/worktrees/` (`$XDG_CACHE_HOME`) | `~/.cache/openspec-delivery/<project>/worktrees/` (`$XDG_CACHE_HOME`) | `%LOCALAPPDATA%\openspec-delivery\<project>\cache\worktrees\` |

> **Windows one-time Git setting:** Run `git config --global core.longpaths true` once so `<slug>-<26-char-ulid>` worktrees under `%LOCALAPPDATA%` never hit the 260-character Win32 path limit. Full path lifecycle details live in [ADR 005](../decisions/005-xdg-records-standalone-config-and-ttl.md).

---

## Choose an OpenSpec 2.4 planning root

- **In-repo** projects keep specs and active changes in `<product-repo>/openspec/` with reciprocal gitignored `_meta/local.md` bindings in product and wiki.
- **Zero-footprint external stores** keep foreign checkouts free of `openspec/`, `AGENTS.md` and `_meta/local.md`. Declare `openspec_mode: external-store` and `openspec_store: <id>` in the wiki's `PROJECT.md`. Run `openspec store setup`, use `--store <id>` on every subsequent OpenSpec command and review code with `review-direct-worktree.mjs`. Never run `openspec store bind` here.
- **Config-only pointers** declare `store: <id>` or `store: { id, checkout: shared | dedicated }` in `openspec/config.yaml`. Planning artifacts live in the store checkout. For dedicated checkouts run `openspec store bind` per worktree to create `openspec/.local/store-checkout.yaml`. Declare cross-store `references:` in the store config.

With a store-aware runtime, check `doctor` and `reconcile` for `bothShapesPointer` (local specs or changes alongside a pointer), `inertPointerDeclarations` (settings ignored on the pointer) and unavailable references before dispatch.

## Install and upgrade the wiki

Use `npx @grewety/delivery-wiki init` for a new vault. For a managed vault with `_meta/wiki-baseline.json`, run `npx @grewety/delivery-wiki upgrade` (equivalently, `scaffold.mjs upgrade` from the skill). Review the baseline and runtime diff, then run the health checks below. A legacy vault needs [baseline adoption](release-train-framework.md#managed-wiki-runtime) first. Never manually fork-port `scripts/`.

## Let Your AI Agent Set Everything Up (Copy-Paste Prompts)

Install the companion skills in your preferred coding host (Claude Code / Claude Desktop, Codex CLI, Antigravity, or Hermes), then paste the prompt for the stage you want. Start with **Stage 1** or jump straight to **Stage 2** for multiple repositories. Replace the bracketed paths, project names and reviewer choice before pasting. Setup alone grants no launch or publication authority.

```mermaid
flowchart TD
  T1["Stage 1: Single Repo OpenSpec Setup (5 min)"] --> T2["Stage 2: Multi-Project Delivery Wiki (+5 min)"]
  T2 --> T3["Stage 3: Optional Independent Reviewer & Harness Rig"]
```

### Stage 1 — Enable OpenSpec Delivery in a Single Repository (5 min)

Use this when trying the workflow on one repository before creating a cross-project wiki:

```text
Use openspec-delivery to check my local prerequisites (Node 22.20+, Git, OpenSpec CLI, and Windows core.longpaths if on Windows) and prepare <PATH_TO_REPO> for Goal-First OpenSpec delivery. Identify the planning root and verify the project’s OpenSpec pin first. This stage requires no wiki. Keep external forks free of setup files. For in-repo planning, inspect existing files and show me a preview of any openspec/ initialization or AGENTS.md additions before writing anything.
```

### Stage 2 — Create a Multi-Project Delivery Wiki Vault (+5 min)

Use this to set up a clean Obsidian Dataview control plane steering one or more repositories (never fork a populated project wiki—scaffold a fresh vault instead):

```text
Use wiki-delivery-sync to set up a clean Obsidian Dataview delivery wiki at <PATH_TO_NEW_WIKI> for these repositories:
- <PROJECT_1_SLUG>: <PATH_TO_REPO_1> (GitHub: <OWNER/REPO_1>)
- <PROJECT_2_SLUG>: <PATH_TO_REPO_2> (GitHub: <OWNER/REPO_2>)

Follow these rules strictly:
1. Preview all planned directories and files for both the wiki root and any target repositories, and wait for my confirmation before writing.
2. Scaffold directory-based Dataview lanes (projects/<slug>/briefs/{now,next,later,parked,shipped/}), TRAIN.md, PROJECT.md, hot.md, index.md, log.md, GLOSSARY.md, _meta/voice.md, projects/wiki/, scripts/, and .githooks/pre-commit, using standard GitHub-compatible relative Markdown links for static pages.
3. Verify _meta/local.md and .obsidian/ are gitignored and untracked BEFORE writing any local filesystem paths into _meta/local.md. Never place machine-local paths in tracked files.
4. Enable git config core.hooksPath .githooks (and verify core.longpaths=true on Windows), then run wiki-check, doctor, and reconcile and show me the results.
5. Check whether wave-plan supports --emit-prompt and whether runbooks/supervisor-dispatch.md exists. If absent, check for the release-train-supervisor skill. Do not launch a wave.
```

### Stage 3 — Add an Independent AI Reviewer & Low-Touch Supervision (Optional)

Once Stages 1–2 work, add an automatic read-only reviewer (`claude`, `codex`, or `grok`) so routine implementation cycles self-verify before interrupting you:

```text
Use openspec-delivery setup to discover my installed CLI coding agents, preview a standalone Direct-CLI reviewer configuration for <PROJECT_SLUG> using <claude|codex|grok> in my OS config directory (outside the Git worktree and outside ephemeral verification records), and run a read-only --probe check after I confirm. Report reviewer readiness separately from Supervisor readiness. Keep the probe read-only and do not dispatch Drivers.
```

---

## Onboarding Guardrails (For the AI Agent Executing Setup)

When an operator pastes a prompt above, the executing agent **must** enforce these invariants:

1. **Preview before mutating:** Inspect target paths first; refuse symlinks at owned control-plane paths and preserve any existing `AGENTS.md`, `.gitignore`, or vault notes via an explicit diff/preview before writing.
2. **Verify `_meta/local.md` ignore status before storing local paths:** Confirm `git check-ignore --quiet -- _meta/local.md` succeeds and `git ls-files -- _meta/local.md` is empty on every root before writing host paths.
3. **Apply the separation rule of thumb actively:** Keep commit-coupled `docs/`, `adr/`, and (for in-repo planning) `openspec/` inside `<PATH_TO_REPO>`, and pre-spec `briefs/` plus cross-project `decisions/`/`runbooks/` in `<PATH_TO_NEW_WIKI>`. Push back with a numbered Decision Card (`1` recommended per [Operator Voice](../_meta/voice.md)) if a setup request blurs that split or conflicts with a docs-only / prototype repo's intent.
4. **Verify health before declaring setup complete:** Run these checks in the new vault and report actual readback:
   ```sh
   git config core.hooksPath .githooks
   node scripts/wiki-check.mjs
   node scripts/wiki.mjs doctor
   node scripts/wiki.mjs reconcile
   node scripts/wiki.mjs view
   ```

---

## First Day After Setup (3 Commands)

1. **Open `<PATH_TO_NEW_WIKI>` in Obsidian** and enable the community **Dataview** plugin (start at `index.md` or `projects/<slug>/TRAIN.md`), or browse the vault directly on GitHub.
2. **Mint your first 1-page Change Brief** (mint `<slug>-<ulid>` once; never rename across lanes):
   ```sh
   node scripts/wiki.mjs brief-new --project <slug> --slug first-feature --title "First feature" --lane later
   ```
   Fill in the goal, scope and hard invariants. Commit the brief, then use `brief-move` with its exact minted ID to promote it to `next` when ready. Commit the move and verify both primary checkouts are clean.
3. **Generate a wave prompt** from the vault root with your project slug.
   ```sh
   node scripts/wiki.mjs wave-plan --project <slug> --emit-prompt
   ```
   Check the selected briefs before pasting the prompt. Use only verified IDs. If the plan is empty, inspect or adjust the backlog and stop. For a single-change resume, use the line in `projects/<slug>/TRAIN.md`.

**Starter vaults** without `runbooks/supervisor-dispatch.md` can use this prompt with the installed `release-train-supervisor` skill. Replace `<slug>` with your project slug.

```text
Act as Release-Train Supervisor for projects/<slug> using the release-train-supervisor skill.
Reconcile live state and run wave-plan. Stop on an empty plan or failed preflight. Launch only recommended disjoint briefs after overlap-check passes.
Monitor reactively. Auto-relay only validated, zero-finding charter-v1 freezes with no goal, scope or invariant drift. Stop at finish-ready or a real governance gate.
```

Use the [Operator Prompting Guide](operator-prompting-guide.md) full-vault prompt only when both dispatch runbooks exist and you have real IDs from the plan.

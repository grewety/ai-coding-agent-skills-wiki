---
title: Release Train Operational Framework
type: concept
tags: [framework, release-train, supervisor, obsidian-wiki]
updated: 2026-12-13
---

# Release Train Operational Framework

A lightweight, Markdown-first operational framework for steering AI-assisted software delivery across one or more repositories—without the friction of traditional ticket systems.

## 1. Why a Markdown Wiki Instead of Tickets?

Traditional ticket trackers (Jira, Linear, GitHub Projects) were built for human-to-human status meetings. In an AI-assisted workflow they introduce avoidable friction:
- Context gets scattered across web forms and duplicated between tickets and local files.
- Agents cannot read or update ticket boards cleanly without brittle API plumbing.
- Historical closure comments bloat active planning views.

Modeled on [`Ar9av/obsidian-wiki`](https://github.com/Ar9av/obsidian-wiki) with [`obsidian-dataview`](https://github.com/blacksmithgu/obsidian-dataview) (see [ADR 004](../decisions/004-dataview-directory-lanes.md)), this framework treats **plain Git-tracked Markdown briefs as the source of truth, directory placement as the release-train state, Obsidian Dataview as the live dashboard, and Agent Skills as the maintenance layer**:
- **Zero-bloat fresh sessions:** A new AI session boots from `AGENTS.md`, `hot.md`, each project's `PROJECT.md` and `TRAIN.md`, and active briefs under `projects/<name>/briefs/now/`.
- **Conflict-free directory lanes:** Work moves across `briefs/{now,next,later,parked}/<change_id>.md` and `briefs/shipped/YYYY-MM/<change_id>.md` via `git mv` without renaming `<change_id>.md` or mutating any shared global Markdown file.
- **Git stays the audit trail:** Full specs, diffs, and receipts live in `openspec/changes/archive/` and Git history. Shipped briefs carry compact frontmatter stamps (`shipped_date`, `shipped_commit`, `receipt_sha256`, `summary`) rendered automatically in `TRAIN.md` and `log.md`, alongside durable ADRs in `decisions/`.

---

## 2. Direct-Driver Operating Model

| Role | Who / Where | Owns |
| :--- | :--- | :--- |
| **Operator (You)** | Human decision-maker | Product intent, scope/safety trade-offs, exact frozen-plan approval, paid-budget exceptions, `finish` publication authority, and post-release `sync-skills`. |
| **Supervisor** | Interactive chat agent | Reads the wiki, reconciles live git/GitHub state, dispatches Driver panes, runs the reactive monitoring loop for the active harness, triages routine diagnostics, emits numbered Decision Cards on real gates, and keeps each active brief's frontmatter current. |
| **Driver** | Autonomous coding agent in an isolated worktree | Executes the OpenSpec lifecycle (`propose → freeze → execute → verify → finish`), runs tests/gates, invokes independent reviewers, and makes local commits. |
| **Independent Reviewer** | Fresh, read-only session in a separate workspace | Verifies frozen plans, candidates, and PR-fix deltas independently. |

The three agent roles follow `Operator -> Supervisor -> Driver + Independent Reviewer`. Direct Drivers do not require `run-implementer.mjs` `codexHome` slot locks; those apply only to opt-in `exclusive` sub-workers.

> **Single task authority:** OpenSpec `tasks.md` in the resolved planning root remains the sole mutable task list for an active change. Neither GitHub issues nor this wiki acts as a second task list.

### Cross-project waves

Run `node scripts/wiki.mjs wave-plan --max-drivers 5 --readiness-lint --json` for `all-projects`. Select up to five ready Drivers with disjoint writes, including store artifacts. Pair linked wiki worktrees at `$XDG_CACHE_HOME/openspec-delivery/wiki/worktrees/<change_id>` or `%LOCALAPPDATA%\openspec-delivery\wiki\cache\worktrees\<change_id>` with separate product worktrees. Keep both primary `main` checkouts clean.

For a bounded review or PR fix use `codex exec --approve-for-me -c tui.notifications=false -C <worktree>` with a scoped prompt. The Supervisor watches process exit, checks the diff and repeats the required gates without opening another interactive tab. See the [Codex adapter](../runbooks/adapters/codex.md#silent-review-remediation).

Harness commands live in `runbooks/adapters/`. This guide names the duty, not the command flag.

---

## 3. The 4-Stage Delivery Loop

```mermaid
flowchart LR
  A["1. Brief<br/>briefs/now|next/&lt;slug&gt;-&lt;ulid&gt;.md"] --> B["2. Freeze<br/>Driver proposes and freezes<br/>Decision Card: Approve and Run"]
  B --> C["3. Execute and Verify<br/>Driver implements, gates, and review<br/>Supervisor monitors on a reactive timer"]
  C --> D["4. Ship and Roll<br/>finish, PR merge, archive<br/>brief-ship to briefs/shipped/YYYY-MM/"]
```

1. **Brief:** Align on *What*, *Why*, *Hard Invariants*, and *Done* in a 1-page `briefs/<lane>/<slug>-<ulid>.md` file. Mint the id once with `node scripts/wiki.mjs brief-new`.
2. **Freeze:** Supervisor launches a Driver pane to generate and freeze the OpenSpec plan, then presents a compact **Decision Card** (`1. Approve & Run`, `2. Revise`, `3. Hold`).
3. **Execute & Verify:** Driver implements, runs tests/gates, and invokes the independent reviewer. Supervisor checks progress on the harness reactive timer, updates the active brief's frontmatter (`status`, `stage`, `prs`, `worktree_head`, `next_action`), handles routine diagnostics internally, and interrupts **only** on a real governance gate.
4. **Ship & Roll:** After the operator's `finish` grant, Driver opens the protected implementation and closure PRs, merges, archives, and retires worktrees. Supervisor verifies clean `main` and live release parity, then `node scripts/wiki.mjs brief-ship` stamps the brief and moves it via `git mv` to `briefs/shipped/YYYY-MM/<change_id>.md`. Static Dataview dashboards (`TRAIN.md`, `hot.md`, `index.md`, `log.md`) update automatically with zero global-file edits.

---

## 4. Vault Layout & Public-Repo Hygiene

```text
<wiki-repo>/
├── AGENTS.md                 # Fresh-session Supervisor bootstrap contract
├── index.md                  # Master Dataview vault index (static template)
├── hot.md                    # Cross-project Dataview index (< 500 words)
├── log.md                    # Dataview release & activity log (static template)
├── _meta/
│   ├── voice.md              # Operator communication and Decision Card style
│   └── local.md              # Gitignored machine-local paths, host pins, worker homes
├── concepts/
│   ├── release-train-framework.md
│   └── operator-prompting-guide.md
├── runbooks/
│   ├── supervisor-dispatch.md
│   ├── pitfalls.md
│   └── adapters/             # Harness command sheets
├── scripts/
│   ├── lib.mjs               # Shared frontmatter, ULID, lock, and git helpers
│   ├── wiki-check.mjs        # Fail-closed public-repo and lane checks
│   └── wiki.mjs              # Locked brief/log mutations, view, and reconcile
├── decisions/                # Durable architectural decisions (ADRs)
├── logs/YYYY-MM/             # Self-contained non-release activity notes
├── references/               # Point-in-time evaluations and ecosystem analyses
└── projects/<name>/
    ├── PROJECT.md            # Project contract and standing caps
    ├── TRAIN.md              # Resume line and static Dataview board
    └── briefs/
        ├── now/              # In-flight changes (own their live frontmatter state)
        ├── next/             # Ready to propose
        ├── later/            # Candidate backlog (and wiki observations)
        ├── parked/           # Deferred / optional
        └── shipped/YYYY-MM/  # Terminal shipped briefs (invariant <change_id>.md)
```

`projects/wiki/` is the vault's own self-improvement project. Product repositories use `projects/<repo>/`.

**OpenSpec alignment rules:**
- **Mint-once-at-brief-creation:** Mint `<slug>-<lowercase-ulid>` **once** when creating a brief so concurrent collaborators never collide. When `/openspec-propose` runs from that brief, it passes the pre-minted name unchanged and binds `github_issue` at propose time.
- **Invariant filenames across lanes and closeout:** Never rename `<change_id>.md` when moving lanes or shipping; `git mv` moves it into `briefs/shipped/YYYY-MM/<change_id>.md` so basename wikilinks (`[[<change_id>]]`) stay valid forever.
- **Never duplicate OpenSpec internals:** Keep `tasks.md`, `proposal.md`, `design.md`, `specs/`, and raw `evidence/` exclusively in the target repository.
- **Brief-owned live state:** Per-change live state lives only in `briefs/now/<change_id>.md`. Terminal and CI viewers use `node scripts/wiki.mjs view`.

**Public-repo safety rule:** The wiki repository is public. Machine-local paths, local worker homes, and private host configs live only in gitignored `_meta/local.md`. Tracked files use portable placeholders (`$REPO_ROOT`, `$RECORDS_ROOT`). `node scripts/wiki-check.mjs` fails the commit when a tracked file breaks that rule.

### OpenSpec 2.4 planning roots

- **In-repo** projects keep specs and active changes in `<product-repo>/openspec/` with reciprocal gitignored `_meta/local.md` bindings in product and wiki.
- **Zero-footprint external stores** keep foreign checkouts free of `openspec/`, `AGENTS.md` and `_meta/local.md`. Declare `openspec_mode: external-store` and `openspec_store: <id>` in the wiki's `PROJECT.md`. Run `openspec store setup`, use `--store <id>` on every subsequent OpenSpec command and review code with `review-direct-worktree.mjs`. Never run `openspec store bind` here.
- **Config-only pointers** declare `store: <id>` or `store: { id, checkout: shared | dedicated }` in `openspec/config.yaml`. Planning artifacts live in the store checkout. For dedicated checkouts run `openspec store bind` per worktree to create `openspec/.local/store-checkout.yaml`. Declare cross-store `references:` in the store config.

With a store-aware runtime, check `doctor` and `reconcile` for `bothShapesPointer` (local specs or changes alongside a pointer), `inertPointerDeclarations` (settings ignored on the pointer) and unavailable references before dispatch.

### Managed wiki runtime

Use `@grewety/delivery-wiki` to initialize a new vault. Once a vault has adopted the managed baseline, run `npx @grewety/delivery-wiki upgrade` (or the skill's `scaffold.mjs upgrade`) for each runtime update. Review the managed files against `_meta/wiki-baseline.json` and rerun wiki checks. Preserve adopter policy, runbooks and project notes. For a legacy vault, establish the baseline separately before upgrading. Never hand-port `scripts/` from upstream.

### Documentation Placement Rule of Thumb (Product Repo vs. Operational Wiki)

Do not embed a second wiki runtime inside a product repository, and do not store code-coupled product documentation inside this operational vault. Route partially structured documentation by **versioning lifecycle** using one question:

> **"If a developer or Driver checks out `<product-repo>` at commit `X` in an isolated worktree without this wiki, or changes product behavior in a PR, does this document need to exist there and update in lockstep with commit `X`?"**

- **Yes → Keep it inside `<product-repo>`** as plain Markdown/Mermaid synchronized in the same PR before `finish`:
  - For in-repo planning, `openspec/specs/` & `openspec/changes/<change_id>/` — executable behavioral contracts, active deltas, design, and `tasks.md`.
  - `docs/` & `<domain>/reference/` — human domain walkthroughs, architecture primers, operational guides, coverage matrices, and technical contracts.
  - `adr/` & root `AGENTS.md` — immutable product architecture decisions and self-contained contributor/verification rules.
- **No → Keep it in this external operational wiki:**
  - `projects/<repo>/briefs/{later,next,now}/` — pre-spec shaping, rough feature ideas, and in-flight release-train state (once shipped, durable product explanations graduate into `<product-repo>/docs/` and the brief retires untouched to `briefs/shipped/YYYY-MM/`).
  - `references/`, `concepts/`, `decisions/`, `runbooks/`, & `logs/YYYY-MM/` — point-in-time ecosystem evaluations, cross-project syntheses, control-plane ADRs, Supervisor runbooks, and non-release activity notes.

External episodic agent memory (tools-only `/mcp/<repo-slug>/` or `wiki-shared`; see [[runbooks/adapters/README]]) never substitutes for commit-coupled `<product-repo>/docs/`, `<product-repo>/adr/`, `AGENTS.md`, or `openspec/specs/`.

**Agent Pushback Rule (Boundary Drift & Intent Mismatch):**
Treat this split as an active heuristic, not silent dogma. An AI coding agent must push back explicitly and present a numbered **Decision Card** (naming the concrete coupling or ceremony risk) in **both** directions:
1. **Boundary drift:** When an operator prompt or Driver draft puts commit-coupled product docs, behavioral rules, or repo policies into the operational wiki—or embeds operational wiki machinery inside a product repo.
2. **Rule-vs.-intent mismatch:** When applying this default two-root split mechanically **does not fit the operator's actual intent** (for example, a single-repo research/concept lab, a docs-only repository, or an exploratory cross-repo spike where creating `docs/` or `openspec/` premature structure adds pure friction). Surface the trade-off and let the operator choose the exception deliberately rather than silently misfiling notes or forcing an unhelpful layout.

---

## 5. Fresh-Session Resume

`AGENTS.md` owns the boot read order. Each `projects/<name>/TRAIN.md` carries one stable line above its Dataview lanes:

```text
Act as Supervisor for projects/<name> per AGENTS.md. Reconcile live state, resume monitoring if work is in flight, or present the next Decision Card.
```

Do not paste a file list into the prompt. Before dispatch, run `node scripts/wiki.mjs reconcile` and read the harness adapter.

The `release-train-supervisor` skill can invoke the same loop directly; the one-line prompt in `TRAIN.md` stays as the universal fallback for harnesses without the skill installed.

---

## 6. Self-Improvement

### Per-Project Parallelism & Conflict-Resolution Playbook Loop

Capture a collision as an observation brief with `project`, `hotspot`, `collision`, and `verified_resolution`. An Operator Decision Card may promote a project-specific recipe to `projects/<name>/PROJECT.md` or a universal rule to `runbooks/pitfalls.md`. Propagate the template and overlap-check improvements downstream through `wiki-delivery-sync`; never silently promote an observation into policy.

Product delivery stays in `projects/<repo>/`. Control-plane adaptations stay in `projects/wiki/`:

- Record a process mistake as a lightweight observation brief in `projects/wiki/briefs/later/<change_id>.md` (`status: observation`). Do not edit a runbook from the observation itself.
- Promote an observation to `next` or into [Operational Pitfalls](../runbooks/pitfalls.md) only after an operator decision.
- Recurring file mutations go through `scripts/wiki.mjs` (advisory lock, atomic replace, `git mv`) so parallel worktrees never collide on shared files.

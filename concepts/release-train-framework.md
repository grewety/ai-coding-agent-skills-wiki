---
title: Release Train Operational Framework
type: concept
tags: [framework, release-train, supervisor, obsidian-wiki]
updated: 2026-11-27
---

# Release Train Operational Framework

A lightweight, Markdown-first operational framework for steering AI-assisted software delivery across one or more repositories—without the friction of traditional ticket systems.

## 1. Why a Markdown Wiki Instead of Tickets?

Traditional ticket trackers (Jira, Linear, GitHub Projects) were built for human-to-human status meetings. In an AI-assisted workflow they introduce avoidable friction:
- Context gets scattered across web forms and duplicated between tickets and local files.
- Agents cannot read or update ticket boards cleanly without brittle API plumbing.
- Historical closure comments bloat active planning views.

Modeled on [`Ar9av/obsidian-wiki`](https://github.com/Ar9av/obsidian-wiki), this framework treats **plain Git-tracked Markdown as the artifact, Obsidian as the viewer, and Agent Skills as the maintenance layer**:
- **Zero-bloat fresh sessions:** A new AI session boots from `AGENTS.md`, a short `hot.md` index, and each linked `STATE.md`.
- **Lane-based clarity:** Upcoming work lives in four simple lanes (`Now / Next / Later / Parked`) rather than fragile decimal numbering (`Item 4.5`, `Item 5.5`).
- **Git stays the audit trail:** Full specs, diffs, and receipts live in `openspec/changes/archive/` and Git history. The wiki stores only a 1-row-per-release index (`SHIPPED.md`) and durable architectural decisions (`decisions/`).

---

## 2. Two-Role Operating Model

| Role | Who / Where | Owns |
| :--- | :--- | :--- |
| **Operator (You)** | Human decision-maker | Product intent, scope/safety trade-offs, exact frozen-plan approval, paid-budget exceptions, `finish` publication authority, and post-release `sync-skills`. |
| **Supervisor** | Interactive chat agent | Reads the wiki, dispatches Driver panes, runs the reactive monitoring loop for the active harness, triages routine diagnostics, emits numbered Decision Cards on real gates, and keeps each `STATE.md` current. |
| **Driver** | Autonomous coding agent in an isolated worktree | Executes the OpenSpec lifecycle (`propose → freeze → execute → verify → finish`), runs tests/gates, invokes independent reviewers, and makes local commits. |

> **Single task authority:** OpenSpec `tasks.md` inside the target repository remains the sole mutable task list for an active change. Neither GitHub issues nor this wiki acts as a second task list.

Harness commands live in `runbooks/adapters/`. This guide names the duty, not the command flag.

---

## 3. The 4-Stage Delivery Loop

```mermaid
flowchart LR
  A["1. Brief<br/>briefs/&lt;slug&gt;-&lt;ulid&gt;.md<br/>(Now / Next)"] --> B["2. Freeze<br/>Driver proposes and freezes<br/>Decision Card: Approve and Run"]
  B --> C["3. Execute and Verify<br/>Driver implements, gates, and review<br/>Supervisor monitors on a reactive timer"]
  C --> D["4. Ship and Roll<br/>finish, PR merge, archive<br/>Update SHIPPED.md and STATE.md"]
```

1. **Brief:** Align on *What*, *Why*, *Hard Invariants*, and *Done* in a 1-page `briefs/<slug>-<ulid>.md` file and place it in `TRAIN.md`. Mint the id once, with `node scripts/wiki.mjs brief-new` when the helper is available.
2. **Freeze:** Supervisor launches a Driver pane to generate and freeze the OpenSpec plan, then presents a compact **Decision Card** (`1. Approve & Run`, `2. Revise`, `3. Hold`).
3. **Execute & Verify:** Driver implements, runs tests/gates, and invokes the independent reviewer. Supervisor checks progress on the harness reactive timer, handles routine diagnostics internally, and interrupts **only** on a real governance gate.
4. **Ship & Roll:** After the operator's `finish` grant, Driver opens the protected implementation and closure PRs, merges, archives, and retires worktrees. Supervisor verifies clean `main` and live release parity, then `node scripts/wiki.mjs brief-ship` moves the brief to `briefs/archive/`, appends one `SHIPPED.md` row, and clears the active change from `STATE.md`.

---

## 4. Vault Layout & Public-Repo Hygiene

```text
<wiki-repo>/
├── AGENTS.md                 # Fresh-session Supervisor bootstrap contract
├── index.md                  # Master Obsidian wiki index
├── hot.md                    # Short cross-project index, not a second narrative
├── log.md                    # Chronological activity and release log
├── _meta/
│   ├── voice.md              # Operator communication and Decision Card style
│   └── local.md              # Gitignored machine-local paths, host pins, worker homes
├── concepts/
│   └── release-train-framework.md
├── runbooks/
│   ├── supervisor-dispatch.md
│   ├── pitfalls.md
│   └── adapters/             # Harness command sheets
├── scripts/
│   ├── wiki-check.mjs        # Fail-closed public-repo and lane checks
│   └── wiki.mjs              # Locked brief mutations and reconcile
├── decisions/
└── projects/<name>/
    ├── PROJECT.md
    ├── STATE.md              # The only live narrative (< 40 lines)
    ├── TRAIN.md              # Resume line, STATE embed, lanes
    ├── SHIPPED.md
    └── briefs/
        ├── <slug>-<ulid>.md
        └── archive/
```

`projects/wiki/` is the vault's own self-improvement project. Product repositories use `projects/<repo>/`.

**OpenSpec alignment rules:**
- **Mint-once-at-brief-creation:** Mint `<slug>-<lowercase-ulid>` **once** when creating a brief so concurrent collaborators never collide. When `/openspec-propose` runs from that brief, it passes the pre-minted name unchanged and binds `github_issue` at propose time.
- **Mirror archive lifecycle:** On closeout, move the brief to `briefs/archive/YYYY-MM-DD-<slug>-<ulid>.md`, stamp `status: archived`, `shipped_commit`, and `receipt_sha256`, and add one `SHIPPED.md` row.
- **Never duplicate OpenSpec internals:** Keep `tasks.md`, `proposal.md`, `design.md`, `specs/`, and raw `evidence/` exclusively in the target repository.
- **One live narrative:** Do not copy an incident paragraph into both `hot.md` and `STATE.md`.

**Public-repo safety rule:** The wiki repository is public. Machine-local paths, local worker homes, and private host configs live only in gitignored `_meta/local.md`. Tracked files use portable placeholders (`$REPO_ROOT`, `$RECORDS_ROOT`). `node scripts/wiki-check.mjs` fails the commit when a tracked file breaks that rule.

---

## 5. Fresh-Session Resume

`AGENTS.md` owns the boot read order. Each `projects/<name>/TRAIN.md` carries one stable line, and an Obsidian embed of that project's `STATE.md`, so the board shows the trigger, the live state, and the lanes without a second copy of the text:

```text
Act as Supervisor for projects/<name> per AGENTS.md. Reconcile live state, resume monitoring if work is in flight, or present the next Decision Card.
```

Do not paste a file list into the prompt. Before dispatch, run `node scripts/wiki.mjs reconcile` and read the harness adapter.

A later opt-in skill may replace the copy-paste line with one trigger. The line stays as the fallback for a harness that does not have the skill installed.

---

## 6. Self-Improvement

Product delivery stays in `projects/<repo>/`. Control-plane adaptations stay in `projects/wiki/`:

- `corrections.md` is an inbox. Append one observation. Do not change a runbook from the observation itself.
- Promote an observation into a brief only with an operator decision, then move it through the same lanes.
- `runbooks/pitfalls.md` holds the promoted one-line rules.
- Recurring file mutations go through `scripts/wiki.mjs` (advisory lock, atomic replace) instead of freehand edits to `TRAIN.md`, `SHIPPED.md`, and `log.md`.

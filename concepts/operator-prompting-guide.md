---
title: Operator Prompting & Brief-Writing Guide
type: concept
audience: human
tags: [prompting, briefs, operator, release-train]
updated: 2026-12-22
---

# Operator Prompting & Brief-Writing Guide

> **Audience:** Human operators (explanations, workflows, and brief-writing craft). AI agents should read `AGENTS.md` and the compact [Agent Dispatch Contract](../runbooks/agent-dispatch-contract.md) instead of loading this guide during routine execution.

Practical craft for steering the [Release Train Operational Framework](release-train-framework.md) with minimal friction: supply **intent and real decisions** (3–4 short prompts per change), write 1-page briefs that converge in planning review, and keep routine execution out of your inbox.

---

## 1. Short Intent-First Prompting (3–4 Turns per Change)

Never paste long `AGENTS.md` policy reminders, manual commit SHAs, or multi-paragraph relays between chats. The wiki and repo files carry standing policy; your messages only declare intent, exceptions, and real decisions.

```mermaid
flowchart TD
  u1["YOU: Resume Supervisor or /openspec-propose &lt;change-id&gt; &lt;goal&gt;"] --> a1["AUTO (Planning): Isolated worktree, draft plan, validation, independent plan review, routine fixes, plan-only freeze"]
  a1 --> s1{"HARD STOP — Approval Card (no code edited yet)"}
  s1 -->|"YOU: changes: ..."| a1
  s1 -->|"YOU: approve and run"| a2["AUTO (Local Delivery): Driver builds code and tests, full gates, independent read-only review, routine bug fixes, local commits"]
  a2 --> s2{"HARD STOP — Finish Card (nothing pushed to GitHub)"}
  s2 -->|"YOU: finish or finish and sync"| a3["AUTO (Ship and Closeout): Push branch, open PR, CI, merge, archive and receipt PR, close issue, retire worktree, optional skill sync"]
  a3 --> s3(["HARD STOP — Done (never starts next change automatically)"])
```

### Quick Reply Vocabulary

| When you see... | Reply | Effect |
| :--- | :--- | :--- |
| **Fresh Supervisor session** | Paste the 1-line prompt from `projects/<name>/TRAIN.md` | Reconciles state, resumes monitoring, or shows the next Decision Card |
| **Ready to start a brief** | `/openspec-propose <change-id> <1-2 sentence goal or brief path>` | Drafts, validates, reviews, and freezes the plan (reusing the pre-minted `change_id`) |
| **Approval Card** | `approve and run` | Approves the exact frozen plan **and** grants bounded local execution |
| **Approval Card** *(inspect first)* | `approve` | Approves the plan only; waits for `/openspec-next` |
| **Approval Card** *(needs tweaks)* | `changes: <concrete feedback>` | Revises within scope, re-reviews, and shows a fresh Approval Card |
| **Finish Card** | `finish` *(or `finish and sync`)* | Publishes PR, merges after CI, archives receipt, closes issue, cleans up (and syncs skills) |
| **Waiting PR checkpoint** | `continue` | Re-checks the exact protected PR head and resumes closeout |
| **Decision / Choice Card (`A`, `B`, ...)** | `A1` *(or `B2`)* | Applies your chosen trade-off unambiguously across parallel Drivers and earlier cards (`X1` is recommended per [Operator Voice](../_meta/voice.md)) |

### Minimum Working Prompts — Sequential vs. Parallel Wave

Use these reference prompts when starting a fresh Supervisor session (standing rules in `AGENTS.md`, `PROJECT.md`, harness adapters, and [Operational Pitfalls](../runbooks/pitfalls.md) are loaded automatically from disk):

**Sequential (single change — also pinned at the top of `projects/<name>/TRAIN.md`):**

```text
Act as Supervisor for projects/<name> per AGENTS.md. Reconcile live state, resume monitoring if work is in flight, or present the next Decision Card.
```

**Parallel Wave (preferred — generate real IDs, zero placeholders):**

```sh
node scripts/wiki.mjs wave-plan --project <name> --emit-prompt
```

Use the generated prompt directly so every `<change_id>` is verified and `overlap-check` is already satisfied.

**Parallel Wave (skill-portable — works in starter vaults without `runbooks/supervisor-dispatch.md`):**

```text
Act as Release-Train Supervisor for projects/<name> using the release-train-supervisor skill.
Reconcile live state, run wave-plan and overlap-check, and launch the recommended disjoint briefs in parallel.
Monitor reactively, auto-relay on-brief freeze-ready continuations internally, and interrupt me only at verified finish-ready or a real governance gate.
```

**Parallel Wave (full vault-runbook variant — requires `runbooks/supervisor-dispatch.md` and real IDs from `wave-plan`):**

```text
Act as Release-Train Supervisor for projects/<name> (and projects/wiki) per AGENTS.md and runbooks/agent-dispatch-contract.md (full rules: runbooks/supervisor-dispatch.md §7).
Reconcile live state, verify overlap-check, and launch these verified disjoint briefs in parallel: <REAL_ID_A>, <REAL_ID_B>.
Monitor reactively, auto-relay on-brief freeze-ready continuations internally, and interrupt me only at verified finish-ready or a real governance gate.
```

Append wave-only exceptions (such as reopening an existing issue or overriding a reviewer config for one wave) on a short extra bullet only when needed. *(See also [[scaffold-portable-supervisor-contract-and-agent-docs-01mae7eqr8jaw75fdt4hagjnvr]] for the Option A scaffold rollout.)*

### Exceptions-Only Modifiers

State modifiers **only** when departing from standing defaults:
- `draft only` — stop with an uncommitted draft before freeze
- `no commits` — hold local commits for manual inspection
- `group 1` — cap execution to one named task group
- `keep the worktree` — retain the worktree after closeout
- `task-guided` — override default Goal-First mode (see Section 2)
- `explicit` — require per-run confirmation for paid reviews instead of bounded automatic caps

### Host Command Spelling

| Host | Skill prefix | Notes |
| :--- | :--- | :--- |
| **Hermes / direct Claude Code** | `/openspec-*` | Use `/skill <name>` in Hermes if a built-in slash command collides |
| **Codex CLI** | `$openspec-*` | `/` triggers Codex built-in TUI commands (see [Codex Adapter](../runbooks/adapters/codex.md)) |
| **Claude marketplace plugin** | `/openspec-development:openspec-*` | Plugin-qualified slash form |

---

## 2. Writing 1-Page Briefs That Converge

Planning spirals happen when scope, failure alternatives, pinned facts, or pass rules are left implicit and negotiated during review. Lock these seven points in `briefs/<slug>-<ulid>.md` before `/openspec-propose`:

1. **State the fail-closed alternative inside the goal.** Name what happens if the preferred outcome cannot qualify (for example, *"if X cannot qualify, stay on Y and report options"*). A failed probe becomes a planned outcome rather than a crisis.
2. **Separate Hard Invariants from Adaptable Legacy Assumptions.**
   - *Hard invariants:* safety, isolation, and required capabilities that cannot weaken without operator consent.
   - *Adaptable legacy assumptions:* older layouts, CLI flags, or legacy assertions the Driver should update toward the target rather than fail closed on.
3. **Keep mechanisms out of briefs and plans.** State *what* must be true and *how* it is accepted, not *how* to implement it—unless the mechanism itself is a safety or authority boundary.
4. **Split Planning Acceptance from Execution Acceptance.** Planning acceptance is checkable from documents before freeze; execution acceptance is proved only by runnable gates and tests. Keeping them distinct keeps planning review bounded and monotonic.
5. **Pin facts before propose from read-only checks.** Verify package versions, tags, commit SHAs, and runtime floors with read-only registry/git readback or disposable-scratch probes—never from memory—and require re-verification before propose.
6. **Default to Goal-First mode.** Use Goal-First whenever a change has a single verifiable outcome. Ask for `task-guided` explicitly only when strict execution order, a prescribed method, or staged external/destructive authority applies.
7. **Never write ambiguous "stop on a failed check" clauses.** Routine in-scope test, doc, or review failures should auto-enter bounded correction cycles instead of stopping at cycle 0.
8. **Prefer behavioral durability and optional Target Test Seam(s).** Describe observable behavior and, when helpful, name the **Target Test Seam(s)** (module, CLI command, or contract boundary) where regression tests should attach. Avoid pinning volatile line numbers or transient internal helper names that rot on the first edit.

### Pre-Propose Frontier Grilling (`➡️` Defaults)

Before invoking `/openspec-propose` on an ambiguous brief, surface **only the unresolved frontier decisions**—one short question per open fork, with the recommended default marked `➡️`:

- *Example:* `Storage format? ➡️ Plain Markdown frontmatter | SQLite sidecar`
- Skip anything already settled by `PROJECT.md`, [Architecture Decisions](../decisions/README.md), or [Out of Scope](../decisions/out-of-scope/README.md).
- Once the operator accepts the `➡️` defaults (or overrides one), fold the answers into the brief and run `/openspec-propose`.

---

## 3. What Runs Automatically vs. What Never Auto-Approves

Routine bugs inside scope and budget never wake you up. The Supervisor and Driver only interrupt you for a real governance decision (see [Supervisor Dispatch](../runbooks/supervisor-dispatch.md)).

```mermaid
flowchart TD
  issue["Something fails during work"] --> kind{"Routine code, test, or doc bug inside scope?"}
  kind -->|"Yes"| budget{"Correction budget remaining?"}
  budget -->|"Yes"| autofix["Driver fixes automatically, re-tests, and re-reviews"]
  autofix --> ok["Back on track — operator not interrupted"]
  budget -->|"No"| card["Stop safely and emit a numbered Decision Card"]
  kind -->|"No (safety, scope, cost, or authority decision)"| card
  card --> reply["Operator replies with unique card code (e.g. A1, B2; X1 recommended)"]
  reply --> resume["Supervisor relays decision and resumes reactive monitoring"]
```

**Things that NEVER auto-approve (always human-only):**
- Goal or hard-invariant trade-offs, dropping a required capability, or weakening a test, security check, or safeguard
- Frozen-plan approval (`approve` / `approve and run`) whenever the frozen `Goal Contract` drifts from the dispatched brief's goal, scope, or invariants (on-brief plans passing strict validation + `0`-finding `charter-v1` review auto-continue under 1-Touch Goal-Locked Autopilot)
- Paid external runs above configured automatic caps, explicit per-run overrides, temporary tunnels, or external QA
- Real security or CI findings requiring a code edit or an explicit PR-thread disposition
- `finish`, remote pushes, PR merges, or issue closure
- Changing installed live profile skills (unless explicitly pre-bundled in the project's standing `finish` grant)

---

## 4. Fresh-Session Rollover & Profile Hygiene

### When to Rotate Sessions (5-Step Phase-Boundary Tree)

Start a fresh session at clean phase boundaries (`freeze -> execute`, `execute -> finish`, `change N -> change N+1`) or whenever context exceeds ~60%:

1. **Confirm state is on disk:** Active brief frontmatter (`briefs/now/<change_id>.md`), local commits, and OpenSpec records reflect the exact checkpoint.
2. **Close idle Driver panes:** Do not leave completed-phase TUIs running in the background.
3. **Start a clean session** rooted in the wiki (Supervisor) or the change worktree (Driver).
4. **Re-anchor with 1 line:** Paste the 1-line resume prompt from `projects/<name>/TRAIN.md` (Supervisor) or the footer starter prompt (Driver)—never hand-summarize chat history.
5. **Reconcile before acting:** Run `node scripts/wiki.mjs reconcile` and confirm live git/GitHub parity before dispatching the next phase.

### Profile & Skill Hygiene

- **Verify synced skills in a fresh session:** harnesses such as Hermes cache loaded skill text per session. After `sync-skills` or local installs, byte-compare installed files against the source/commit pin and verify loading in a fresh session.
- **Pin upstream OpenSpec skills to immutable commit SHAs:** avoid moving refs so updates cannot silently mix CLI and skill versions.
- **Isolate tests from ambient live profiles:** packaging, installer, and CLI tests must isolate `HOME`, `HERMES_HOME`, `XDG_CONFIG_HOME`, `CLAUDE_CONFIG_DIR`, and `CODEX_HOME` in disposable scratch directories.
- **Keep Hermes curator locks on upstream skills only:** locking repo-owned companion skill paths causes false positives when editing those paths inside the repository; protect repo companions with write-approval guards instead.

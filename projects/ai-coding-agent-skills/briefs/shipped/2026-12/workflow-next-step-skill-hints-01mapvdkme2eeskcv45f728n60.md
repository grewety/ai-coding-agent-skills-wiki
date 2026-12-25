---
title: "Change Brief — Add advisory next-step skill hints at workflow milestones and onboarding docs"
type: brief
project: ai-coding-agent-skills
slug: workflow-next-step-skill-hints
change_id: workflow-next-step-skill-hints-01mapvdkme2eeskcv45f728n60
github_issue: "1022"
lane: shipped
status: shipped
stage: propose
priority: 40
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/scripts/decision-gate-bridge.mjs, skills/delivery-operations/release-train-supervisor/scripts/wave-train.mjs, skills/software-development/capability-wireframes/SKILL.md, skills/software-development/openspec-delivery/SKILL.md, skills/software-development/openspec-next/SKILL.md, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, docs/getting-started.md, docs-lab/start/overview.md, docs-lab/start/quickstart.md, tests/
prs: "1023, 1024"
next_action: "Add read-only /release-train-supervisor next [<project>] entrypoint, concise end-of-stage advisory skill handoff hints across workflow SKILL.md files, state-aware wiki.mjs nextHint output, and a Stage -> Skill onboarding table"
worktree_head: null
updated: 2026-12-25
shipped_date: 2026-12-25
shipped_commit: d32a218aa7c1a37c0dbfa34aa4819bb2274ba304
receipt_sha256: none
summary: "Added read-only /release-train-supervisor next entrypoint, standardized <=5-line Next-step hints across 6 workflow skills, backward-compatible wiki.mjs nextHint JSON, Stage-to-Skill onboarding tables, and synchronized 1.34.0/1.26.0/1.42.0 versions (#1022, PR #1023/#1024)"
---

# Change Brief: Add advisory next-step skill hints at workflow milestones and onboarding docs

## Goal

Help casual and returning operators move smoothly between stages of the `ai-coding-agent-skills` framework by having agents offer brief, accurate, non-authoritative **next-step skill suggestions** (what to run next and why) right when a workflow milestone completes—without bloating `AGENTS.md`, without nagging during casual Q&A, and without weakening explicit-authority boundaries.

## Verified Findings

Inspected at `grewety/ai-coding-agent-skills` commit `144a3720`:

- **Transitions between skills are implicit for casual users:** Each stage-owning skill (`wiki-delivery-sync`, `capability-wireframes`, `openspec-delivery`, `openspec-next`, `autonomous-implementation-review`, `release-train-supervisor`) documents its own internal rules thoroughly, but does not instruct the agent to offer a concise, human-friendly pointer to the next logical skill once a milestone completes (for example, pointing to `release-train-supervisor` or `openspec-delivery` after promoting briefs and running `wave-plan`).
- **`TRAIN.md` proves the pattern works:** `projects/<name>/TRAIN.md` already embeds a non-authoritative resume/wave-train command hint (`This guidance grants no authority`), which enables agents to surface exact syntax accurately—yet equivalent deterministic hints are missing from CLI milestone outputs (`wiki.mjs brief-new`, `brief-move`, `wave-plan`, `brief-ship`) and from the stage-owning `SKILL.md` handoff sections.
- **No compact Stage → Skill cheat sheet in onboarding docs:** `docs/getting-started.md` and `docs-lab/start/` explain roles and layers well, but lack a single scannable **Stage → Skill → Why** reference table for cold-start sessions where an operator asks *"where do things stand / what should I run next?"*.
- **Sequencing note:** Active Wave 7 brief `headroom-domain-splits-01mapn3ckpmca6619f1qs95ags` is refactoring `skills/delivery-operations/wiki-delivery-sync/scripts/`; sequence this brief after Wave 7 merges if promoted before Wave 7 closes.

## Scope

### 1. New read-only `/release-train-supervisor next [<project>]` cold-start entrypoint
Give casual and returning operators a single short starting command in any new session (`argument-hint: "[next [<project>] | wave-train [<project>] [max-waves=<n>] [max-wall-hours=<h>] [auto-promote=true|false]]"`):
- **Strictly read-only & zero side effects:** Never claims leases, never modifies files or lanes, never launches Drivers, and never converts into automatic continuation.
- **State-driven guidance:** Inspects live vault state (`hot.md`, `briefs/{now,next,later,parked}/`, `wiki.mjs reconcile`, and `wiki.mjs wave-plan --readiness-lint --json` for `<project>` or all projects) and returns a compact **"Where you are & how to continue"** summary naming the exact next 1–2 skills and why:
  - Active work in `briefs/now/` → suggest `/release-train-supervisor` (resume monitoring/closeout) or `openspec-delivery` for that specific change.
  - Ready queue in `briefs/next/` (`mode: "parallel"` / `"single"`) → suggest `/release-train-supervisor` (manual 1-wave), `/release-train-supervisor wave-train <project>` (bounded train), or `openspec-delivery` / `openspec-next` (single manual change).
  - Empty `briefs/next/` with `briefs/later/` candidates → suggest `wiki-delivery-sync` (`brief-move --lane next`) or `capability-wireframes` (for UI-facing briefs).
  - Empty lanes or dirty/blocked readiness → explain the exact blocker and suggest `wiki-delivery-sync` (`brief-new`) or `openspec-explore` / `openspec-propose` to shape the next brief.
- Validate literal `next [<project>]` arguments deterministically alongside `wave-train` in `release-train-supervisor/scripts/` (`decision-gate-bridge.mjs` / `wave-train.mjs`) with unit tests.

### 2. Standardized `## Next-step hints` block in stage-owning `SKILL.md` files (Primary home)
Add a compact (3–5 line), uniform advisory handoff block to each workflow `SKILL.md` covering **only its immediate outgoing transitions**:
- `skills/delivery-operations/wiki-delivery-sync/SKILL.md`:
  - After `brief-new` (`later`) → suggest `capability-wireframes` (for human-facing UI changes) or `brief-move --lane next` when ready to queue.
  - After `brief-move` (`next`) / `wave-plan` → suggest `release-train-supervisor` (manual 1-step resume vs. bounded `wave-train <project>`) for multi-brief/parallel queues, or `openspec-delivery` / `openspec-next` for a single manual change.
  - After `brief-ship` → suggest `wiki.mjs wave-plan` to inspect the next wave.
- `skills/software-development/capability-wireframes/SKILL.md`:
  - After wireframe approval → suggest `openspec-delivery` / native proposal (`openspec-propose`) or promoting the brief via `wiki-delivery-sync`.
- `skills/software-development/openspec-delivery/SKILL.md` and `skills/software-development/openspec-next/SKILL.md`:
  - After proposal/spec approval → suggest implementation (`openspec-next` / `openspec-delivery`) or independent review (`autonomous-implementation-review`).
  - After verified closeout → suggest `wiki-delivery-sync` closeout (`brief-ship`) when coordinated by a wiki.
- `skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md`:
  - After zero-finding verdict → suggest `git-commit-message` / `openspec-delivery` finish or archive gate.
- `skills/delivery-operations/release-train-supervisor/SKILL.md`:
  - At clean halt / empty queue → suggest `wiki-delivery-sync` intake (`brief-new` / promoting from `later/`) or `wave-recap` review.
- **Cross-host syntax neutrality:** Phrase suggestions with **intent + canonical skill name** (and note host-native trigger syntax such as `/skill` or `$skill` only as examples), so guidance works cleanly across Antigravity, Codex CLI, Claude Code, and Hermes.

### 3. Guardrails against noisy or unauthorized suggestions
Encode three explicit rules in the hint blocks (and onboarding docs):
- **Milestone-only trigger:** Emit a 1-line hint only at a completed workflow milestone—never during general Q&A, code reading, or mid-debugging.
- **Brevity cap:** Offer at most 1–2 concrete next options, each stating *which skill* and *why / trade-off* in one line.
- **Strict non-authority boundary:** Explicitly state that next-step hints are advisory only; an agent MUST NEVER auto-invoke the next skill or infer Git, GitHub, spend, or dispatch authority from a hint.

### 4. Deterministic, state-aware advisory hints in `wiki.mjs` CLI output
- Extend `wiki-briefs.mjs` (`brief-new`, `brief-move`, `brief-ship`) and `wiki-wave.mjs` (`wave-plan`) to emit a concise, backward-compatible advisory hint (`nextHint` field in `--json` output and optional 1-line `Next:` footer in non-JSON human output where appropriate) derived strictly from live lane/wave state (`mode: "parallel" | "single" | "empty"`).
- Keep all existing `--json` keys and CLI stdout contracts backward-compatible (`brief-new` raw change-ID output must remain parseable by existing scripts/tests—gate human hints cleanly or emit in structured JSON/verbose output without breaking callers).

### 5. Compact `Stage → Skill` cheat sheet in onboarding docs
- Add a concise 6–7 row **Stage → Skill → When / Why** quick-reference table to `docs/getting-started.md` and `docs-lab/start/overview.md` (cross-linked from `docs-lab/start/quickstart.md`), keeping `AGENTS.md` minimal (no bulky skill catalog dumped into every-turn root `AGENTS.md`).

### 6. Synchronized metadata, packaging, and tests
- Update affected skill versions, `CHANGELOG.md`, `.claude-plugin/marketplace.json`, and documentation/packaging tests per `PROJECT.md` (keeping `wiki-delivery-sync` CLI package version aligned if scripts change).
- Add unit tests verifying `nextHint` generation across `brief-new`, `brief-move`, `wave-plan` (`parallel`, `single`, `empty`), and verifying that existing plain-stdout contracts remain unbroken.

## Hard Invariants

- **Advisory only — zero implicit authority:** Next-step hints must never auto-chain skills, auto-promote briefs, or grant Git/GitHub/dispatch/spend authority.
- **Zero `AGENTS.md` bloat:** Do not add a full skill matrix to root `AGENTS.md` or violate Codex's cumulative `32,768` B `AGENTS.md` chain budget.
- **Backward-compatible CLI stdout:** Existing callers parsing single-line stdout from `wiki.mjs brief-new`, `brief-move`, `brief-ship`, and `wave-plan --json` must continue passing unchanged.
- **Cross-agent portability:** Guidance must stay host-neutral (Antigravity, Codex CLI, Claude Code, Hermes) and avoid assuming a single slash-command prefix.
- Keep `npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `npm run check:candidate` green across Linux, macOS, and Windows.

## Non-Goals

- Adding automatic skill chaining or unattended lifecycle hooks that invoke the next skill without operator confirmation.
- Turning `git-commit-message` into an OpenSpec-only skill (keep `git-commit-message` workflow-neutral outside active OpenSpec changes).
- Replacing `release-train-supervisor` Decision Cards or `TRAIN.md` resume lines.

## Done Looks Like

- Running `/release-train-supervisor next` (or `$release-train-supervisor next [<project>]`) in a fresh session performs a read-only inspection and returns a crisp, accurate recommendation of which skill(s) to invoke next and why—with zero mutations or launches.
- Completing a milestone in any workflow skill produces a crisp 1-line advisory suggestion naming the next logical skill(s) and why, without nagging during general Q&A.
- `wiki.mjs` provides deterministic, state-aware advisory `nextHint` metadata without breaking existing stdout/JSON consumers.
- `docs/getting-started.md` and `docs-lab/start/overview.md` contain a scannable **Stage → Skill** table for casual operators and cold-start sessions.
- All packaging, documentation, unit, OpenSpec, and candidate checks pass across Linux, macOS, and Windows.

## Planning and evidence

Proposal and issue binding are pending. Use this full identity (`workflow-next-step-skill-hints-01mapvdkme2eeskcv45f728n60`) for the native proposal and any later archive. Keep execution tasks and delivery evidence with native OpenSpec.

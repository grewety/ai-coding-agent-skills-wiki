---
title: Change Brief — Comprehensive Beginner & Autonomous Orca/Herdr Operations Guide
type: brief
project: ai-coding-agent-skills
slug: comprehensive-beginner-and-autonomous-workflow-guide
change_id: comprehensive-beginner-and-autonomous-workflow-guide-01m9fypb8q753t7e3yke35tsfr
github_issue: 509
lane: shipped
status: shipped
stage: merged
prs: "512, 514"
worktree_head: e17c37d27e13ddc4c70bba01eaedf8922cfd4e88
next_action: "PR #512 merged at e17c37d2; waiting for Wave 61 batched OpenSpec archive PR"
track: feature
priority: 98
depends_on: none
scope_paths: docs/getting-started.md, docs/autonomous-workflow-guide.md, README.md, tests/documentation.test.mjs
scope_specs: none
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 0863f4831ffaa3125db3e96c7f9f7164f03194d3
receipt_sha256: none
summary: "Expanded docs/getting-started.md into a Day-1 onboarding guide, added docs/autonomous-workflow-guide.md covering bounded Wave-Trains, Orca Mode A/B + rotation + heartbeat, Herdr POSIX/Windows Core, worktree lifecycle hooks, and Trusted GitHub Issue Intake, cross-linked in README.md and verified in tests/documentation.test.mjs (Issue #509, PR #512 at e17c37d2, Archive PR #514 at 0863f483)."
---

# Change Brief: Comprehensive Beginner & Autonomous Orca/Herdr Operations Guide

## Goal

Give a completely new ("zero-context / clueless") user a clear, self-contained, step-by-step guide explaining how the entire OpenSpec + Operational Delivery Wiki + Zero-Touch Wave-Train system works end-to-end—including concrete, up-to-date walkthroughs of the autonomous `orca.dev` and `herdr.dev` integrations shipped across the latest waves:

1. **Upgrade `docs/getting-started.md` from a 45-line stub into a clear Day-1 "Start Here" Onboarding Guide:**
   - Plain-English explanation of the 3-layer architecture (Product Repo vs. Operational Delivery Wiki vs. Local Host XDG/AppData), with clear Mermaid diagrams and a "what each role actually does" table (Operator, Supervisor, Driver, Independent Reviewer).
   - Step-by-step Day-1 walkthrough from zero to first shipped change: prerequisites (Node 22+, Git, `core.longpaths` on Windows), installing the skills & bootstrapping the wiki (`install.sh` / `install.ps1` / `npx @grewety/delivery-wiki init`), registering a repo (`project-add`), verifying setup (`doctor` / `reconcile`), and running the first change from 1-page Brief -> Plan Freeze -> Autonomous Build & Independent Review -> Merge & Archive.
   - Preserve all existing progressive setup prompts (Stage 1 / Stage 2 / Stage 3) and required link anchors tested by `tests/documentation.test.mjs`.
   - Include a plain-English glossary and concise "What to do if something stops / Common Mistakes" FAQ.
2. **Create `docs/autonomous-workflow-guide.md` — Comprehensive Autonomous Zero-Touch & Orca/Herdr Guide:**
   - **End-to-End Autonomous Wave-Train Loop:** Walk through the exact lifecycle of a bounded Wave-Train (`briefs/next/` -> `overlap-check` & `wave-plan` -> parallel isolated Driver worktrees -> `check-candidate.mjs` self-gate -> independent read-only review -> ordered Refinery merge -> batched OpenSpec archive -> `wave-recap` 7-question retrospective -> `0%`-context foreground Supervisor rotation).
   - **Autonomous `orca.dev` Integration (Latest Qualified Architecture):**
     - **Mode A (Native `orca orchestration`):** Implicit runs, `worker-start`, short `<= 500`-char pointer `--spec` to off-git `phase-brief.md`, push mailbox wakeups (`question`, `worker_done`, `escalation`), `orchestration send` / `reply` / `worker-stop`.
     - **Mode B (`orca-cli` Terminal Host):** `terminal send --wait-submit`, `terminal wait --for tui-idle --timeout-ms`, `terminal read --screen`.
     - **Foreground Visible YOLO Supervisor Rotation:** `orca terminal create/split` + `set-pane-title` + `switch` + automatic stale Supervisor pane cleanup (`closeOldPanes: true`, keeping active Driver panes and operator shells untouched) and universal verified YOLO flags (`agy --dangerously-skip-permissions`, `codex --dangerously-bypass-approvals-and-sandbox`, `claude --dangerously-skip-permissions`, `grok --always-approve`).
     - **Dormant Heartbeat Scheduling:** Wiring the `wiki.mjs` `heartbeat` subcommand with `Orca AutomationService --precheck`.
   - **Autonomous `herdr.dev` Integration (POSIX & Windows Herdr Core):**
     - POSIX `herdr 0.9.5+` (`herdr agent get`, `herdr agent wait --timeout` fast wakeup + Supervisor timeout floor, `herdr pane`, `herdr tab close`).
     - Native Windows Herdr Core (`hc.exe 0.1.23`, `hc server status`, `hc ls`, `hc wait`, `hc send`, `hc kill`, `hc rm`, `codex --no-daemon`, and the Windows `--add-dir` NTFS ACL rule).
     - Strict concurrent-runtime isolation rule (never run Orca and Herdr concurrently against the same clone or wiki checkout—use separate clones and isolated `RECORDS_ROOT`/`CACHE_ROOT`).
   - **Portable Worktrees & 4-Stage Lifecycle Hooks:** `scripts/worktree-lifecycle.mjs` (`create`, `retire`, `hook`), Worktrunk compatibility, Windows `node_modules` junctions, and `after_create`/`before_run`/`after_run`/`before_remove` hooks.
   - **Safety Guardrails, Kill-Switches & Trusted GitHub Issue Intake:** How `wave-train.pause`, Decision Cards (`A1`–`A4`), budget & circuit-breaker caps (`roi_floor`, `portfolio-digest`), and the two-stage Trusted GitHub Issue Intake model (`briefs/later/` quarantine -> pinned `trusted_approvers` + `wave:approved` / `/wave-approve` + body-hash pinning -> `briefs/next/`) protect public repositories.
3. **Cross-link from `README.md` (`Active guides` table) and update `tests/documentation.test.mjs`:**
   - Add `docs/autonomous-workflow-guide.md` to `README.md`'s Active Guides table and link it prominently from `docs/getting-started.md`.
   - Extend `tests/documentation.test.mjs` to validate `docs/autonomous-workflow-guide.md` links, relative references, and key Orca/Herdr/beginner coverage contracts without breaking existing doc checks.
4. **Author OpenSpec artifacts (`scope_specs: none`)** under `openspec/changes/comprehensive-beginner-and-autonomous-workflow-guide-01m9fypb8q753t7e3yke35tsfr/`.

## Scope

1. Upgrade `docs/getting-started.md` into a comprehensive beginner onboarding guide.
2. Add `docs/autonomous-workflow-guide.md` documenting the full autonomous workflow, Orca (`orca.dev`) integration, Herdr (`herdr.dev`) POSIX & Windows Core integration, worktree lifecycle hooks, and safety/intake guardrails.
3. Cross-link from `README.md` and cover the new guide in `tests/documentation.test.mjs`.
4. Author OpenSpec artifacts (`proposal.md`, `design.md`, `tasks.md`, `.openspec.yaml`) with `scope_specs: none`.

## Hard Invariants

- Every CLI command, flag, file path, and Mermaid diagram in both guides MUST match the live repository implementation and packaged references (`skills/delivery-operations/release-train-supervisor/references/{orca,herdr,wave-train}.md`, `docs/delivery-operations.md`, `scripts/worktree-lifecycle.mjs`)—never invent unsupported flags or private machine paths.
- Keep `docs/getting-started.md` compatible with all existing assertions in `tests/documentation.test.mjs` (including Stage 1/2/3 prompts and existing anchor targets).
- Do NOT touch `skills/**`, `scripts/**`, `packages/**`, `openspec/specs/**`, `tests/well-known-skills.test.mjs`, or `docs/delivery-operations.md` (100% disjoint for parallel Wave 61 execution with the Issue Intake brief).

## Non-Goals

- Changing skill runtime code or CLI flags.
- Duplicating the low-level JSON schema reference already maintained in `docs/delivery-operations.md` (link to it instead).

## Done Looks Like

- A first-time user can read `docs/getting-started.md` and `docs/autonomous-workflow-guide.md` and understand the complete OpenSpec + Delivery Wiki + Autonomous Orca/Herdr workflow without needing to read source code or internal runbooks.
- `node --test tests/documentation.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs` pass with zero warnings and zero headroom alerts.

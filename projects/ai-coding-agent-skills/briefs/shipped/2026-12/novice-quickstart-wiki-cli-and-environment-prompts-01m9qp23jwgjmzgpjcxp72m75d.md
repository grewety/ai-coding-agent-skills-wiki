---
title: Change Brief — Novice Sample-Project Quickstart, npx Delivery-Wiki CLI Clarity & Environment/Orca/Herdr Setup Prompts
type: brief
project: ai-coding-agent-skills
slug: novice-quickstart-wiki-cli-and-environment-prompts
change_id: novice-quickstart-wiki-cli-and-environment-prompts-01m9qp23jwgjmzgpjcxp72m75d
github_issue: 923
lane: shipped
status: shipped
stage: pr-checks
prs: "925, 926"
worktree_head: 81532f6e59b60d9a5cfce14d23476ed3fd91d6a3
next_action: "Wait for PR #925 checks and merge, then run batched archive PR"
priority: 92
depends_on: none
scope_paths: docs-lab/start/environment-preparation.md, docs-lab/start/installation.md, docs-lab/start/quickstart.md, docs-lab/customize/project-config.md, docs-lab/customize/reviewer-and-worker-backends.md, docs-lab/multi-repo/delivery-wiki-and-skills.md, docs-lab/multi-repo/zero-footprint-fork-contributions.md, docs-lab/reference/cli.md, docs/getting-started.md, docs/delivery-operations.md, docs/openspec-installation.md, tests/documentation.test.mjs
scope_specs: local-skill-installation
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: c97fe94ff9f2c9caea6b5674234c85bf48a942c1
receipt_sha256: none
summary: "Novice sample-project quickstart, explicit npx @grewety/delivery-wiki CLI usage, _meta/local.md examples, and environment/Orca/Herdr setup prompts"
---

# Change Brief: Novice Sample-Project Quickstart, `npx @grewety/delivery-wiki` Clarity & Environment/Orca/Herdr Setup Prompts

## Goal

Make onboarding effortless for first-time users across both `docs-lab/` (published Pages site) and `docs/` by: (1) always clarifying `npx @grewety/delivery-wiki` (and in-vault `node scripts/wiki.mjs`) instead of confusing bare `delivery-wiki` calls, (2) delivering a concrete, chronological sample-project quickstart showing skill installation timing plus exact working directory and modified files at every step, (3) providing concrete `_meta/local.md` configuration examples, and (4) supplying copy-pasteable prompts to guide coding agents through setting up OpenSpec, delivery-wiki, `_meta/local.md`, `orca.dev`, and `herdr.dev` environments safely.

## Scope

1. **Remove bare `delivery-wiki` ambiguity (`docs-lab/reference/cli.md`, `docs-lab/multi-repo/delivery-wiki-and-skills.md`, `docs-lab/multi-repo/zero-footprint-fork-contributions.md`, `docs-lab/customize/project-config.md`, `docs/delivery-operations.md`, `docs/openspec-installation.md`):**
   - Explain clearly up front in CLI/wiki docs that `npx @grewety/delivery-wiki <command> ...` downloads/runs the published package anywhere without global installation, whereas inside an already-initialized/cloned vault you run `node scripts/wiki.mjs <command> ...` (and only use bare `delivery-wiki ...` if you separately installed the npm package globally).
   - Replace or qualify bare `delivery-wiki ...` command examples across `docs-lab/` and `docs/` so every command block works copy-paste out of the box via `npx @grewety/delivery-wiki ...` (or `node scripts/wiki.mjs ...` when explicitly shown inside the vault).
2. **Novice sample-project quickstart with explicit choreography (`docs-lab/start/quickstart.md`, `docs/getting-started.md`, `docs-lab/start/installation.md`):**
   - Structure `docs-lab/start/quickstart.md` around an approachable sample project walkthrough (e.g. `acme-notes` alongside optional `delivery-wiki`), including a clean Mermaid `flowchart` illustrating the sequence.
   - Show the **exact chronological timeline** including **where/when to install the skills** (`openspec-development`, optional `autonomous-orchestration`, `delivery-operations`, `intent-driven-testing`) between host prerequisite verification (`node`, `git`, `openspec@2.4.1`) and project initialization (`openspec init --scope project --tools ...`).
   - For **every script/command step**, explicitly state:
     - **Which directory** you `cd` into before running it (e.g., workspace parent folder, product repo root, linked change worktree, or external delivery-wiki vault root), and
     - **Which files are created or modified** at that step (e.g., global `~/.agents/skills/` vs project `openspec/config.yaml`, `openspec/changes/<change_id>/{proposal,design,tasks}.md`, vault `projects/<key>/PROJECT.md` & `briefs/...`, gitignored `_meta/local.md`).
   - Preserve all `docs-lab/README.md` formatting invariants (`build-docs-site.mjs` parser rules: single-line paragraphs, valid `#{1,3}` headings, valid relative links/anchors, and keeping exact 21-page count in `docs-lab/` so `tests/docs-site.mjs` passes unchanged).
3. **Concrete `_meta/local.md` examples & coding-agent environment/`orca.dev`/`herdr.dev` setup prompts (`docs-lab/multi-repo/delivery-wiki-and-skills.md`, `docs-lab/start/environment-preparation.md`, `docs-lab/customize/reviewer-and-worker-backends.md`, cross-linked from `docs/getting-started.md`):**
   - Provide realistic, copyable `_meta/local.md` example(s) matching the `vault-local.md` frontmatter schema (`projects:` binding, canonical `repository_root`, host runtime roots, CLI inventory, role routing for Codex/Claude/Antigravity, `orca-managed` vs `external-adr005` policy) with explicit reminders that `_meta/local.md` stays gitignored and never stores secrets/tokens.
   - Add ready-to-copy **Coding Agent Setup Prompts** covering:
     - **Host, OpenSpec, skills, delivery-wiki & `_meta/local.md` onboarding:** prompts instructing the agent to inspect/probe read-only first, preview every root change (`--dry-run`), verify `.gitignore` coverage (`git check-ignore`, `git ls-files --stage`), and write `_meta/local.md` only after explicit approval.
     - **`orca.dev` & `herdr.dev` environment setup and qualification:** step-by-step agent prompts and verification checklists guiding users/agents to set up and qualify **Orca** (`https://orca.dev/`, CLI / `orchestration` / `orca-cli` skill guides, `node scripts/orca-driver-adapter.mjs resolve` or host discovery, live pane verification) and **Herdr** (`https://herdr.dev/`, CLI / `herdr tab/pane/agent` readiness, and Windows Core profile qualification where applicable) cleanly before dispatching supervised work.
4. **Documentation contract assertions (`tests/documentation.test.mjs`):**
   - Verify no bare unqualified `delivery-wiki ` CLI code-block examples remain across `docs-lab/` and `docs/` (`npx @grewety/delivery-wiki` or explicit global install note required).
   - Verify `docs-lab/start/quickstart.md` teaches skill installation timing, explicit working directory context for commands, and created/modified file paths, and that `docs-lab/` + `docs/` contain concrete `_meta/local.md` examples and copyable agent setup prompts for environment onboarding, `orca.dev`, and `herdr.dev`.
   - Preserve existing assertions in `tests/documentation.test.mjs` and `buildDistribution` (`tests/docs-site.mjs` stays 21 pages, all anchors resolve, valid Mermaid syntax).

## Hard Invariants

- Keep `docs-lab/` page count at 21 (`tests/docs-site.mjs:38`), keep every paragraph on one source line per `docs-lab/README.md`, and keep every link/heading compatible with `scripts/build-docs-site.mjs`.
- Never place credentials, private machine paths containing real local user home directories, or unintended auto-write grants into examples/prompts.
- Do **not** modify `scripts/build-docs-site.mjs`, `scripts/render-mermaid.mjs`, or `tests/docs-site.mjs` so this change remains strictly file-disjoint from `render-docs-mermaid-diagrams-01m9qp23br1p8bwn0cvb74yrnf`.
- Do **not** expand `README.md` (`tests/documentation.test.mjs` `<= 300` lines / `<= 16,000` bytes).

## Non-Goals

- Do not alter runtime CLI behavior in `scripts/` or skill code outside documentation and `tests/documentation.test.mjs`.
- Do not add new `docs-lab/` pages or standalone `tests/*.test.mjs` files.

## Done Looks Like

- Every `delivery-wiki` example in `docs-lab/` and `docs/` is crystal clear (`npx @grewety/delivery-wiki ...` or in-vault `node scripts/wiki.mjs ...`).
- A novice reading `docs-lab/start/quickstart.md` (and `docs/getting-started.md`) can follow one concrete sample project end-to-end knowing when to install skills, what directory to run each command in, what files change, how a real `_meta/local.md` looks, and what prompts to paste to configure OpenSpec, the wiki, `orca.dev`, and `herdr.dev`.
- `npm test` (or `npm test -- --portable` on Windows) and `npm run build` pass with zero failures and zero headroom alerts.

---
title: Change Brief — Promote docs-lab User Guides and Deduplicate docs/ to Internal Contracts
type: brief
project: ai-coding-agent-skills
slug: docs-lab-promotion-and-docs-dedup
change_id: docs-lab-promotion-and-docs-dedup-01m9qyqvmrjxctnqabm0t1z3vp
github_issue: 932
lane: shipped
status: shipped
stage: merged
prs: "935, 937"
next_action: "Merged PR #935 at 25c312c1; awaiting #933 merge and batched archive PR"
worktree_head: 25c312c16e9659bb35cc21dbc602bbe6e1e2bfa6
priority: 90
depends_on: none
scope_paths: docs/autonomous-workflow-guide.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/configurable-backends.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/getting-started.md, docs/harnesses.md, docs/openspec-installation.md, docs/openspec-metadata.md, docs/openspec-operator-runbook.md, docs/openspec-operator-tutorial.md, docs/openspec-review-configuration.md, docs/openspec-workflow.md, docs/package-installation.md, docs/standalone-orchestration.md, docs/worker-runtime.md, docs-lab/, tests/documentation.test.mjs, tests/docs-site.mjs, tests/release-notes.test.mjs, README.md, AGENTS.md
scope_specs: local-skill-installation
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: e217fd50ff6851651730e23d525dfca9991cffcf
receipt_sha256: none
summary: "Promoted all missing user/operator guides (issue-intake, heartbeat, portfolio-digest, external schedulers, Refinery, external Hindsight isolation, multi-harness, OpenSpec 2.4.1, core.longpaths, ADR 005 recovery) into the 21-page docs-lab site and deduplicated docs/*.md to linked maintainer contracts (#932, PR #935, Archive #937)."
---

# Change Brief: Promote docs-lab User Guides and Deduplicate docs/ to Internal Contracts

## Goal

1. Promote every missing user- and operator-facing workflow from `docs/` (plus missing Hindsight episodic-memory guidance) into the 21-page `docs-lab/` published documentation site — explicitly covering public GitHub `issue-intake` (`trusted_approvers`, `wave:approved`, `/wave-approve`, `wave:hold`, `/hold`, `source_issue_sha256`, PR exclusion), `heartbeat` / `portfolio-digest` & cron/scheduler integration (`Orca AutomationService`, `POSIX cron`, `systemd`, `Windows Task Scheduler`, `Hermes cron`), Wave-Train / `Refinery` / async Decision Gate supervision, Hindsight external episodic memory isolation (`tools`-only mode, Single-Bank `/mcp/<repo-slug>/` vs Multi-Bank `wiki-shared`, Driver/Reviewer exclusions, and host-local `_meta/local.md`/secret hygiene), multi-harness manifests & OpenSpec metadata/Dataview contracts, directory discovery (`Kilo` / `Pi` / `skills.sh` / `SkillsLLM`), OpenSpec `2.4.1` `skillsScope` / `presets` / `lifecycle` / `openspec install`, and ADR 005 scratch retention / failure recovery.
2. Deduplicate `docs/*.md` by replacing repeated user walkthroughs, tutorials, and duplicated CLI examples with crisp cross-links to `docs-lab/`, retaining **only** internal contributor/maintainer contracts, mechanical version pins, architectural invariants, and test anchors in `docs/`.

## Scope

1. **Audit & Promote Missing User Guides into Existing 21 `docs-lab/` Pages:**
   - Map each missing user/operator topic into its owning `docs-lab/` page per `docs-lab/message-map.md` and `docs-lab/README.md` (`Teach Once`, single-line paragraphs, plain headings, valid relative links/anchors, exact 21-page inventory):
     - `docs-lab/guides/release-train-supervision.md` & `docs-lab/multi-repo/delivery-wiki-and-skills.md` & `docs-lab/reference/cli.md`: add `issue-intake`, `trusted_approvers`, `wave:approved` / `/wave-approve` / `wave:hold` / `/hold`, `source_issue_sha256`, `heartbeat`, `portfolio-digest`, external cron/scheduler integration, `Refinery`, `wiki-shared` vs per-repo memory bank boundaries, and async Decision Gate supervision.
     - `docs-lab/reference/supported-tools.md` & `docs-lab/start/installation.md` & `docs-lab/customize/project-config.md` & `docs-lab/customize/reviewer-and-worker-backends.md`: add multi-harness manifests (`docs/harnesses.md`), Hindsight role-gating and per-repo Single-Bank URL Lock (`/mcp/<repo-slug>/`, `tools`-only mode, no Driver/Reviewer memory mounts or `auto_recall`/`auto_retain` injection), OpenSpec metadata/Dataview schema (`docs/openspec-metadata.md`), `Kilo`/`Pi`/`skills.sh`/`SkillsLLM` discovery, `detect-agents`/`setup.mjs`, and OpenSpec `2.4.1` `skillsScope`/`githubCopilot`/`presets`/`lifecycle`/`openspec install`.
     - `docs-lab/help/troubleshooting.md` & `docs-lab/guides/planning-and-delivery.md`: add ADR 005 scratch retention, `propose-to-freeze` vs `propose-to-finish-ready`, timeout continuation, and receipt recovery.
2. **Deduplicate `docs/*.md` While Preserving Internal Contracts & Test Parity:**
   - Trim user-facing tutorials and repeated guides out of `docs/getting-started.md`, `docs/openspec-operator-tutorial.md`, `docs/claude-installation.md`, `docs/package-installation.md`, `docs/openspec-workflow.md`, `docs/delivery-operations.md`, `docs/openspec-installation.md`, and `docs/environment-preparation.md`, linking cleanly to the canonical `docs-lab/` pages.
   - Preserve internal contributor/maintainer contracts, version pins, security disclosures, and `AGENTS.md` `openspec-mechanical-companions` references; update `tests/documentation.test.mjs` (and `tests/docs-site.mjs` if needed) where duplicated assertions move from `docs/` to `docs-lab/`.

## Hard Invariants

- Preserve the exact 21-page `docs-lab/` count (`tests/docs-site.mjs:38`), single-line paragraph formatting, CSP-safe build (`npm run build`), and `README.md` line/byte caps (`<= 300` lines / `<= 16,000` B).
- Preserve all internal contributor/maintainer contracts, mechanical companion links, and release/CI verification invariants in `docs/` and `tests/documentation.test.mjs`.
- Keep `openspec/specs/local-skill-installation/spec.md` (`15,849 B`) well below `45,000 B`.

## Non-Goals

- Do not implement new GitHub PR auto-intake runtime behavior (this brief documents existing `issue-intake` / `heartbeat` / cron behavior and deduplicates docs; PR intake belongs to separate feature briefs in `briefs/later/`).
- Do not change skill runtime behavior or `scripts/` outside docs/tests.

## Done Looks Like

- All missing user/operator guides (including `issue-intake` + approval + `heartbeat`/cron) live cleanly inside the 21 `docs-lab/` pages (`Teach Once`), and `docs/*.md` retains internal contracts without duplicated user tutorials.
- `node scripts/test-shard.mjs --files tests/documentation.test.mjs,tests/release-notes.test.mjs`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `node scripts/check-candidate.mjs --base origin/main --json` pass with `0` failures, `0` warnings, and `0` `headroomAlerts`.

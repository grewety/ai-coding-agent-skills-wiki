---
title: Change Brief — Streamlined EGM-Style README Quickstart & Specialized Technical Docs Split
type: brief
project: ai-coding-agent-skills
slug: streamlined-egm-style-readme-and-specialized-docs-split
change_id: streamlined-egm-style-readme-and-specialized-docs-split-01m9q9jcat5yeznzdd7tmxt1np
github_issue: 913
prs: "914, 916"
lane: shipped
status: shipped
stage: merged-pending-archive
priority: 88
depends_on: multi-agent-harness-manifests-and-install-parity-01m9q9jc6rpp0d0q8qw9ye049e, docs-lab-structured-documentation-and-pages-site-01m9q9jc8rg05jenj5d1686p9r
scope_paths: AGENTS.md, README.md, docs/environment-preparation.md, docs/harnesses.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/worker-runtime.md, docs/delivery-operations.md, docs/getting-started.md, scripts/check-candidate-contracts.mjs, CHANGELOG.md, tests/documentation.test.mjs, tests/check-candidate.test.mjs
scope_specs: local-skill-installation
next_action: "PR #914 merged at caa5db6e; awaiting #912 merge for batched Wave 129 archive PR"
worktree_head: null
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: caa5db6e057f5af87e9c270955bff2f483df3cc7
receipt_sha256: none
summary: "Redesigned root README.md into a 183-line EGM-style quickstart, split technical guides into docs/environment-preparation.md, docs/package-installation.md and docs/standalone-orchestration.md, added README line/byte budget and self-anchor tests (#913, PR #914, Archive #916)"
---

# Change Brief: Streamlined EGM-Style `README.md` Quickstart & Specialized Technical Docs Split

## Goal

Redesign root `README.md` after `google/elephant-goldfish-model/blob/main/README.md` so new adopters can understand the value proposition, prepare their environment, install for their coding agent, and run their first workflow in minutes—while moving dense technical specifications, version-pin inventories, and architecture internals into specialized documents referenced cleanly from `README.md`.

## Prerequisite

- `multi-agent-harness-manifests-and-install-parity-01m9q9jc6rpp0d0q8qw9ye049e` (multi-agent manifests & `docs/harnesses.md`)
- `docs-lab-structured-documentation-and-pages-site-01m9q9jc8rg05jenj5d1686p9r` (`docs-lab/` & published documentation site)

## Scope

1. **Approachable EGM-Style Root `README.md` (`<= 300` lines):**
   - Top navigation header (`Install · Environment Setup · Quickstart · Documentation Site · Skills · Security`).
   - Clear 1-screen explanation of how OpenSpec + Driver + Independent Goldfish/Direct-CLI Reviewer + optional Release-Train Supervisor fit together (**How It Works** role/context/responsibility table).
   - Scannable **Install** quickstart by coding agent (`Antigravity CLI / App / IDEs`, `Claude Code & Cowork`, `Codex CLI & Desktop`, `Cursor / Windsurf / Copilot / omp / Muse`, and `npx @grewety/delivery-wiki`), linking to `docs/harnesses.md` and `docs/environment-preparation.md` for host details and limits.
   - **Try Your First Change** walkthrough (60-second environment check + first OpenSpec propose/apply/review/archive loop) plus a clear **"Using with a Delivery Wiki & Contributing to Foreign Forks (Zero-Footprint External Store)"** callout showing how `@grewety/delivery-wiki` + `openspec store setup` let you use the full skill suite on forked upstream projects without placing `openspec/`, `AGENTS.md`, or `_meta/local.md` inside the foreign repository.
   - **Choose a Skill / Bundle** table covering all 9 skills across the 4 opt-in bundles (`openspec-development`, `autonomous-orchestration`, `delivery-operations`, `intent-driven-testing`).
   - **Learn More** index referencing specialized technical documents (including delivery wiki + skills coordination and zero-footprint external OpenSpec stores for foreign forks) and the published `docs-lab` documentation site (`https://grewety.github.io/ai-coding-agent-skills/docs/`).
2. **Specialized Technical Documents, `AGENTS.md` Ownership & Contract Assertion Alignment (`AGENTS.md`, `docs/*.md`, `scripts/check-candidate-contracts.mjs`, `tests/documentation.test.mjs`):**
   - Record root `AGENTS.md` `## Ownership` entries for `docs-lab/` and `scripts/build-docs-site.mjs` alongside the streamlined `README.md` and specialized `docs/*.md` ownership split.
   - Create/consolidate `docs/environment-preparation.md` and preserve every technical contract, security boundary, receipt schema, and bundle version pin inside the specialized guides (`docs/harnesses.md`, `docs/environment-preparation.md`, `docs/openspec-workflow.md`, `docs/claude-reviewer.md`, `docs/worker-runtime.md`, `docs/delivery-operations.md`), preserving legacy anchor targets or updating in-repo cross-links so zero internal or installer links break.
   - Update `tests/documentation.test.mjs` and `scripts/check-candidate-contracts.mjs` so version-pin and contract guards validate the specialized technical documents AND enforce a concise line/byte budget on root `README.md` so technical bloat never creeps back in.

## Hard Invariants

- Zero loss of technical accuracy, version-pin coverage, or governance/opt-in security disclosures—every detail removed from `README.md` lives in a dedicated, linked specialized document verified by `tests/documentation.test.mjs`.
- Preserve anchor compatibility for published plugin/ZIP README links (`#install-with-claude-desktop` or updated verified anchors).

## Non-Goals

- Changing skill runtime behavior.

## Done Looks Like

- Root `README.md` reads with the clarity and setup simplicity of `google/elephant-goldfish-model/blob/main/README.md`, links cleanly to specialized technical guides and the `docs-lab` site, and passes all documentation and candidate contract gates.

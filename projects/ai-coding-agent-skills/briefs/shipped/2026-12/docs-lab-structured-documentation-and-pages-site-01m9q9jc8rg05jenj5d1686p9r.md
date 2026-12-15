---
title: Change Brief — docs-lab Structured Documentation Tree & Published GitHub Pages Site
type: brief
project: ai-coding-agent-skills
slug: docs-lab-structured-documentation-and-pages-site
change_id: docs-lab-structured-documentation-and-pages-site-01m9q9jc8rg05jenj5d1686p9r
github_issue: 907
prs: "910, 911"
lane: shipped
status: shipped
stage: merged
next_action: "Publish Wave 128 batched archive & spec promotion PR (#905, #906, #907)"
worktree_head: a6e2c9368f51e677c5712eb2d1bec95bc809ac61
priority: 90
depends_on: none
scope_paths: docs-lab/README.md, docs-lab/message-map.md, docs-lab/start/overview.md, docs-lab/start/installation.md, docs-lab/start/environment-preparation.md, docs-lab/start/quickstart.md, docs-lab/guides/planning-and-delivery.md, docs-lab/guides/independent-review.md, docs-lab/guides/tdd-and-executable-specs.md, docs-lab/guides/release-train-supervision.md, docs-lab/customize/project-config.md, docs-lab/customize/reviewer-and-worker-backends.md, docs-lab/multi-repo/delivery-wiki-and-skills.md, docs-lab/multi-repo/zero-footprint-fork-contributions.md, docs-lab/multi-repo/stores-and-pointers.md, docs-lab/reference/skills.md, docs-lab/reference/cli.md, docs-lab/reference/supported-tools.md, docs-lab/reference/glossary.md, docs-lab/help/faq.md, docs-lab/help/troubleshooting.md, scripts/build-docs-site.mjs, scripts/build-distribution.mjs, scripts/verify-pages-parity.mjs, CHANGELOG.md, README.md, tests/docs-site.mjs, tests/documentation.test.mjs
scope_specs: delivery-preflight-and-parity
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: a6e2c9368f51e677c5712eb2d1bec95bc809ac61
receipt_sha256: none
summary: "Added 21-page docs-lab documentation tree (including delivery-wiki and zero-footprint foreign-fork external stores), CSP-safe static Pages site renderer, raw Markdown mirrors, llms.txt, and parity tests (#907, PR #910, Archive #911)"
---

# Change Brief: `docs-lab` Structured Documentation Tree & Published GitHub Pages Site

## Goal

Create a clear, human-first `docs-lab/` documentation architecture modeled on `Fission-AI/OpenSpec/tree/main/docs-lab`—covering environment preparation, per-agent setup, and practical usage of all 9 skills across the 4 bundles—and publish it as a fast, navigable static documentation site on GitHub Pages (`https://grewety.github.io/ai-coding-agent-skills/`) alongside the existing `.well-known/skills` and download endpoints.

## Scope

1. **`docs-lab/` Architecture ("Teach Once" & "Guides vs. Reference"):**
   - Establish `docs-lab/README.md` (structure map & writing bar) and `docs-lab/message-map.md` (reader job -> owning page index) following OpenSpec `docs-lab` conventions (area folders, plain direct prose, zero duplicated explanations).
   - **`docs-lab/start/`:**
     - `overview.md`: concise pitch and end-to-end delivery loop.
     - `installation.md`: installing the 4 skill bundles across supported coding agents and `@grewety/delivery-wiki`.
     - `environment-preparation.md`: step-by-step host preparation across macOS, Linux, WSL2, and native Windows (`pwsh`)—Node 22+, Git, OpenSpec `2.4.1+`, coding-agent CLIs & workspace sandboxes, Direct-CLI reviewer authentication (host OAuth vs. API keys & read-only `host.json`), optional isolated worker homes, and optional Orca/Herdr terminal multiplexers.
     - `quickstart.md`: walking one real change from `propose` -> `apply` / independent review -> `archive`.
   - **`docs-lab/guides/`:** Task-focused usage guides for `planning-and-delivery.md` (`openspec-delivery`, `openspec-next`, `git-commit-message`, `capability-wireframes`), `independent-review.md` (`autonomous-implementation-review`), `tdd-and-executable-specs.md` (`openspec-spec-as-source`, `test-driven-development`), and `release-train-supervision.md` (`release-train-supervisor`, `wiki-delivery-sync`).
   - **`docs-lab/customize/`:** `project-config.md` (`openspec/config.yaml` `context`, `rules`, `operations`, `skillsScope`, `presets`, `lifecycle` trust pins) and `reviewer-and-worker-backends.md` (`host.json`).
   - **`docs-lab/multi-repo/` (Delivery Wiki + Skills + External OpenSpec Stores):**
     - `delivery-wiki-and-skills.md`: how the Markdown delivery wiki (`@grewety/delivery-wiki`) and the 4 skill bundles work together end-to-end—starting the Supervisor in the delivery wiki, brief-owned cross-session state (`briefs/{later,next,now,shipped}/`) vs. OpenSpec `tasks.md` task authority, parallel linked worktrees, independent Direct-CLI review, `wave-plan`, and `wave-recap` self-improvement.
     - `zero-footprint-fork-contributions.md`: dedicated end-to-end guide for **contributing to a foreign / forked upstream project that does NOT support OpenSpec** (`openspec_mode: external-store`):
       - Keeping the foreign fork 100% free of `openspec/`, `AGENTS.md`, `CLAUDE.md`, and `_meta/local.md` (never running `openspec init` or `openspec store bind` in the fork so upstream PRs contain zero OpenSpec artifacts).
       - Provisioning an external Git-backed store (`openspec store setup <id>`, verified via `openspec store list --json` and `.openspec-store/store.yaml`), registering the fork in the delivery wiki (`delivery-wiki project-add --project <fork> --repository <owner/repo> --repository-root <fork-dir> --openspec-store <id> [--openspec-store-root <store-dir>]`), verifying via `delivery-wiki doctor` & `reconcile`, passing `--store <id>` on every OpenSpec command (`propose`, `validate`, `archive`), reviewing fork worktree diffs via `review-direct-worktree.mjs`, opening clean upstream PRs, and running dual-root (`store_head` + `head`) `wave-recap` drift audits.
     - `stores-and-pointers.md`: side-by-side decision table comparing all 3 topologies (**Zero-footprint external store** for foreign forks vs. **Config-only `store:` pointer** with `shared` or `dedicated` checkouts for multi-repo teams vs. **In-repo `openspec/`** for standalone repos), including `openspec store bind`, `openspec/.local/store-checkout.yaml`, and cross-store `references:`.
   - **`docs-lab/reference/` & `docs-lab/help/`:** Lookup tables for `skills.md` (every skill's arguments, artifacts, and safety boundaries), `cli.md` (`delivery-wiki` commands), `supported-tools.md`, `glossary.md`, `faq.md`, and `troubleshooting.md`.
2. **Zero-Heavy-Framework Static Documentation Site Builder (`scripts/build-docs-site.mjs`, `scripts/build-distribution.mjs`):**
   - Render `docs-lab/` into clean, accessible, responsive static HTML documentation pages under `dist/docs/` (and link prominently from `dist/index.html`) with collapsible area sidebar navigation, light/dark mode, copy-code buttons, Mermaid diagram blocks, raw `.md` mirror routes, and `llms.txt` for AI agents—using deterministic Node rendering with zero fragile external CDN runtime dependencies.
   - Preserve 100% backward compatibility for all existing GitHub Pages distribution artifacts (`dist/.well-known/skills/`, `dist/downloads/*.zip`, `dist/install.sh`, `dist/install.ps1`, `dist/checksums.json`, `dist/SHA256SUMS.txt`, and `verify-pages-parity.mjs`).
3. **Verification & Accessibility/Link Tests (`tests/docs-site.test.mjs`):**
   - Verify internal link & heading-anchor integrity across every `docs-lab/**/*.md` page, deterministic HTML rendering, XSS/HTML-escaping safety, and preservation of all existing Pages distribution tests.

## Hard Invariants

- Preserve every existing `.well-known/skills`, `downloads/*.zip`, `install.sh`, `install.ps1`, `checksums.json`, and `SHA256SUMS.txt` path and checksum contract on GitHub Pages.
- Zero external runtime script execution or unpinned third-party CDN scripts in generated HTML (strict CSP-safe static output).

## Non-Goals

- Deleting existing `docs/*.md` files before `README.md` cutover (kept intact so existing external links never 404).

## Done Looks Like

- `npm run build` generates a complete, fast, human-friendly documentation site from `docs-lab/` explaining environment preparation and skill usage end-to-end, published automatically to GitHub Pages with full link and parity verification.

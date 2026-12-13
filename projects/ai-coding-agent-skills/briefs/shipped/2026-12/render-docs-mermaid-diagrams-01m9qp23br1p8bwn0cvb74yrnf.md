---
title: Change Brief — Build-Time CSP-Safe Mermaid Diagram Rendering for Docs
type: brief
project: ai-coding-agent-skills
slug: render-docs-mermaid-diagrams
change_id: render-docs-mermaid-diagrams-01m9qp23br1p8bwn0cvb74yrnf
github_issue: 922
lane: shipped
status: shipped
stage: merged
prs: "924, 926"
worktree_head: 73aa4dbd0d85e8f1444a0f23091858939e7cd39a
next_action: "PR #924 merged; waiting on #923 merge for batched archive PR"
priority: 95
depends_on: none
scope_paths: scripts/render-mermaid.mjs, scripts/build-docs-site.mjs, tests/docs-site.mjs
scope_specs: delivery-preflight-and-parity
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: 3567e3e8535553889c67e86d2a69e08613ff2f98
receipt_sha256: none
summary: Build-time CSP-safe Mermaid SVG diagram renderer (scripts/render-mermaid.mjs) and responsive theme-aware docs-lab/ HTML integration
---

# Change Brief: Build-Time CSP-Safe Mermaid Diagram Rendering for Docs

## Goal

Render fenced `mermaid` diagrams in `docs-lab/` into crisp, accessible, CSP-safe inline `<svg>` diagrams at static site build time (`scripts/build-docs-site.mjs`) with zero new runtime npm dependencies, so the published GitHub Pages site (`docs/**/*.html`) displays actual rendered workflow and sequence diagrams instead of raw `<pre class="mermaid">` text blocks.

## Scope

1. **Zero-dependency pure-Node Mermaid SVG renderer (`scripts/render-mermaid.mjs`):**
   - Implement a deterministic, zero-external-dependency ES module that parses and lays out valid Mermaid `flowchart` (`TD`, `TB`, `LR`, `RL`, including `subgraph` groups, node labels with `<br/>` line breaks, solid `-->` / dotted `-.->` / thick edges, optional `|label|` edge annotations, quoted/bracket/paren/diamond shapes) and `sequenceDiagram` (`actor`, `participant`, `->>` / `-->>` messages, `Note` boxes) into clean, non-overlapping SVG markup (`<svg class="mermaid-diagram" role="img" aria-label="..." viewBox="...">` with `<title>`, `<defs><marker>`, rects/paths/texts).
   - Throw an explicit contextual error on malformed or unsupported syntax so CI catches broken Mermaid blocks early instead of silently emitting broken markup.
2. **Docs-site build integration (`scripts/build-docs-site.mjs`):**
   - Replace `<pre class="mermaid">${escape(text)}</pre>` in `renderBlock` (`scripts/build-docs-site.mjs:127`) with a `<figure class="mermaid-figure">...</figure>` containing the rendered inline `<svg>` output from `scripts/render-mermaid.mjs`.
   - Style `.mermaid-figure` and SVG nodes/edges/subgraphs/actors using existing CSS custom properties (`--paper`, `--ink`, `--accent`, `--muted`, `--panel`, `--rule`) inside `docs.css` (`styles` in `scripts/build-docs-site.mjs`), honoring automatic light/dark mode and mobile responsiveness (`max-width: 100%; height: auto`).
   - Keep raw `.md` files emitted in `dist/docs/**/*.md` untouched (`Raw Markdown` & `verifyPagesParity` parity intact) so native Markdown viewers (GitHub, editors) still see canonical ```mermaid blocks.
3. **Contract and corpus tests (`tests/docs-site.mjs`):**
   - Replace the legacy `<pre class="mermaid">` assertion in `tests/docs-site.mjs:74` with SVG assertions verifying rendered `<svg class="mermaid-diagram"` elements, expected labels/edges, accessibility attributes, and preserved strict CSP (`default-src 'none'; script-src 'self'; style-src 'self'; base-uri 'none'; object-src 'none'`, zero external `<script>`/`<link>`, zero inline `<style>`/`style="..."` attributes).
   - Add unit coverage exercising every Mermaid diagram family currently used in `docs-lab/` and `docs/` (`flowchart TD/TB/LR` with `subgraph`, `<br/>`, edge labels, dashed links, and `sequenceDiagram` with `actor`/`participant`), plus error rejection on malformed input. Do **not** add uncalibrated standalone `tests/*.test.mjs` files (`tests/test-shards.mjs`).

## Hard Invariants

- Preserve strict CSP in `scripts/build-docs-site.mjs` (`default-src 'none'; script-src 'self'; style-src 'self'; base-uri 'none'; object-src 'none'`), zero external CDN scripts/styles, zero `innerHTML`/`eval` in `docs.js`, and zero new npm dependencies.
- Keep HTML/SVG output deterministic (`buildDistribution` second-pass hash equality in `tests/docs-site.mjs`).
- Keep scripts compact and well below `check:candidate` limits (`scripts/build-docs-site.mjs` stays compact by isolating layout/SVG generation in `scripts/render-mermaid.mjs`).
- Leave `docs-lab/**/*.md`, `docs/**/*.md`, and `tests/documentation.test.mjs` untouched so this change runs conflict-free alongside `novice-quickstart-wiki-cli-and-environment-prompts-01m9qp23jwgjmzgpjcxp72m75d`.

## Non-Goals

- Do not add heavy browser/Puppeteer/Playwright binaries or third-party Mermaid runtime CDN scripts.
- Do not modify Markdown docs files (`docs-lab/` or `docs/`).

## Done Looks Like

- `npm run build` and `npm test` (or `npm test -- --portable` on Windows) pass cleanly with zero headroom alerts.
- Opening `dist/docs/start/overview.html` renders clean inline light/dark-aware `<svg class="mermaid-diagram">` diagrams without `<pre class="mermaid">` raw code blocks.
- All Mermaid blocks from `docs-lab/` and `docs/` parse and render deterministically into valid inline SVG in `tests/docs-site.mjs`.

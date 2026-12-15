---
title: Change Brief — Fix YAML Frontmatter Formatting and Adopt Frontmatter Linting
type: brief
project: wiki
slug: wiki-frontmatter-lint-and-vault-repair
change_id: wiki-frontmatter-lint-and-vault-repair-01m9w5v2b2p6rpdayxk46b1vc8
github_issue: null
lane: shipped
status: shipped
stage: executing
scope_paths: .gitignore, .github/workflows/wiki-check.yml, package.json, package-lock.json, projects/ai-coding-agent-skills/PROJECT.md, projects/ai-coding-agent-skills/briefs/shipped/, logs/, runbooks/supervisor-dispatch.md, scripts/frontmatter-lint.mjs, scripts/frontmatter-lint.test.mjs
scope_specs: none
depends_on: none
updated: 2026-12-15
shipped_date: 2026-12-15
shipped_commit: b5f6756
receipt_sha256: none
summary: "Verified PROJECT.md quote fix, repaired 257 frontmatter values across 254 markdown files, and adopted standard yaml frontmatter linting in CI and tests"
---

# Change Brief: Fix YAML Frontmatter Formatting and Adopt Frontmatter Linting

## Goal

Verify the manual YAML frontmatter fix in `projects/ai-coding-agent-skills/PROJECT.md` (`optional_checks: "Aikido Security: Deep Review"`), repair all equivalent YAML frontmatter formatting and `#`-comment truncation issues across every Markdown file in this vault, and adopt standard YAML frontmatter linting (`yaml` parser + test suite + GitHub Actions CI gate) so Obsidian/YAML frontmatter breakage cannot recur.

## Scope

1. **Verify & repair vault frontmatter:**
   - Keep and verify the manual fix in `projects/ai-coding-agent-skills/PROJECT.md`.
   - Quote all unquoted `: ` / `:`-at-EOL scalars and all unquoted ` #` comment-truncating scalars across `logs/` and `projects/*/briefs/shipped/` (using single quotes where backslashes are present so both `yaml` and `parseFrontmatter` decode identically).
2. **Adopt standard frontmatter linting & CI enforcement (outside managed runtime files):**
   - Add `package.json` + `package-lock.json` with `"yaml": "^2.9.1"` (`npm run lint:frontmatter`) and ignore `node_modules/` in `.gitignore`.
   - Add `scripts/frontmatter-lint.mjs` validating all tracked Markdown frontmatter against strict YAML 1.1 (Obsidian/`js-yaml`) and YAML 1.2, unique keys, zero inline/trailing `#` comment truncations, and `parseFrontmatter` compatibility.
   - Add `scripts/frontmatter-lint.test.mjs`, wire `npm ci --ignore-scripts` + `npm run lint:frontmatter -- --require-parser` + tests into `.github/workflows/wiki-check.yml`, and document the check in `runbooks/supervisor-dispatch.md`.

## Hard Invariants

- Do not modify managed runtime files pinned in `scripts/runtime-manifest.json` (`node scripts/wiki.mjs doctor` and `scripts/wiki.test.mjs` baseline parity must pass).
- Public-repo hygiene: zero machine-local paths or secrets; `node scripts/wiki-check.mjs --strict` passes.
- Zero frontmatter semantic loss when quoting scalars across historical logs and shipped briefs.

## Non-Goals

- Modifying upstream `wiki-delivery-sync` files inside `grewety/ai-coding-agent-skills` (tracked separately via `[[wiki-delivery-sync-yaml-frontmatter-hardening-01m9w5v2p6yjxmqgpyz7r7abdr]]`).

## Done Looks Like

- `npm run lint:frontmatter -- --require-parser` passes across all tracked Markdown files with 0 errors and 0 `#`-comment truncations.
- `node scripts/wiki-check.mjs --strict`, `node scripts/wiki.mjs doctor`, and `node --test scripts/wiki.test.mjs scripts/session-rotation.test.mjs scripts/frontmatter-lint.test.mjs` all pass.
- All changes are committed cleanly and this brief is shipped via `brief-ship`.

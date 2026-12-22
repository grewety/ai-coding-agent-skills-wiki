---
title: Change Brief — Harden YAML Frontmatter Serialization and Validation in wiki-delivery-sync
type: brief
project: ai-coding-agent-skills
slug: wiki-delivery-sync-yaml-frontmatter-hardening
change_id: wiki-delivery-sync-yaml-frontmatter-hardening-01m9w5v2p6yjxmqgpyz7r7abdr
github_issue: 988
lane: shipped
status: shipped
stage: pr-open
prs: "989, 990"
worktree_head: 973c68a6f0841e9514a258fe245f5208a751dd36
track: reliability
priority: 85
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-publication-evidence.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave-recap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs, tests/delivery-operations.test.mjs
scope_specs: delivery-wiki
next_action: "R3 approved (0 findings); awaiting consolidated Decision Card C for #988 + wiki split"
updated: 2026-12-22
shipped_date: 2026-12-22
shipped_commit: 1cbf6fea7858b9826680489e89c0310b7f8dc4cc
receipt_sha256: none
summary: "Hardened formatYamlScalar/parseFrontmatter, updated all 4 wiki writers, added vault-wide YAML header & brief scalar checks in wiki-check and structural list check in wiki-issue-intake (wiki-delivery-sync 1.32.3, delivery-operations 1.40.4); merged PR #989, archived PR #990, closed #988"
---

# Change Brief: Harden YAML Frontmatter Serialization and Validation in wiki-delivery-sync

## Goal

Fix the upstream frontmatter generators and validators in `skills/delivery-operations/wiki-delivery-sync/scripts/` so generated logs, briefs, and claim records always quote YAML-significant scalar values (`: `, ` #`, leading YAML indicators, backslashes/quotes) and `wiki-check.mjs` / `parseFrontmatter` fail closed on invalid or `#`-truncated YAML frontmatter across all Markdown files in a vault.

## Scope

1. **Always quote frontmatter scalars in generators:**
   - Update `logNew` (`wiki.mjs`), `briefTemplate` (`wiki-briefs.mjs`), `claimLog` (`wiki-publication-evidence.mjs`), and `laterBrief` (`wiki-wave-recap.mjs`) to pass scalar values through `formatYamlScalar(...)`.
   - Ensure `formatYamlScalar` and `parseFrontmatter` (`wiki-help.mjs`) handle JSON-escaped double quotes, single quotes, and backslashes consistently without double-escaping or stripping content.
2. **Fail closed in `wiki-check.mjs` across all vault Markdown files:**
   - Validate YAML frontmatter syntax (unquoted `: `, unquoted ` #` comments, leading YAML indicator chars, duplicate keys, unclosed `---`, and YAML 1.1/Obsidian compatibility) on every `.md` file that starts with `---`, so `.githooks/pre-commit` and `node scripts/wiki-check.mjs` catch manual or Obsidian-breaking frontmatter edits before commit.

## Hard Invariants

- Preserve full backward compatibility for existing valid frontmatter fields (`tags: [...]`, `prs: [...]`, `trusted_approvers`, ISO dates).
- Update all `wiki-delivery-sync` mechanical companions and test suites per root `AGENTS.md`.

## Non-Goals

- Reformatting Markdown prose outside YAML frontmatter blocks.

## Done Looks Like

- `wiki-delivery-sync` generators never emit unquoted `: ` or ` #` in frontmatter, `wiki-check.mjs` rejects invalid or `#`-truncated frontmatter across all `.md` files, and the updated runtime passes `npm test`, `npm run build`, and downstream `delivery-wiki upgrade`.

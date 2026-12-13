---
title: Change Brief — Windows Start-Process Space Quoting & AGY -p Flag Attachment Runbook Hygiene
type: brief
project: wiki
slug: orca-start-process-quoting-and-agy-print-flag-hygiene
change_id: orca-start-process-quoting-and-agy-print-flag-hygiene-01m9qawf6dzh8rp6bb945afjsj
github_issue: null
prs: []
lane: shipped
status: shipped
stage: finish-ready
next_action: Run independent Direct-CLI claude-opus-5-5 review on 02589040 before integrating onto wiki main
worktree_head: 025890407940ba8c2bc070f47e10d2e532e9862a
track: loop-improvement
priority: 86
depends_on: none
scope_paths: runbooks/adapters/orca.md, runbooks/adapters/antigravity.md
scope_specs: none
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: 8c04ce8ba90c81c3446a6c07e6c5ee24881217f7
receipt_sha256: none
summary: Documented Windows PowerShell Start-Process space quoting in orca.md and prompt-last agy -p read-only review flags in antigravity.md
---

# Change Brief: Windows `Start-Process` Space Quoting & `agy -p` Flag Attachment Runbook Hygiene

## Goal

Eliminate two preventable Wave 127 CLI flag/quoting invocation errors permanently in the harness adapter runbooks (consolidating and superseding `wave-cli-error-01m9pb6000an4mwj1fy7n6hxme`).

## Scope

1. **PowerShell `Start-Process -ArgumentList` Space Quoting (`runbooks/adapters/orca.md` §2.1):**
   - Document that on Windows PowerShell (`pwsh`), `Start-Process -ArgumentList @(...)` joins array elements with spaces without quoting elements containing spaces (causing `orca orchestration worker-start --task-title "W127: ..."` to fail with `invalid_argument`); always pass a single explicitly quoted `-ArgumentList` string (or hyphenated space-free `--task-title` slugs) when launching parallel Orca workers from PowerShell.
2. **`agy -p` Prompt-Flag Attachment (`runbooks/adapters/antigravity.md` §AGY Driver / Independent Review):**
   - Document that `agy -p` (`--print`) consumes its immediate next token as the prompt string (so `agy -p --model ...` treats `"--model"` as the prompt and exits `1`); always place `--model`, `--disable-slash-commands`, `--settings`, `--add-dir`, and `--output-format json` **before** `-p "<prompt>"`, and note that `--mode plan` is a no-op when `--disable-slash-commands` is active (relying on `--settings` `"deny": ["command(*)"]` + read-only prompt instructions for read-only reviews).

## Hard Invariants

- Do NOT touch `_meta/**`, `scripts/**`, or `runbooks/supervisor-dispatch.md` so this brief executes cleanly in parallel with `adopt-standard-delivery-wiki-baseline-and-upgrade-01m9psx9kkngte51h4fmn11v0w`.
- Public-repo hygiene: `node scripts/wiki-check.mjs --strict` passes with 0 failures and 0 warnings.

## Non-Goals

- Modifying product repository code or `runbooks/pitfalls.md` (`7 <= 15` `[external]` rules).

## Done Looks Like

- `runbooks/adapters/orca.md` and `runbooks/adapters/antigravity.md` document PowerShell `Start-Process -ArgumentList` quoting and `agy ... -p "<prompt>"` flag placement, passing `node scripts/wiki-check.mjs --strict`.

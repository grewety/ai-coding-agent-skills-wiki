---
title: Change Brief — Enforce Nested AGENTS.md Cap Parity and Close CommonMark Indented-Code Preamble Gaps
type: brief
project: ai-coding-agent-skills
slug: spec-semantic-lint-commonmark-and-agents-cap-guard
change_id: spec-semantic-lint-commonmark-and-agents-cap-guard-01m9msq1yq48953zg47c2xv01a
github_issue: 798
lane: shipped
status: shipped
stage: finishing
track: loop-improvement
priority: 94
depends_on: none
scope_paths: scripts/check-candidate-contracts.mjs, scripts/spec-semantic-lint.mjs, tests/check-candidate.test.mjs, tests/openspec-metadata.test.mjs
scope_specs: none
worktree_head: 9d15c429
prs: 800, 801
summary: Enforce Nested AGENTS.md Cap Parity and Close CommonMark Indented-Code Preamble Gaps
next_action: Shipped in Wave 106
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: b9f4b77f
receipt_sha256: none
---

# Change Brief: Enforce Nested `AGENTS.md` Cap Parity & Close CommonMark Indented-Code Preamble Gaps

## Goal

Eliminate two concrete Wave 105 friction points in `<15s` local gates while staying 100% file-disjoint and spec-disjoint from `openspec-normative-shall-completion-01m9mewke1cabp8nppfwtps6mp` (`#783`, Wave 106-A):

1. **Enforce nested `skills/*/AGENTS.md` cap & file-limit parity in `scripts/check-candidate-contracts.mjs` (`checkStaticContracts`):**
   - In Wave 105-A (`#793`), `skills/software-development/AGENTS.md:72` kept citing the old `44 packaged files / 42,000 bytes` limits after root `AGENTS.md` and `checkByteCaps` moved to `46 files / 50,000 B (warn 46,000 B)`, requiring an ~8-minute R2 review + fix + R3 roundtrip.
   - Add a deterministic static check in `scripts/check-candidate-contracts.mjs` asserting that root `AGENTS.md` and nested `skills/software-development/AGENTS.md` (and any other `skills/*/AGENTS.md` citing script/package caps) stay synchronized with the active `checkByteCaps` hard/warn thresholds (`50,000` / `46,000`) and package file limits (`46` delivery / `45` reviewer / `38` wiki), rejecting stale legacy numbers (`42,000`, `41,500`, `37,500`, `38,500`, `44 packaged files`, `42 packaged files`) outside historical archive paths.
   - Add focused regression tests in `tests/check-candidate.test.mjs` verifying that stale nested `skills/*/AGENTS.md` cap text fails `check-candidate` locally while synchronized caps pass.
2. **Close Wave 105-B (`#794`) Claude Opus 5.5 R1 low-severity CommonMark boundary advisories in `scripts/spec-semantic-lint.mjs`:**
   - Update `canIndent` in the delta preamble scanner so an indented code block (4+ spaces / tab) immediately following an ATX heading (`/^ {0,3}#{1,6}(?:[ \t]|$)/`) or a CommonMark thematic break (`/^ {0,3}(?:(\*|-|_)(?:[ \t]*\1){2,})[ \t]*$/`)—even with no blank line between them—is excluded from `<!-- switch-normative: <name> -->` opt-in matching, closing the remaining gap in the "code examples are not approvals" rule.
   - Add focused regression tests in `tests/openspec-metadata.test.mjs` pinning the `canIndent` state machine boundary cases:
     - Indented code block directly after an ATX heading or thematic break (no blank line) is rejected as an approval.
     - Indented continuation line directly after a normal paragraph line (no blank line) remains accepted as a valid opt-in.
     - Document the fail-closed conservative behavior for partially renamed ambiguous scenarios in `design.md`.
3. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/spec-semantic-lint-commonmark-and-agents-cap-guard-01m9msq1yq48953zg47c2xv01a/`: `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-12`, `skip_specs: true`), `proposal.md` (with `github_issue`), `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/check-candidate-contracts.mjs`
2. `scripts/spec-semantic-lint.mjs`
3. `tests/check-candidate.test.mjs`
4. `tests/openspec-metadata.test.mjs`
5. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Do **NOT** touch `openspec/specs/**`, `skills/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, or `.github/workflows/**` (keeps this brief 100% file-disjoint & spec-disjoint with Wave 106-A `#783`).
- Preserve all existing `check-candidate.mjs` and `spec-semantic-lint.mjs` contracts, exit codes, and JSON shapes; keep `scripts/spec-semantic-lint.mjs` compact and zero-dependency and preserve the 75-file `tests/*.test.mjs` inventory.

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/check-candidate.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

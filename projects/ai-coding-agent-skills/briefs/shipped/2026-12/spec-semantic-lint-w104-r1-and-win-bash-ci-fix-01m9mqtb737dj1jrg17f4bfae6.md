---
title: Change Brief — Close Wave 104-A R1 Spec-Lint Advisories and Fix Windows Git-Bash Resolution in CI Tests
type: brief
project: ai-coding-agent-skills
slug: spec-semantic-lint-w104-r1-and-win-bash-ci-fix
change_id: spec-semantic-lint-w104-r1-and-win-bash-ci-fix-01m9mqtb737dj1jrg17f4bfae6
github_issue: 794
lane: shipped
status: shipped
stage: awaiting-archive
prs: "795, 797"
worktree_head: cd0344fc5a1147f1ac108bddff0983b8b6a26619
next_action: "Merged via PR #795 at cd0344fc; awaiting Wave 105 batched archive after PR #796 merges"
track: loop-improvement
priority: 93
depends_on: none
scope_paths: scripts/spec-semantic-lint.mjs, tests/openspec-metadata.test.mjs, tests/ci-supply-chain.test.mjs
scope_specs: none
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: cd0344fc5a1147f1ac108bddff0983b8b6a26619
receipt_sha256: none
summary: "Fixed Windows Git-Bash resolution in tests/ci-supply-chain.test.mjs and closed both Wave 104-A R1 spec-semantic-lint advisories (ambiguous scenario headings, indented code/<pre> preamble scans)"
---

# Change Brief: Close Wave 104-A R1 Spec-Lint Advisories & Fix Windows Git-Bash Resolution in CI Tests

## Goal

Eliminate two concrete Wave 104 friction points while staying 100% file-disjoint from `script-cap-recalibration-and-tab-cleanup-01m9mkp42mx634cgz6c4725xbc` (`Wave 105-A`):

1. **Fix Windows Git-Bash resolution in `tests/ci-supply-chain.test.mjs`:**
   - In Wave 104-B, running `tests/ci-supply-chain.test.mjs` on Windows failed 5 shell tests because `bash` on `PATH` resolved to WSL's `C:\Windows\System32\bash.exe` stub instead of Git for Windows Bash (`Git\usr\bin\bash.exe` / `Git\bin\bash.exe`).
   - Update `tests/ci-supply-chain.test.mjs` so on `win32` it locates Git for Windows `bash.exe` cleanly (checking `Program Files\Git\usr\bin\bash.exe` / `Program Files\Git\bin\bash.exe` or resolving alongside `git.exe`, never accidentally invoking WSL's `System32\bash.exe`) while keeping Linux/macOS behavior 100% unchanged.
2. **Close both Wave 104-A (`#788`) Claude Opus 5.5 R1 low-severity advisories in `scripts/spec-semantic-lint.mjs` (`6,961 B`):**
   - **Reject unmatched ambiguous scenario headings:** When a scenario heading changes and its comment-normalized name is **not** unique in either base or delta (for example, base has `Log <!-- a -->` and `Log <!-- b -->` and the delta renames both comments), emit a clear lint failure instead of silently skipping `only`-count and blank-line checks.
   - **Ignore indented code blocks and `<pre>` HTML blocks in delta preamble scans:** Exclude Markdown indented code blocks (4+ spaces after a blank line) and `<pre>...</pre>` blocks when scanning the delta preamble for `<!-- switch-normative: <name> -->` opt-ins, closing the remaining gap in the "code examples are not approvals" rule.
3. **Add focused unit regression tests & OpenSpec change artifacts (`skip_specs: true`):**
   - Add regression tests in `tests/openspec-metadata.test.mjs` covering:
     - Ambiguous renamed comment-differentiated scenario headings are rejected rather than silently skipped.
     - Preamble `<!-- switch-normative: <name> -->` inside a 4-space indented code block or `<pre>...</pre>` block is rejected, while valid non-indented preamble opt-ins remain accepted.
   - Author `.openspec.yaml` (`schema: spec-driven`, `created: 2026-12-12`, `skip_specs: true`), `proposal.md` (with `github_issue`), `design.md`, and `tasks.md` (all `[x]`) under `openspec/changes/spec-semantic-lint-w104-r1-and-win-bash-ci-fix-01m9mqtb737dj1jrg17f4bfae6/`.

## Scope

1. `scripts/spec-semantic-lint.mjs`
2. `tests/openspec-metadata.test.mjs`
3. `tests/ci-supply-chain.test.mjs`
4. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `checkModifiedSpecSemantics` and `check-candidate.mjs` checks, exit codes, and JSON output structure; `node scripts/check-candidate.mjs --base origin/main --json` MUST pass with `0` failures, `0` warnings, and `0` `headroomAlerts`.
- Keep `scripts/spec-semantic-lint.mjs` compact and zero-dependency; preserve the 75-file `tests/` inventory.
- Do NOT touch `openspec/specs/**`, `scripts/check-candidate-contracts.mjs`, `skills/**`, `docs/**`, `.claude-plugin/**`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, or `.github/workflows/**` (keeps this brief 100% file-disjoint with Wave 105-A `script-cap-recalibration-and-tab-cleanup-01m9mkp42mx634cgz6c4725xbc`).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs,tests/ci-supply-chain.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly on Windows without manual `PATH` overrides, with `0` failures, `0` warnings, and `0` `headroomAlerts`.

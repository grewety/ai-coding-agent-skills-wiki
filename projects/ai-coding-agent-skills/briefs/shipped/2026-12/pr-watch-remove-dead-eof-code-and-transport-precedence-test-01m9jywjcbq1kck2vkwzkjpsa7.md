---
title: Change Brief — Remove Unreachable EOF Error Code and Pin Transport-Token Precedence in pr-watch
type: brief
project: ai-coding-agent-skills
slug: pr-watch-remove-dead-eof-code-and-transport-precedence-test
change_id: pr-watch-remove-dead-eof-code-and-transport-precedence-test-01m9jywjcbq1kck2vkwzkjpsa7
github_issue: 688
lane: shipped
status: shipped
stage: merged-pending-archive
prs: "689, 692"
worktree_head: null
next_action: "PR #689 merged at 26008249; awaiting batched Wave 89 archive PR"
track: loop-improvement
priority: 75
depends_on: none
scope_paths: skills/software-development/openspec-delivery/scripts/external-verification.mjs, skills/software-development/openspec-delivery/SKILL.md, skills/software-development/AGENTS.md, tests/pr-watch.test.mjs, .claude-plugin/marketplace.json, AGENTS.md, CHANGELOG.md, README.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/release-notes.test.mjs, tests/well-known-skills.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 2600824924db9d0df04639c0c28b2a00eedfe2a9
receipt_sha256: none
summary: "Removed unreachable EOF error.code from pr-watch, pinned transport-token stderr precedence, synced openspec-delivery 1.24.14 (external-verification.mjs 39,392 B)"
---

# Change Brief: Remove Unreachable `EOF` Error Code and Pin Transport-Token Precedence in `pr-watch`

## Goal

Close Wave 88-C (`#681` / PR `#682`) R1 Claude Opus 5.5 low advisories #1 and #2 cleanly:

1. **Remove unreachable `"EOF"` from the `error.code` allowlist (`skills/software-development/openspec-delivery/scripts/external-verification.mjs`, `tests/pr-watch.test.mjs` — W88-C R1 low #1):**
   - Node's promisified `execFile` sets numeric exit status on `error.code` for failed `gh` exits, never `"EOF"`. Remove `"EOF"` from the `error.code` allowlist in `isTransientPollError` while keeping `EOF` matched in `stderr`, aligning code with real Node/`gh` behavior and reclaiming byte headroom.
   - Update `tests/pr-watch.test.mjs` to assert that `EOF` in `stderr` retries transiently while synthetic `error.code === "EOF"` with non-transient `stderr` does not falsely trigger retries.
2. **Pin transport-token `stderr` with echoed HTTP token in `error.message` (`tests/pr-watch.test.mjs` — W88-C R1 low #2):**
   - Add a deterministic unit test in `tests/pr-watch.test.mjs` confirming that when `stderr` carries a transient transport token (e.g., `EOF` or `connection reset`) while `error.message` echoes an HTTP token, `isTransientPollError` classifies it cleanly via `stderr` transport matching.
3. **Synchronize `openspec-delivery` / `openspec-development` version companions (`1.24.13` -> `1.24.14`) & author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/pr-watch-remove-dead-eof-code-and-transport-precedence-test-01m9jywjcbq1kck2vkwzkjpsa7/` with `.openspec.yaml`, `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `skills/software-development/openspec-delivery/scripts/external-verification.mjs`
2. `tests/pr-watch.test.mjs`
3. Synchronized `openspec-delivery` `1.24.14` version companions
4. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `pr-watch` JSON output fields, exact-head matching, `--settle-all` semantics, and `openspec-delivery` file count (`44/50` files, zero new files in `skills/**`).
- Keep `external-verification.mjs < 39,500 B` (currently `39,396 B`) and zero Aikido SAST findings.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/**`, `tests/check-candidate.test.mjs`, `tests/run-readonly-review.test.mjs`, `tests/test-shard.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 89).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/pr-watch.test.mjs,tests/claude-packaging.test.mjs,tests/release-notes.test.mjs,tests/well-known-skills.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings and zero `headroomAlerts`.

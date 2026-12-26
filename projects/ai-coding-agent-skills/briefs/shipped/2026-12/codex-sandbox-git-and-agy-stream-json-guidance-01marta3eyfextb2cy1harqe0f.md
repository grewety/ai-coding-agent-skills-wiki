---
title: Change Brief — Document Codex read-only worktree .git and agy stream-json schema in Supervisor/Driver references
type: brief
project: ai-coding-agent-skills
slug: codex-sandbox-git-and-agy-stream-json-guidance
change_id: codex-sandbox-git-and-agy-stream-json-guidance-01marta3eyfextb2cy1harqe0f
github_issue: "1057"
lane: shipped
status: shipped
stage: proposing
priority: 8
depends_on: wave-recap-diagnostics-and-train-bootstrap-ergonomics-01marnz1jkwszekep5sm64pfeh
scope_paths: skills/delivery-operations/release-train-supervisor/references/driver-safeguards.md, skills/delivery-operations/release-train-supervisor/references/dispatch.md, skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md, skills/delivery-operations/release-train-supervisor/references/herdr.md, skills/delivery-operations/wiki-delivery-sync/references/closeout.md
scope_specs: none
prs: "1058, 1059"
next_action: "Issue #1057 opened; dispatching Codex Phase 1 OpenSpec proposal"
worktree_head: null
updated: 2026-12-26
shipped_date: 2026-12-26
shipped_commit: 9db13fab912e2286626fccf51007c1d6e91f1220
review_gates_required: none
receipt_sha256: none
summary: "Documented Codex worktree .git handoff, AgY stream-json schema, closeout CLI flags, and Driver session retirement (#1057, PRs #1058/#1059)"
---

# Change Brief: Document Codex read-only worktree .git and agy stream-json schema in Supervisor/Driver references

## Goal

Capture three reusable, non-project-specific operational discoveries from downstream Wave-Train supervision (`release-train-supervisor`) so future Supervisors and Drivers avoid wasted retries.

## Scope

1. **Codex `workspace-write` sandbox + git worktrees (`references/driver-safeguards.md`, `references/dispatch.md`):**
   - Document that Codex `workspace-write` mounts the parent repository's `.git/worktrees/<name>` metadata directory read-only, so `git add` / `git commit` inside a Driver worktree fails with `index.lock` permission errors.
   - Recommend the clean pattern: Drivers leave verified edits in the worktree (or optionally write a verified single-commit `git bundle` against base commit in a writable scratch directory), and the Supervisor stages, commits, and integrates on the host after review + E2E.
2. **`agy --input-format stream-json` message schema (`references/cli-efficiency.md` or reviewer routing docs):**
   - Document the verified NDJSON input schema required by `agy`'s Go decoder (`printmode.StreamInputUserMessage`):
     `{"event":"user","message":{"content":"<prompt>"}}`
   - Note common traps that fail decoding: using `"type":"user"` (missing `"event"` field) or passing `"message":"<string>"` instead of an object with `"content"`.
   - Document reading the final text from the line where `event === "result"` and `result.response` is present (and surfacing `result.error` on failure), plus scoping fallback manual diffs to code/tests/config (with full diffstat) when very large PR diffs approach `print_timeout`.
3. **Closeout & CLI flag accuracy (`references/closeout.md`, `references/cli-efficiency.md`):**
   - Ensure Supervisor examples use the actual `wiki.mjs brief-ship` flags (`--summary`, `--shipped-commit`, `--date YYYY-MM-DD`, not `--shipped-date` / `--commit-sha`) and quote YAML frontmatter scalars (like `next_action`) whenever `#` follows whitespace.
   - Document exact closeout flags: `worktree-lifecycle.mjs create --no-link-node-modules` before `archive-change.mjs` (preventing untracked `node_modules` symlink scoped-change failures), `worktree-lifecycle.mjs retire --remove-copied-node-modules --force-branch` for copied `node_modules` / squash-merged branches, `node scripts/check-candidate.mjs --json` without npm banner, `verify-pages-parity.mjs <dir> <url> [retries] [delayMs]`, `delivery-wiki upgrade --replace-runtime` on both preview and confirm, and `pnpm run deploy` when a workspace defines `"deploy"`.
4. **Driver session lifecycle / retirement rule (`references/herdr.md`, `references/cli-efficiency.md`):**
   - Document clearly that finished Driver sessions (`hc`/`herdr`/`orca`) stay alive **only while their change is still active** (in review, E2E, or awaiting fix turns so warm conversation history can be reused).
   - Once a change is integrated onto `main`, pushed/verified, and its worktree is deleted, Supervisors **MUST** retire the finished Driver session immediately (`hc kill <t> && hc rm <t>` or adapter equivalent) so no stale sessions linger.

## Hard Invariants

- Keep all guidance strictly generic and project-agnostic (no machine-local paths, usernames, or downstream repository secrets).
- Do not weaken sandbox boundaries or review gates to work around read-only `.git` mounts.
- Keep reference changes minimal and verified against existing skill tests/validators.

## Non-Goals

- Changing Codex sandbox permissions or granting remote Git push authority to Drivers.
- Modifying downstream project code or project-specific deploy scripts.

## Done Looks Like

- `release-train-supervisor` reference docs accurately cover Codex worktree `.git` read-only handling, `agy` `stream-json` NDJSON input/output schema, and `brief-ship` flags.
- Skill package validation / tests pass cleanly.

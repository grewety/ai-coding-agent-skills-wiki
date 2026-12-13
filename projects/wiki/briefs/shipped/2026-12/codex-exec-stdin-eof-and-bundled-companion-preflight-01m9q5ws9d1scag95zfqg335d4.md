---
title: Change Brief — Non-TTY codex exec Stdin-EOF Piping, Claude OAuth Review Invocation & Bundled-Reference Mechanical Companions
type: brief
project: wiki
slug: codex-exec-stdin-eof-and-bundled-companion-preflight
change_id: codex-exec-stdin-eof-and-bundled-companion-preflight-01m9q5ws9d1scag95zfqg335d4
github_issue: null
lane: shipped
status: shipped
stage: implementing
prs: []
next_action: Driver W127 updating vault runbooks for non-TTY codex exec stdin-EOF piping, Claude OAuth flags, and bundled-reference companions
track: loop-improvement
priority: 90
depends_on: none
scope_paths: runbooks/adapters/codex.md, runbooks/supervisor-dispatch.md
scope_specs: none
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: 012f5426
receipt_sha256: none
summary: "Documented non-TTY codex exec stdin-EOF piping, host-OAuth claude -p review flags, and bundled-reference mechanical companion preflight (Claude Opus 5.5 R1 0-finding approved)"
---

# Change Brief: Non-TTY codex exec Stdin-EOF Piping, Claude OAuth Review Invocation & Bundled-Reference Mechanical Companions

## Goal

Eliminate two preventable Wave 126 Supervisor/Driver roundtrips permanently in the vault runbooks (consolidating and superseding `wave-cli-error-01m9pb6000bj15p0kaz6a1nfs9`):
1. Prevent non-TTY `codex exec` silent review remediations from hanging on `"Reading additional input from stdin..."` when invoked from background Supervisor shells with piped stdin descriptors.
2. Ensure bundled `references/**` edits inside packaged skills pre-include their owning skill's `SKILL.md` + plugin mechanical version-pin companions before Phase 1 freeze, and document omitting `--bare` on host-OAuth `claude -p` Direct-CLI reviews.

## Scope

1. **Non-TTY `codex exec` Stdin-EOF Piping (`runbooks/adapters/codex.md` §Silent review remediation, `runbooks/supervisor-dispatch.md` §2.3):**
   - Update the `codex exec` silent remediation recipe to pipe the prompt file directly into `-` (`Get-Content -LiteralPath "$PROMPT_FILE" -Raw | codex exec --approve-for-me -c tui.notifications=false -C "$CHANGE_WORKTREE" -` on PowerShell, or `codex exec ... - < "$PROMPT_FILE"` on POSIX) rather than passing a positional `"$FIX_PROMPT"` argument when stdin is a non-TTY pipe (where `codex exec` blocks waiting for EOF on `<stdin>`).
2. **Bundled-Reference Mechanical Companion Preflight & Direct-CLI `claude -p` OAuth (`runbooks/supervisor-dispatch.md` §2.2 & §2.5):**
   - Clarify in §2.5 that modifying any bundled file under `skills/**` (including `references/*.md` when `SKILL.md` itself is otherwise unchanged) triggers root `AGENTS.md` bundled-content plugin/skill version bumps, so all `openspec-mechanical-companions` for that skill and its marketplace plugin bundle must be pre-included in `scope_paths` before freeze.
   - Note in §2.2 / §2.6 not to pass `--bare` on host-OAuth `claude -p` Direct-CLI review invocations (`--bare` disables OAuth keychain lookup and fails with `no_credential`), and pass both `Bash(tool *)` and `Bash(tool:*)` read-only patterns in `--allowedTools` for zero `permission_denials`.

## Hard Invariants

- Public-repo hygiene: no machine-local absolute paths, usernames, or private host configs (`node scripts/wiki-check.mjs --strict` passes with 0 failures and 0 warnings).
- Do NOT touch `scripts/**` or `_meta/**` so this brief executes cleanly in parallel with `ai-coding-agent-skills` Drivers in Wave 127 and stays cleanly sequenced ahead of `adopt-standard-delivery-wiki-baseline-and-upgrade-01m9psx9kkngte51h4fmn11v0w`.

## Non-Goals

- Modifying product repository files or `runbooks/pitfalls.md` (`pitfalls.md` stays at `7 <= 15` `[external]` rules).

## Done Looks Like

- `runbooks/adapters/codex.md` and `runbooks/supervisor-dispatch.md` document stdin-EOF `codex exec ... -` piping, bundled-reference mechanical companion preflight, and OAuth-safe `claude -p` review flags, passing `node scripts/wiki-check.mjs --strict`.

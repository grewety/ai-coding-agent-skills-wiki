---
title: Codex CLI Adapter
type: runbook
updated: 2026-11-29
---

# Codex CLI Adapter

Driver CLI ergonomics for Codex sessions (standalone or inside a pane host such as [Herdr](herdr.md)).

1. **Launch in the change worktree with writable roots up front:**
   ```sh
   codex --approve-for-me -C "$CHANGE_WORKTREE" --add-dir "$CHANGE_RECORDS" --add-dir "$REPO_ROOT"
   ```
   - `--approve-for-me` (or **Approve for me** in desktop permissions) keeps the workspace sandbox active while routing eligible approval requests to Codex Auto-review. The operator still owns exact-plan approval, `finish`, and paid overrides.
   - Use `/status` inside the CLI to confirm active writable roots. Protected `.git` metadata writes, network calls, and paths outside writable roots still route through Auto-review.
2. **Use `$` for skill commands:** invoke `$openspec-propose`, `$openspec-next`, and `$openspec-delivery` (`/` triggers Codex built-in TUI commands). Inside double-quoted shell strings, escape as `\$openspec-...` and place `--` before the prompt.
3. **Avoid heredocs, shell redirects, and compound `set -e` wrappers:** Codex Auto-review evaluates complex shell scripts as whole invocations, defeating prefix allow-rules. Prefer `apply_patch` for edits inside writable roots and invoke `node .../review-candidate.mjs` directly (see [Operational Pitfalls](../pitfalls.md)).
4. **Network-blocked `gh` false-negative:** under network-blocked `workspace-write`, `gh auth status` falsely reports an invalid token in `hosts.yml`. Escalate outside the sandbox before diagnosing token failure.
5. **Exact allowlists & read-only checks:** pass exact file paths in worker allowlists (a directory prefix is not a grant), and inspect worktrees with `git --no-optional-locks status -sb` during Direct-CLI reviews.
6. **Auto-review grant placement (`<= 650`-char trigger):** Codex Auto-review requires explicit paid-review and remote-publication (`git push`, `gh pr create`, `gh pr merge`) grants in the live pane prompt rather than solely inside `supervisor-decision.json`. Write detailed multi-step instructions to a markdown file under `$RECORDS_ROOT/<change_id>/` (using the file-writing tool, never a heredoc) and send a single-line `<= 650`-character `herdr pane send-text` trigger containing only the concise operator grant (exact USD cap, packet cap, PR/merge/sync scope) plus that file path, followed by `sleep 1`, `herdr pane send-keys <pane> enter`, and `herdr pane read` confirming `• Working`.

## Capabilities

| Capability | Support |
| :--- | :--- |
| Role | Driver |
| Reactive timer | None (driven by Supervisor) |
| Pane control | Hosted inside [Herdr](herdr.md) or standalone |

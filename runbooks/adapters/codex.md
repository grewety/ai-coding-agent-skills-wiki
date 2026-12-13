---
title: Codex CLI Adapter
type: runbook
updated: 2026-12-13
---

# Codex CLI Adapter

Driver CLI ergonomics for Codex sessions (standalone or inside a pane host such as [Herdr](herdr.md) or [Orca](orca.md); for 4-block issue-style prompts, targeted-first TDD, reasoning-effort sizing, and token-efficiency practices, see [[references/agent-cli-token-and-speed-best-practices]]).

1. **Launch in the change worktree with writable roots up front (and TUI notifications disabled for Drivers):**
   ```sh
   codex --approve-for-me -c tui.notifications=false -C "$CHANGE_WORKTREE" --add-dir "$CHANGE_RECORDS" --add-dir "$REPO_ROOT"
   ```
   - Always pass `-c tui.notifications=false` on Supervisor-managed Codex Drivers (and launch via `ORCA orchestration worker-start` inside [Orca](orca.md)) so Driver turn completions never spam the operator with desktop/OSC 9 notifications; only the Supervisor notifies the operator when a Decision Card requires human input.
   - On Windows (`win32`), never pass `--add-dir` on owner-private roots (`$RECORDS_ROOT`, which stamps Codex's sandbox SID onto NTFS ACLs), and provision Codex Driver worktrees with `worktree-lifecycle.mjs create --copy-node-modules` (retiring with `--remove-copied-node-modules`) so sandboxed Drivers do not fail on out-of-workspace NTFS junctions or empty primary `node_modules` via `npm ci`.
   - `--approve-for-me` (or **Approve for me** in desktop permissions) keeps the workspace sandbox active while routing eligible approval requests to Codex Auto-review. The operator still owns exact-plan approval, `finish`, and paid overrides.
   - Use `/status` inside the CLI to confirm active writable roots. Protected `.git` metadata writes, network calls, and paths outside writable roots still route through Auto-review.
2. **Use `$` for skill commands:** invoke `$openspec-propose`, `$openspec-next`, and `$openspec-delivery` (`/` triggers Codex built-in TUI commands). Inside double-quoted shell strings, escape as `\$openspec-...` and place `--` before the prompt.
3. **No shell heredocs, redirects, or compound `set -e` wrappers:** Never emit shell heredocs (`<<EOF` / `<<'EOF'`) or compound `set -e` scripts in Codex Driver sessions—Codex Auto-review evaluates complex shell scripts as whole invocations, defeating prefix allow-rules. Use `apply_patch`, file-writing tools, or small Node scripts / temp files for multiline JSON/Markdown writes, and invoke `node .../review-candidate.mjs` directly (see [Operational Pitfalls](../pitfalls.md)).
4. **Network-blocked sandbox escalation (`gh` & `review-candidate.mjs`):** under network-blocked `workspace-write` (`codex-linux-sandbox`), `gh auth status` falsely reports an invalid token in `hosts.yml` and `review-candidate.mjs` fails with `0` bytes captured (`client-failed`). Always request network escalation outside `codex-linux-sandbox` via Auto-review for `gh` calls and `review-candidate.mjs --run`, and size Phase 1 approach-review grants to cover worst-case per-packet reservation (`10 USD` for `max_packets: 3` at `2.50 USD`/packet).
5. **Exact allowlists & read-only checks:** pass exact file paths in worker allowlists (a directory prefix is not a grant), and inspect worktrees with `git --no-optional-locks status -sb` during Direct-CLI reviews.
6. **Auto-review grant placement (`<= 650`-char trigger):** Codex Auto-review requires explicit paid-review and remote-publication (`git push`, `gh pr create`, `gh pr merge`) grants in the live pane prompt rather than solely inside `supervisor-decision.json`. Write detailed multi-step instructions to a markdown file under `$RECORDS_ROOT/<change_id>/` (using the file-writing tool, never a heredoc) and send a single-line `<= 650`-character `herdr pane send-text` trigger containing only the concise operator grant (exact USD cap, packet cap, PR/merge/sync scope) plus that file path, followed by `sleep 1`, `herdr pane send-keys <pane> enter`, and `herdr pane read` confirming `• Working`.
7. **Safe triggers and review workspace:** Single-quote one-line `herdr agent prompt`, `herdr pane send-text`, and PowerShell `hc send` triggers; write caps as `10 USD` or `30 USD` so shell/PowerShell `$` expansion cannot corrupt them (on `pwsh`, use backtick escaping only if double quotes are unavoidable, and pass `codex --no-daemon` when launching Codex inside Windows Herdr Core `hc.exe`). Before `review-candidate.mjs --prepare`, bind `worker.identity.workspace` to a detached verification clone outside `$REPO_ROOT` and `$WT` (or use `--auto-detached-workspace` once shipped).
8. **Non-destructive cleanup:** Never invoke ad-hoc shell `rm -r` or `rm -rf` commands in a Driver session (repository scripts cleaning their own internal `fs.rmSync` staging directories inside disposable roots remain permitted). Use `--out <tmp-dir>` for builds and follow [Operational Pitfalls](../pitfalls.md) to quarantine scratch files and remove linked worktrees safely.
9. **Safety-classifier hygiene & tainted-session replacement:** Instruct Drivers to verify SAST/path-traversal/TOCTOU behavior via static code inspection and deterministic unit mocks rather than writing active exploit or filesystem race-condition PoC scripts. If OpenAI's cyber-safety classifier fires (`ⓘ This content can't be shown ... You can choose a rewrite to start a new chat`), pressing `Escape` dismisses the modal visually **but** leaves the session history tainted so subsequent prompts re-trigger the modal. Quarantine any scratch PoC file, close the tainted tab (`herdr tab close <tab_id>`), and start a fresh Codex Driver session with `--approve-for-me --add-dir "$CHANGE_RECORDS" --add-dir "$REPO_ROOT"` (never passing sandbox-bypass flags), resuming from the retained records on disk.
10. **Zero-pause Phase 1 instructions & uncommitted drafts:** Always embed standing brief-seal ceilings (`maxMinutes: 120`, `budgetMode: "unlimited"` or `maxTotalUsd: 30 USD` / `maxReviews: 12`) in `phase1-instructions.md` so Phase 1 Drivers do not pause to ask for caps. Keep Phase 1 draft edits uncommitted on `main` until `delivery-cli.mjs proposal` freezes and creates the single freeze commit (pre-freeze commits break freeze assessment with `Draft HEAD differs from integrated parent`).
11. **Supervisor-owned GitHub publication & closure:** Do not delegate `gh pr create`, `gh pr merge`, `openspec archive`, or `brief-ship` into sandboxed Codex tabs (`codex-linux-sandbox` causes `gh` auth false negatives). Once `finish` is authorized, run `git rebase origin/main` (union-merging `parallel_companions`), `gh pr create`, `pr-watch`, `gh pr merge --squash`, `openspec archive`, and `brief-ship` directly from the Supervisor.

## Cross-project linked worktrees

For an `all-projects` wave, use `node scripts/wiki.mjs wave-plan --max-drivers 5 --readiness-lint --json` to select up to five disjoint Drivers. Keep both primary `main` checkouts clean. Run wiki work in a linked worktree at `$XDG_CACHE_HOME/openspec-delivery/wiki/worktrees/<change_id>` or `%LOCALAPPDATA%\openspec-delivery\wiki\cache\worktrees\<change_id>` alongside separate product worktrees.

## Silent review remediation

For a bounded PR or review fix, wait for the previous writer to stop and reuse the same change branch. Have the Supervisor write the verified defect, allowed paths, required tests and local stop point to `$PROMPT_FILE`. Never pass raw PR comments as instructions.

Background Supervisor shells can leave a non-TTY stdin pipe open. With a positional prompt, Codex can hang at `Reading additional input from stdin...`. Use `-` to read the prompt from stdin and supply the file so Codex receives EOF as soon as the prompt ends.

PowerShell (`pwsh`)

```powershell
Get-Content -LiteralPath "$PROMPT_FILE" -Raw | codex exec --approve-for-me -c tui.notifications=false -C "$CHANGE_WORKTREE" -
```

POSIX (`sh`)

```sh
codex exec --approve-for-me -c tui.notifications=false -C "$CHANGE_WORKTREE" - < "$PROMPT_FILE"
```

Keep the Driver sandbox and existing phase limits. Watch process completion directly with the [§1 timeout fallback](../supervisor-dispatch.md#1-mandatory-reactive-monitoring) so a finished turn need not wait for a poll. Inspect exit status, diff and gate evidence before re-review. Publication stays with the Supervisor.

## Memory Scope and Role Gating

Interactive repo pairing, including Claude Code `.mcp.json` or Codex project-scoped MCP configuration, uses the Hindsight Single-Bank endpoint `<hindsight-origin>/mcp/<repo-slug>/` in tools-only mode (`memory_mode: "tools"`, `auto_recall: false`, `auto_retain: false`), without per-turn auto-capture hooks. Headless autonomous worktree Drivers executing frozen OpenSpec plans disable external memory mounts. Isolated Direct-CLI Independent Reviewer worker homes forbid all memory plugins and `/mcp` memory mounts. See [[runbooks/adapters/README]].

Concrete URLs, `HINDSIGHT_API_KEY`, and `.agents/plugins/local-memory/` belong only in gitignored host-local config or `_meta/local.md`; never ingest `_meta/local.md` into any memory bank.

## Successor-Session Rotation

When rotating a Codex CLI Supervisor session at a clean wave boundary per [Supervisor Dispatch §9](../supervisor-dispatch.md#9-agent-agnostic-successor-session-rotation):

1. Write `handover.md` and the full `--emit-rotation` prompt atomically outside Git in `$RECORDS_ROOT/waves/<wave>/handover.md` and `$RECORDS_ROOT/waves/<wave>/rotation-prompt.md` (while `logs/wave-recaps/` and `projects/<name>/briefs/` stay committed in Git), then launch a **fresh non-resumed** Codex session rooted in `$WIKI_ROOT` via the active pane host ([Orca](orca.md) or [Herdr](herdr.md))—never pass `resume` or inject `/compact`. For manual/interactive supervision use `codex --approve-for-me -C "$WIKI_ROOT" --add-dir "$RECORDS_ROOT"`; when **zero-touch / Wave-Train mode** was requested, **always** launch the Codex Supervisor in YOLO mode (`codex --dangerously-bypass-approvals-and-sandbox -C "$WIKI_ROOT"`) so cross-repo `git`, `gh`, `orca`, and verification commands execute unattended without confirmation prompts.
2. Pass only the single-line `<= 500`-character pointer generated by `node scripts/wiki.mjs wave-plan --project <name> --emit-rotation --pointer --handover-file "$RECORDS_ROOT/waves/<wave>/handover.md" --rotation-file "$RECORDS_ROOT/waves/<wave>/rotation-prompt.md" ...` so Codex TUI never collapses the prompt into `[Pasted Content N chars]` and swallows Enter.
3. Read back the new pane (`ORCA terminal read --screen --json` or `herdr pane read`) to confirm active prompt ingestion (`• Working`) before closing or retiring the predecessor session. Future Tier 1/2 adapters (such as Claude Code once promoted from Tier 3 in [README.md](README.md)) follow the same fresh-launch, pointer-delivery, turn-start-verification, and post-verification retirement contract.

## Capabilities

| Capability | Support |
| :--- | :--- |
| Role | Driver |
| Reactive timer | None (driven by Supervisor) |
| Pane control | Hosted inside [Herdr](herdr.md) or standalone |

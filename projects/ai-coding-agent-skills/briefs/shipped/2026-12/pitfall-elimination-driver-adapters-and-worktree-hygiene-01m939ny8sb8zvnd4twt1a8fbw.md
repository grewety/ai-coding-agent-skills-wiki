---
title: Change Brief — Eliminate Driver Adapter, Orca/Herdr & Worktree Hygiene Pitfalls in Code
type: brief
project: ai-coding-agent-skills
slug: pitfall-elimination-driver-adapters-and-worktree-hygiene
change_id: pitfall-elimination-driver-adapters-and-worktree-hygiene-01m939ny8sb8zvnd4twt1a8fbw
github_issue: 223
prs: "#225, #228"
lane: shipped
status: shipped
stage: archiving
worktree_head: 5d5b4e9
next_action: "Implementation PR #225 squash-merged at 5d5b4e9 (3-OS CI + Aikido 100% green); Archive PR #228 (Closes #223) open for 3-OS CI before squash-merge, brief-ship, Wave 4 wave-recap + pitfalls pruning, and parallel Wave 5 dispatch"
priority: 10
depends_on: windows-herdr-test-agent-execution-01m8yc5n3frvvdy7ydxs1szwx0
scope_paths: skills/delivery-operations/release-train-supervisor, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, tests/delivery-operations.test.mjs, tests/herdr-selection.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs
scope_specs: release-train-supervision
updated: 2026-12-06
shipped_date: 2026-12-06
shipped_commit: e3fbe52
receipt_sha256: none
summary: "Shipped Eliminate Driver Adapter, Orca/Herdr & Worktree Hygiene Pitfalls in Code (#223) via PR #225 (5d5b4e9) and Archive PR #228 (e3fbe52); passed full 3-OS CI + Aikido."
---

# Change Brief: Eliminate Driver Adapter, Orca/Herdr & Worktree Hygiene Pitfalls in Code

## Goal

Move recurring Driver-dispatch, Orca/Herdr terminal lifecycle, Codex startup, and PR-closeout pitfalls out of prose checklists (`runbooks/pitfalls.md`) and into **automated guards and helper commands inside `release-train-supervisor`**, reducing CLI/TUI friction (`cli_error`, `shell_startup_race`), token waste, and manual closeout errors across Windows, macOS, and Linux.

## Pitfalls & Recap Friction Absorbed (Prune on Ship)

Consolidates and engineers out historical pitfalls `#10`, `#13`, `#14`, `#16`, `#20`, `#21`, `#22`, `#37`, `#39`, `#40`, `#44`, `#46`, `#47`, `#50` plus Wave 1–3 `wave-cli-error` (`wave-cli-error-01m94acz00kyky311tmg6fgbsd`) and `wave-shell-startup-race` friction:

1. **Short-pointer dispatch & `--keep-open` terminal reuse (`orca-driver-adapter.mjs` & Herdr helpers):**
   - Automatically write long phase briefs to `$RECORDS_ROOT/changes/<change_id>/` and send only a single-line `<= 500`-char pointer (single-quoted, `$`-safe) so Codex/TUI bracketed paste never swallows Enter.
   - Automatically omit creation-only flags (`--repo`, `--name`, `--agent`) when reusing a settled Orca `--keep-open` terminal on an existing linked worktree, encode exact `orca orchestration reply --id <msg_id> --run <run_id> --body` vs `orca orchestration send --run <run_id> --to <term_handle> --dispatch-id <ctx_id> --subject --body` command builders (eliminating Wave 3 Orca flag mismatch retries), and fail fast if a caller passes `--add-dir` pointing at an owner-private Windows config/records root.
   - Inject `-c check_for_update_on_startup=false` by default on Codex Driver launches so startup update modals never hijack the first prompt.
   - Use descriptor-based `openSync(..., O_NOFOLLOW)` + `fstatSync` + `readSync`/`writeSync` on any dynamic file I/O in `release-train-supervisor` scripts (eliminating Aikido SAST file-inclusion findings observed in Wave 3 `#217`).
2. **Deterministic teardown & worktree cleanup:**
   - Provide a single idempotent retire helper that executes `orca orchestration worker-stop --dispatch <id>` + `orca terminal close --terminal <h>` followed by `orca worktree rm --worktree "path:<wt>" --json` (removing worktrees cleanly from both Orca Desktop and Git, falling back to `git worktree remove` on non-Orca hosts; or `hc kill` + `hc rm` on Herdr Core), preventing Windows PTY `Permission denied` and stale Orca sidebar entries, and uses safe quarantine moves rather than ad-hoc `rm -rf`.
3. **Shift-left SAST, `pr-watch --settle-all`, and verified-email squash merges:**
   - Encode linked-worktree `opengrep-cli` invocation (falling back cleanly when `aikido_scan_paths` fails on linked worktrees), `pr-watch --settle-all` waiting for `Aikido Security: Deep Review`, and automatic `--author-email <git-user-email>` injection on `gh pr merge --squash` (preventing unrecognized-email `Co-authored-by:` trailers).
4. **Pre-freeze `parallel_companions` & test-inventory drift check:**
   - Automatically inspect `PROJECT.md` `parallel_companions` and scan `tests/` for literal skill-name inventory assertions before freezing a skill-modifying change so coupled companions are included in `scope_paths` up front.

## Hard Invariants

- Never weaken fail-closed adapter selection, private-path custody, or single-change grant binding.
- Keep `release-train-supervisor` within Hermes packaging limits (`<= 50` files, `verdict: safe` / `addedFindings: 0`) and keep all tracked files free of machine-local paths or credentials.

## Non-Goals

- Changing `openspec-delivery` / `autonomous-implementation-review` internal review scripts (tracked in [[pitfall-elimination-delivery-and-review-automation-01m939ny6qrntb2x6x4sq781nj]]).
- Patching upstream Orca, Herdr, or Codex binaries.

## Done Looks Like

- `release-train-supervisor` scripts enforce short-pointer dispatch, `--keep-open` reuse, Codex startup flags, ordered terminal-then-worktree teardown, verified-email squash merges, and pre-freeze companion discovery automatically with cross-OS unit tests.
- All corresponding temporary entries in `runbooks/pitfalls.md` tagged with `[[pitfall-elimination-driver-adapters-and-worktree-hygiene-01m939ny8sb8zvnd4twt1a8fbw]]` are pruned on ship.

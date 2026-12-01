---
title: Operational Pitfalls
type: runbook
updated: 2026-12-01
---

# Operational Pitfalls

One rule per entry. Add a rule here only after an operator promotes an observation brief from `projects/wiki/briefs/later/`.

1. During a Direct-CLI review, inspect a worktree with `git --no-optional-locks status -sb`. A bare `git status` refreshes the index and can change `contentSha256`.
2. Pass exact file paths in worker allowlists. A directory prefix is not a grant.
3. Invoke `review-candidate.mjs` directly. Do not wrap it in a compound `set -e` script.
4. Source the SSH agent environment and the env-secret file with `set -a; source …; set +a` so assignments that are not `export` reach child CLIs. The paths stay in `_meta/local.md`.
5. Keep per-change live state in that change's active brief (`briefs/now/<change_id>.md`) only. `hot.md` and `TRAIN.md` are static Dataview dashboards.
6. Never copy a path, host, or secret from `_meta/local.md` into a tracked file.
7. On `invalid-native-output`, read the fixed-enum diagnostic reason before spending another full review budget.
8. Use the harness adapter for command flags. Do not reuse one harness's flags in another.
9. Record a process mistake as an observation brief in `projects/wiki/briefs/later/`. Change a runbook only after the operator promotes it.
10. Keep `herdr pane send-text` payloads strictly `<= 650` characters (prefer `supervisor-decision.json` or an instruction file under `$RECORDS_ROOT/<change_id>/` plus a 1-line trigger per [Supervisor Dispatch](supervisor-dispatch.md#6-driver-handover-file-contract)). Longer pastes can trigger bracketed-paste mode (`[Pasted Content ...]`) and swallow a single `enter`; run `sleep 1`, `herdr pane send-keys <pane> enter`, and confirm `• Working` via `herdr pane read`.
11. For multi-packet Direct-CLI reviews, prefer a strict zero-preamble reviewer config (such as pinned Opus 4.6, or Grok `receipt-only` when opted in; config paths in `_meta/local.md`) if a model drifts into prose `Verdict:` lines before `BEGIN_REVIEW_RECEIPT`.
12. Enforce the project's standing automatic caps internally: run routine diagnostic probes (`<= $0.25`) and bounded Direct-CLI review retries within the cap declared in `PROJECT.md` (for example `$25.00` / 10 reviews) without interrupting the operator with a Decision Card.
13. For Codex `--approve-for-me` Auto-review, place the concise explicit operator grant (exact USD cap, packet cap, and PR/merge/sync scope) directly in the `<= 650`-character 1-line pane trigger alongside the path to a dedicated instruction file under `$RECORDS_ROOT/<change_id>/` (written via file-writing tool, never heredoc); on-disk JSON files alone do not satisfy Auto-review for paid reviews or remote GitHub publication.
14. Single-quote every one-line `herdr agent prompt` or `herdr pane send-text` trigger and spell caps as `10 USD` or `30 USD` to prevent shell expansion of dollar amounts.
15. Before `review-candidate.mjs --prepare`, bind `worker.identity.workspace` to a detached verification clone outside `$REPO_ROOT` and `$WT` (or use `--auto-detached-workspace` once available).
16. Never invoke ad-hoc shell `rm -r` or `rm -rf` commands in Driver sessions (repository scripts such as `npm test`, `npm run build --out`, and `install:local` cleaning their own internal `fs.rmSync` staging subdirectories inside disposable roots remain permitted): build with `--out <tmp-dir>` and quarantine obsolete scratch files or clones with `mv <path> ${TMPDIR:-/tmp}/openspec-trash/obsolete-<slug>-<utc-ts>-<name>` in a `0700` directory on the same filesystem; for linked worktrees move untracked and ignored files out first, then use `git worktree remove` without `--force`, never raw-move the worktree root.
17. **Scope full-suite V8 coverage-parity runs to test-suite refactors:** Include serial baseline-to-candidate V8 coverage-parity runs in Driver instructions only when the frozen Goal Contract explicitly governs equivalent test-suite refactoring (target-repo `AGENTS.md` Verification). Carrying parity into standard feature or custody changes burns ~20+ minutes across baseline, draft, and candidate runs and can trigger spurious ~`0.01%` serial-vs.-sharded branch deltas even when all Goal Contract gates (`npm test`) pass.
18. Before dispatching remote-host SSH qualification Drivers, verify a live `SSH_AUTH_SOCK` (`ssh-add -l`, falling back from stale `agent-environment` files to the live agent socket in `_meta/local.md`) and probe remote binaries via a login shell (`zsh -lic` / `bash -lc`) plus `~/.local/bin` and `/opt/homebrew/bin`.
19. Phrase Hermes `skills-guard` Goal Contract invariants as `verdict: safe` (`0` findings) on newly added skill packages plus `addedFindings: 0` against the `main` baseline across the full repository, rather than requiring zero cautions on pre-existing baseline packages.
20. Before sealing or freezing any brief that modifies or adds files under `skills/**`, inspect `PROJECT.md` `parallel_companions` and grep `tests/` for literal package, version, and file-inventory assertions referencing the modified skill names so coupled test/doc companions are included in `scope_paths` up front.
21. When MCP `aikido_scan_paths` exits `2` (`Could not get files from git ls-files`) on linked worktrees, run the cached `opengrep-cli` binary directly with `scan --experimental --no-git-ignore --config "$HOME/.cache/aikido-mcp/opengrep_rules/rules" --json <changed-files...>` to scan worktree files in `< 2s` without temporary clones.
22. Wait for `Aikido Security: Deep Review` and all other active PR review checks to reach `COMPLETED` (`pr-watch --settle-all`) before reading GraphQL `reviewThreads` or dispatching a PR remediation batch, avoiding split commits across streaming inline comments.
23. Never write active exploit or filesystem race-condition PoC scripts in Codex Drivers (verify SAST/TOCTOU behavior via static inspection and deterministic unit mocks); if OpenAI's safety classifier triggers (`ⓘ This content can't be shown`), quarantine any scratch script, close the tainted tab, and start a fresh `--approve-for-me` Driver session from retained records.
24. Pass only repository-relative gate commands (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`) into `gate-capture.mjs` so tracked `schemaVersion: 2` `evidence/receipt.json` stays free of private host paths; run local SAST (`opengrep-cli`) and `skills-guard` baseline comparisons separately as retained sidecar checks under `$RECORDS_ROOT/<change_id>/`, and pre-bundle `max_packets: 10` within the standing `20 USD` / `30 USD` caps for multi-group Phase 2 dispatches.
25. Always include `"Read-only sandbox cannot execute shell commands or rehash external files"` in `charter.boundaries` for `charter-v1` approach reviews, and align minor measurable thresholds between brief and delta specs before re-reviewing after a `packet-proof` JSON schema error.
26. Instruct Codex `--approve-for-me` Drivers to invoke `review-candidate.mjs` with network escalation outside `codex-linux-sandbox`, and size Phase 1 approach-review grants to cover worst-case per-packet reservation (`10 USD` for `max_packets: 3` at `2.50 USD`/packet).
27. Do not run `--probe-check` against built-in qualified Level-2 production reviewer configs (`--probe-check` validates bounded `30s`/`$0.01` probe configs), and include explicit Direct-Driver (`schemaVersion: 2`) edit authorization in Phase 2 `approve and run` triggers on any repo parent predating Direct-Driver consolidation.
28. Declare `>= 128k` effective context window as an explicit prerequisite when selecting Direct-CLI reviewer models for standard `65 KB` packets, and use smaller configurable packet caps when targeting smaller-context or slower-reasoning models so packets settle reliably within `600s`.
29. Have the Supervisor write and offline-check (`review-candidate.mjs --check`) `admission.json` and `cost-control.json` directly after Driver `--prepare` rather than letting Drivers hand-author admission payloads, preventing schema retries.
30. Never use shell heredocs (`<<EOF` / `<<'EOF'`) in Codex Driver sessions or Supervisor-generated scripts/commands; write multiline inputs via `apply_patch`, file-writing tools, or Node scripts / temp files so Codex Auto-review prefix allow-rules remain intact.

## Periodic Mechanical-vs-Judgement Audit

Periodically audit this list during wiki retrospectives:
- **Mechanical rules** (deterministic file, frontmatter, path, or link invariants such as `#5` and `#6`) should graduate into automated checks in `scripts/wiki-check.mjs` and be pruned or marked enforced here.
- **Judgement rules** (runtime CLI ergonomics, sequencing, or diagnostic triage) stay here as short, high-signal reminders.

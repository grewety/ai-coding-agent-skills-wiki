---
title: Operational Pitfalls
type: runbook
updated: 2026-11-29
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
16. Never use `rm -rf` in Driver sessions: build with `--out <tmp-dir>` and quarantine obsolete scratch files or clones with `mv <path> ${TMPDIR:-/tmp}/openspec-trash/obsolete-<slug>-<utc-ts>-<name>` in a `0700` directory on the same filesystem; for linked worktrees move untracked and ignored files out first, then use `git worktree remove` without `--force`, never raw-move the worktree root.

17. **Scope full-suite V8 coverage-parity runs to test-suite refactors:** Include serial baseline-to-candidate V8 coverage-parity runs in Driver instructions only when the frozen Goal Contract explicitly governs equivalent test-suite refactoring (target-repo `AGENTS.md` Verification). Carrying parity into standard feature or custody changes burns ~20+ minutes across baseline, draft, and candidate runs and can trigger spurious ~`0.01%` serial-vs.-sharded branch deltas even when all Goal Contract gates (`npm test`) pass.

## Periodic Mechanical-vs-Judgement Audit

Periodically audit this list during wiki retrospectives:
- **Mechanical rules** (deterministic file, frontmatter, path, or link invariants such as `#5` and `#6`) should graduate into automated checks in `scripts/wiki-check.mjs` and be pruned or marked enforced here.
- **Judgement rules** (runtime CLI ergonomics, sequencing, or diagnostic triage) stay here as short, high-signal reminders.

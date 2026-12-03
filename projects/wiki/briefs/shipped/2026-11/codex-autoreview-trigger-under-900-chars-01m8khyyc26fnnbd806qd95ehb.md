---
title: Observation — Codex Auto-Review Grant Placement vs. Herdr 900-Char Paste Limit
type: brief
project: wiki
slug: codex-autoreview-trigger-under-900-chars
change_id: codex-autoreview-trigger-under-900-chars-01m8khyyc26fnnbd806qd95ehb
github_issue: null
lane: shipped
status: shipped
updated: 2026-11-29
shipped_date: 2026-11-29
shipped_commit: 0e8a36f
receipt_sha256: none
summary: "Promoted <= 650-char Herdr trigger + explicit Auto-review grant + externalized instruction-file rule into runbooks/pitfalls.md (#10, #13) and runbooks/adapters/codex.md"
---

# Observation: Codex Auto-Review Grant Placement vs. Herdr 900-Char Paste Limit

## What Happened

During `#98` (`[[parallel-gates-and-incremental-review-speedup-01m8hr9dsxmnrvz3ate0esbq6p]]`), two operational constraints interacted:
1. Codex `--approve-for-me` Auto-review does **not** treat `supervisor-decision.json` on disk as an operator grant for expanded paid external reviews (`> $2.50`) or remote GitHub publication (`git push` / `gh pr create` / `gh pr merge`)—the explicit authorization must appear directly in the pane prompt.
2. Putting both the explicit authorization and detailed instructions directly in `herdr pane send-text` exceeded 900 characters once (1,022 chars during `#98` closure), triggering Herdr bracketed-paste mode (`[Pasted Content 1022 chars]`) and swallowing the first `enter` (Pitfall `#10`).

## Suggested Control-Plane Rule (Candidate Pitfall `#13` / Pitfall `#10` Refinement)

- Keep every `herdr pane send-text` trigger strictly **`<= 650` characters**.
- Put detailed multi-step instructions in a dedicated markdown file under `$RECORDS_ROOT/<change_id>/` (written via file-writing tool, never heredoc).
- Put **only** the concise explicit operator authorization (exact dollar cap, packet cap, PR/merge/sync scope) plus the instruction file path in the 1-line `herdr pane send-text` trigger, followed by `sleep 1`, `herdr pane send-keys <pane> enter`, and a `herdr pane read` check confirming `• Working`.

## Promotion Criteria

Promote to `runbooks/pitfalls.md` and `runbooks/adapters/codex.md` only after explicit operator approval.

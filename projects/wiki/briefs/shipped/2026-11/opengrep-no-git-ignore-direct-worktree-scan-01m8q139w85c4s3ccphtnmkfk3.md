---
title: Observation — Direct opengrep --experimental --no-git-ignore Worktree SAST Scan
type: brief
project: wiki
slug: opengrep-no-git-ignore-direct-worktree-scan
change_id: opengrep-no-git-ignore-direct-worktree-scan-01m8q139w85c4s3ccphtnmkfk3
github_issue: null
lane: shipped
status: shipped
scope_paths: runbooks/pitfalls.md, projects/ai-coding-agent-skills/PROJECT.md
updated: 2026-11-30
shipped_date: 2026-11-30
shipped_commit: 48a89aa
receipt_sha256: none
summary: "Promoted direct opengrep --experimental --no-git-ignore worktree SAST scan into pitfalls #21 and supervisor-dispatch"
---

# Observation: Direct `opengrep --experimental --no-git-ignore` Worktree SAST Scan

## Context (`#118` & `#119` Shift-Left SAST Telemetry)

Calling `aikido_scan_paths` via MCP (`irigate`) failed with `Opengrep execution failed with exit code 2: Could not get files from git ls-files` even when passed standalone `git clone` snapshots with real `.git/` directories, because the MCP server spawns `opengrep-cli` from its own working directory rather than `root`, and running `opengrep-cli` directly without `--experimental` fails if `pyopengrep` is absent from `PATH`.

## Verified Recipe

Running the cached pure-OCaml binary directly with `--experimental --no-git-ignore`:

```bash
"$HOME/.cache/aikido-mcp/opengrep-1.32.0/opengrep-cli" scan \
  --experimental --no-git-ignore \
  --config "$HOME/.cache/aikido-mcp/opengrep_rules/rules" \
  --json <changed-script-paths...>
```

executes all `113` Aikido/Opengrep rules directly against linked worktree files in `< 2s` with zero temporary `git clone` overhead.

## Follow-Up

- Updated `projects/ai-coding-agent-skills/PROJECT.md` public-repo `finish` guidance with this exact command; promote to `runbooks/pitfalls.md` when batching recent observations.

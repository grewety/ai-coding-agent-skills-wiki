---
title: Operational Pitfalls
type: runbook
updated: 2026-11-27
---

# Operational Pitfalls

One rule per entry. Add a rule here only after an operator promotes a row from [[projects/wiki/corrections]].

1. During a Direct-CLI review, inspect a worktree with `git --no-optional-locks status -sb`. A bare `git status` refreshes the index and can change `contentSha256`.
2. Pass exact file paths in worker allowlists. A directory prefix is not a grant.
3. Invoke `review-candidate.mjs` directly. Do not wrap it in a compound `set -e` script.
4. Source the SSH agent environment and the env-secret file with `set -a; source …; set +a` so assignments that are not `export` reach child CLIs. The paths stay in `_meta/local.md`.
5. Keep the live narrative in `projects/<name>/STATE.md` only. `hot.md` is an index.
6. Never copy a path, host, or secret from `_meta/local.md` into a tracked file.
7. On `invalid-native-output`, read the fixed-enum diagnostic reason before spending another full review budget.
8. Use the harness adapter for command flags. Do not reuse one harness's flags in another.
9. Append a process mistake to [[projects/wiki/corrections]]. Change a runbook only after the operator promotes that row.

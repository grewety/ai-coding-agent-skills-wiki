---
title: Observation Brief — Windows Sandbox Commit Friction and Early Brief-Readiness Observations
type: brief
project: wiki
slug: windows-sandbox-and-brief-readiness-observations
change_id: windows-sandbox-and-brief-readiness-observations-01m8yd9g5qk77xbwssem3znjpj
github_issue: null
lane: shipped
status: shipped
updated: 2026-12-03
shipped_date: 2026-12-03
shipped_commit: a473176
receipt_sha256: none
summary: "Promoted Windows sandbox ergonomics into antigravity.md and pitfalls #37-#38; folded brief-readiness lint into cross-os-reliability"
---

# Observation Brief: Windows Sandbox Commit Friction and Early Brief-Readiness Observations

## Observed Friction (Windows Antigravity Supervisor Session, 2026-12-03)

1. **Windows sandbox `.git/index.lock` & sibling-repo `EPERM` multiplied commit approval roundtrips:**
   - Inside Antigravity's Windows sandbox, `git add` failed with `Unable to create '.../.git/index.lock': Permission denied`, and `node scripts/wiki.mjs reconcile` could not inspect the sibling target checkout (`$REPO_ROOT`), misreporting the sandbox denial as `repository identity mismatch` (product fix folded into [[cross-os-reliability-and-parallel-multi-operator-git-01m8y9jkqq5ex031d0gff059ed]]).
   - Splitting small brief-only wiki additions into 3 separate `git add` + `git commit` batches required 6 separate unsandboxed approval roundtrips (~8 minutes of operator wait time), plus a mid-commit halt when `git config user.name`/`user.email` was unset on the fresh Windows host.
   - *Fix candidate for `runbooks/adapters/antigravity.md` & `runbooks/pitfalls.md`:* Document Windows sandbox `.git/index.lock` and sibling-repo `reconcile` boundaries; pre-verify `git config user.name` and `user.email` before staging; avoid over-splitting cohesive brief-only commits on approval-gated Windows hosts; keep unsandboxed `git add` / `git commit` invocations single-binary and prefix-matchable.
2. **Concurrent untracked edits in the same wiki checkout can block another agent's pre-commit hook:**
   - Because `scripts/lib.mjs` `scannedFiles()` scans all untracked files (`git ls-files --others --exclude-standard`) during `.githooks/pre-commit`, a second session writing a draft brief into the same wiki checkout while another session is mid-commit immediately fails the first session's commit if the draft has any `wiki-check` violation.
   - *Fix candidate for `runbooks/pitfalls.md` & `runbooks/supervisor-dispatch.md`:* Keep parallel agents/runtimes out of the same wiki working tree during mutations (use separate clones/worktrees for concurrent runtime tests), and consider whether `.githooks/pre-commit` should warn vs. fail on unrelated unstaged/untracked files outside the staged commit boundary.
3. **Brief readiness defects & unsequenced `next/` overlaps only surfaced via manual code audit:**
   - `wiki-check.mjs --strict` validates frontmatter and links, but does not verify that declared `scope_paths` exist in `$REPO_ROOT`, check mechanical companion coverage, flag when `autonomous-implementation-review` is at its 50/50 file cap, or warn when two `briefs/next/` entries declare `depends_on: none` while colliding on skill/spec scope.
   - *Fix candidate:* Add an optional read-only `wiki.mjs doctor` / `wave-plan` pre-dispatch readiness lint that warns on nonexistent `scope_paths` and unsequenced overlapping `next/` briefs before Supervisor dispatch.

## Disposition (Promoted, 2026-12-03)

- Items 1–2 promoted directly into `runbooks/adapters/antigravity.md` (`## Windows Sandbox & Commit Ergonomics`) and `runbooks/pitfalls.md` (`#37`, `#38`).
- Item 3 folded into [[cross-os-reliability-and-parallel-multi-operator-git-01m8y9jkqq5ex031d0gff059ed]] (`briefs/next/`).
- Ready to `brief-ship` once committed.

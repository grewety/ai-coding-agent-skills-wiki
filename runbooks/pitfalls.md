---
title: Operational Pitfalls
type: runbook
updated: 2026-12-05
---

# Operational Pitfalls

**Budget & Default Pruning Policy:** Keep this file **minimal (`<= 15` active rules)** so session startup (`node scripts/wiki.mjs recap`) stays fast and low-token.
- **Default rule (`friction -> brief -> code -> prune`):** Whenever `wave-recap` or live operation uncovers fixable friction, **mint or update an engineering brief** (`projects/<name>/briefs/later/` or `projects/wiki/briefs/later/`) to eliminate the root cause in code, scripts, or CI rather than adding permanent prose rules here.
- **Tagging & Pruning:** Every entry below MUST be tagged either `[external]` (unfixable vendor/OS constraint) or `[fix: [[<change_id>]]]` (temporary workaround until that brief ships). Revisit and prune this file on **every `wave-recap`** and immediately whenever a linked fix brief ships.

## Active Rules

1. `[external]` **Read-only worktree inspection during reviews:** Use `git --no-optional-locks status -sb` while a Direct-CLI review is in flight (bare `git status` refreshes the index and can mutate `contentSha256`). `[fix: [[pitfall-elimination-delivery-and-review-automation-01m939ny6qrntb2x6x4sq781nj]]]`
2. `[external]` **No shell heredocs or ad-hoc `rm -rf` in Codex Drivers:** Write multiline content via `apply_patch`/file tools (never `<<EOF` heredocs, which break Codex prefix allow-rules) and quarantine obsolete scratch dirs instead of ad-hoc `rm -rf`.
3. `[external]` **No exploit/race PoC scripts in Codex Drivers:** Verify SAST/TOCTOU behavior via static inspection and deterministic unit mocks; active exploit PoCs trigger OpenAI's safety classifier (`This content can't be shown`).
4. `[external]` **Isolate concurrent runtimes & Windows clones:** Never run two concurrent runtimes (e.g., Orca and Herdr) against the same clone or wiki working tree during active mutations—use separate clones and isolated `OPENSPEC_DELIVERY_RECORDS_ROOT` / `CACHE_ROOT`.
5. `[external]` **Never pass Windows Codex `--add-dir` on owner-private roots:** Codex stamps its Windows sandbox SID onto `--add-dir` targets, breaking `privatePath()` owner-only NTFS ACL checks. `[fix: [[pitfall-elimination-driver-adapters-and-worktree-hygiene-01m939ny8sb8zvnd4twt1a8fbw]]]`
6. `[external]` **Non-exported env files & SSH login probes:** Source SSH/env files with `set -a; source …; set +a` (or verify `Get-Service ssh-agent` / `ssh-add -l` on Windows) and probe remote binaries via a login shell (`zsh -lic` / `bash -lc`).
7. `[external]` **Fix flaky CI race tests immediately:** When the same CI test fails twice on a timeout or polling race, diagnose and fix the race immediately rather than burning CI rerun roundtrips.
8. `[fix: [[legacy-test-suite-windows-macos-portability-01m90qxq5yq8qrjmskk1g3w1m9]]]` **Short owner-private Windows export/temp roots (`<= 260` chars):** Point `TEMP`/`TMP` and review exports at short owner-private roots in `_meta/local.md` until `windowsAclScript` supports `\\?\` long paths.
9. `[fix: [[pitfall-elimination-delivery-and-review-automation-01m939ny6qrntb2x6x4sq781nj]]]` **Direct-CLI review & archive automation gaps:** Invoke `review-candidate.mjs` directly (no `set -e` wrapper) with detached workspace, include `"Read-only sandbox cannot execute shell commands or rehash external files"` in `charter.boundaries`, omit `"authentication"` in Windows `claude` `host.json`, use `agy ... "--print=<prompt>"` + static-only `--settings`, pass repo-relative commands to `gate-capture.mjs`, verify YAML frontmatter after `openspec archive`, and check Hermes `skills-guard` baseline parity before `finish-ready`.
10. `[fix: [[pitfall-elimination-driver-adapters-and-worktree-hygiene-01m939ny8sb8zvnd4twt1a8fbw]]]` **Orca/Herdr dispatch, teardown & merge automation gaps:** Keep `--spec`/pane payloads `<= 500` chars (single-quoted, pointing to `$RECORDS_ROOT` files), omit `--repo`/`--name`/`--agent` when reusing settled Orca `--keep-open` terminals, pass `-c check_for_update_on_startup=false` to Codex, close settled Orca terminals before `git worktree remove`, use cached `opengrep-cli` on linked worktrees when `aikido_scan_paths` exits `2`, wait for `pr-watch --settle-all`, and pass `--author-email` matching Git `user.email` on `gh pr merge --squash`.
11. `[fix: [[pitfall-elimination-driver-adapters-and-worktree-hygiene-01m939ny8sb8zvnd4twt1a8fbw]]]` **Pre-freeze companion discovery:** Before freezing any `skills/**` change, check `PROJECT.md` `parallel_companions` and grep `tests/` for literal skill-name inventory assertions so coupled companions land in `scope_paths` up front.
12. `[external]` **Harness-specific flags & exact file allowlists:** Read the matching file in `runbooks/adapters/` (never mix flags across harnesses), pass exact file paths in worker allowlists (never directory prefixes), and read `invalid-native-output` fixed-enum diagnostics before re-spending review budget.

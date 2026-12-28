# Wave wave-39

## Retrospective

### 1. What determined the critical path?

Wave-39 shipped two parallel changes end-to-end in ~58 minutes wall time with zero CI failures: (1) wiki-pty-installer-test-and-help-drift-01may93nara93es6qpa9k7fyyp (#1143, PR #1145 at 51a87c25 + archive PR #1146 at e50f6d74, wiki-delivery-sync and @grewety/delivery-wiki 1.39.17 in delivery-operations 1.49.25) and (2) supervisor-driver-sandbox-and-cli-ergonomics-01maxk8nw7va7dnxn4c08bwrz8 (#1144, PR #1147 at 0dc7719d + archive PR #1148 at 20cc9185, release-train-supervisor 1.31.17 in delivery-operations 1.49.26). Live Blacksmith CI telemetry was 15/15 green on the first attempt for both PRs: PR #1145 (run 52297711070: Ubuntu 152s, macOS 175s/206s median 190.5s, Windows 12 shards 172s-266s median 210.5s, peak win1 266s / win4 256s) and PR #1147 (run 52301114759: Ubuntu 157s, macOS 174s/201s median 187.5s, Windows 12 shards 197s-277s median 229s, peak win5 277s / win4 252s). Archive PRs #1146 and #1148 completed in ~35-45s each, and both main Verify skills + Publish skills workflows at 20cc9185 succeeded. Non-CI critical path was #1144 Phase 2 (~11m including supplemental Hermes scan) plus bounded rebase + Opus/Neon review-fix turn (~6m).

### 2. Which round trips were preventable?

Three preventable roundtrips occurred, all caught before pushing to CI: (1) #1143 charter-v1 needed R1->R2->R3 because the initial Phase 1 plan passed detached/stdio through promisified execFile (which silently drops both options), listed non-runnable tests/delivery-operations-wave-train.mjs instead of tests/delivery-operations-supervisor.test.mjs, omitted N.N task IDs, and used setsid -w script -qec (which re-allocated a PTY) for the non-TTY gate; (2) #1144 charter-v1 needed R1->R2 to split shadow-store vs external/pointer store semantics, scope wave-train-lifecycle.mjs for optional grant.store_id, and include the real run-only preflight suites in gates[0]; (3) #1144 Opus 5.6 R2 caught macOS __CF_USER_TEXT_ENCODING env injection in the new default-runner test plus missing skip reason strings, preventing a 4-minute macOS CI failure.

### 3. How efficiently did we use tokens?

Fresh 0%-context Wave-39 Supervisor (t6d) retired predecessor t5x immediately on startup and ran parallel gpt-6.1-terra planning, gpt-6-luna R2 fixes, gpt-6.3-astra Phase 2 execution with live tee streaming in Herdr Core panes, and two-stage reviews (Claude Opus 5.6 + AgY Gemini Neon second opinion). Neon caught a real Medium shadow-store EACCES/symlink fail-open gap and Windows accessSync ACL gap on #1144 plus a Low non-ESRCH timeout settlement guard on #1143; test-only Low fixes on both PRs skipped unnecessary R2/R3 delta reviews while keeping 0 CI reruns.

### 4. What unexpected problems did we encounter?

(1) codex 0.180.0 removed --full-auto on codex exec (resolved immediately with --dangerously-bypass-approvals-and-sandbox per _meta/local.md). (2) agy -p --model ... treats --model as the positional prompt; stream-json print mode requires placing -p='' at the end. (3) wiki.mjs brief-move refuses WSL2 Windows-mount drvfs mutations via wiki-vault-lock.mjs ('Use the native Windows vault writer'), requiring git mv + git add + wiki-check.mjs --strict on WSL2. (4) git mv after in-place edits leaves unstaged frontmatter changes unless git add is also run before commit. (5) install-local-skills.mjs --update blocked on a pre-existing conflicting Hermes hub registration for autonomous-implementation-review; running with --client claude-code --client codex --client agy updated all 9 native skill packages cleanly while preserving the operator's Hermes hub state. (6) Uncommitted operator edits (index.md, references/openai-symphony-evaluation.md) appeared in the wiki checkout during Wave 39 and were preserved untouched via exact-path commits.

### 5. Which limits are approaching?

Zero new headroomAlerts at 20cc9185 (4 unchanged baseline items: openspec-delivery 47/60, wiki-delivery-sync 50/60, contained-independent-review/spec.md 41851/38250, openspec-integration/spec.md 38778/38250). Major improvement: skills/delivery-operations/AGENTS.md dropped from 9,372 B to 8,287 B, restoring 1,116 B of cumulative chain headroom (23,460 / 24,576 B vs 35 B before Wave 39). README.md is 15,112 / 15,200 B (88 B below warn cap — watch in future updates). wave-train.mjs is 39,086 / 46,000 B (729 / 900 lines), wiki-help.mjs is 43,473 / 46,000 B, release-train-supervisor stays at 42/50 files. runbooks/pitfalls.md remains minimal at 7/15 active external rules (0 untracked, 0 shipped fix links).

### 6. Which interruptions were unnecessary?

Zero Decision Cards emitted during Wave 39; all planning revisions, parallel companion rebases (1.49.25 -> 1.49.26), and test-only review fixes executed cleanly under the Zero-Touch Wave-Train grant.

### 7. How should the plan change?

Both Wave-39 briefs (#1143 and #1144) shipped and archived cleanly at 20cc9185 with green Verify skills and Publish skills on main. Wave-39 Spec Drift Audit on release-train-supervision recorded 1 low code-ahead wording note (unusable vault openspec directory with no shadow owner fails closed deliberately in wave-train.mjs:581-585). Per AGENTS.md Anti-Self-Perpetuation Stop Rule and Clean Primary Checkouts rule: briefs/next/ is now empty (only operator-gated Wave D watchdog-daemon-and-prompt-pipeline-configurator-01maw39teg5awhh880q0rnmekj remains in briefs/later/), zero new headroomAlerts exist, and the wiki checkout contains uncommitted operator edits (index.md and references/openai-symphony-evaluation.md). Halting the Wave-Train cleanly after pushing Wave-39 recap and verifying hosted wiki-check CI rather than inventing synthetic briefs or rotating on a dirty wiki checkout.

# Wave wave-38

## Retrospective

### 1. What determined the critical path?

Wave-38 shipped two parallel changes end-to-end: (1) `win12-measured-calibration-and-taskkill-race-01may0p06ekm3cexw9dm32sbj4` (#1137, PR #1139 at `edb3527d` + archive PR #1140 at `3390563c`, `release-train-supervisor` 1.31.16 in `delivery-operations` 1.49.23) and (2) `shadow-store-wave-recap-and-orphan-check-01may0p06bty8bfpzdbamx55gt` (#1138, PR #1141 at `5de50aa6` + archive PR #1142 at `c21ab4df`, `wiki-delivery-sync` and `@grewety/delivery-wiki` 1.39.16 in `delivery-operations` 1.49.24). Live Blacksmith CI telemetry verified the `win32/12` improvement across two consecutive 15/15 green runs: PR #1139 (`run 52282758551`: Ubuntu 159s, macOS 173s/201s median 187s, Windows 12 shards 182s–248s median 206s; `win8` cut -50.7% from 369s to 182s, `win7` cut from 285s to 192s, peak cut -32.8% from 369s to 248s) and PR #1141 (`run 52290549861`: Ubuntu 154s, macOS 167s/204s median 185.5s, Windows 12 shards 166s–271s median 208s; `win8` 166s, `win7` 194s, `win4` 253s, `win1` 271s). Non-CI latency was dominated by two avoidable waits: a 21-minute stall in `tests/wiki-bootstrap-installers.test.mjs:325` hanging on `/dev/tty` inside an interactive PTY shell without a timeout floor, and a 5-minute gap when a `TimerCondition: "any"` CI timer auto-cancelled upon an unrelated wiki commit completing.

### 2. Which round trips were preventable?

Four preventable roundtrips occurred: (1) both Phase 1 Drivers initially exited early on `openspec update --dry-run` `asks: true` `legacy-artifacts` because pre-verified OpenSpec 2.4.2 readiness was not stated explicitly in `phase1-instructions.md`; (2) `charter-v1` R1 caught missing scope/gate entries on both changes (non-runnable wave-train helper in `gates[0]`, missing `delivery-operations-fixture.mjs`, zero-net-duration swap coupling); (3) `shadow-store` took R1->R2->R3 to close all `--all-specs` early-fallback edge cases (dual-ownership collision, gitlink/symlink trailing-slash `ls-tree`, deleted/empty `openspec/` at vault `HEAD`); and (4) PR #1141 hit a 1-byte cumulative `AGENTS.md` cap failure (`24,577 / 24,576 B` on `skills/delivery-operations/AGENTS.md`) after rebasing onto #1137 because `check-candidate.test.mjs` was not in the fast post-rebase subset and `skills/delivery-operations/AGENTS.md` had only 35 B of headroom left.

### 3. How efficiently did we use tokens?

Fresh 0%-context Wave-38 Supervisor (`t5x`), immediate cleanup of predecessor `t5p`, parallel `gpt-6.1-terra` planning + `gpt-6-luna` mechanical R2/polish turns + `gpt-6.3-astra` Phase 2 execution, and two-stage reviews (Opus 5.6 + AgY Gemini Neon 62.5k/68.9k tokens) caught a real Medium dual-ownership fallback bug on #1138 and verified #1137 clean without needing an R2 delta review (tests+docs polish only). Switching Herdr Driver launches to `bash -o pipefail -c '... 2>&1 | tee <log>'` restored live pane visibility after operator feedback.

### 4. What unexpected problems did we encounter?

(1) `tests/wiki-bootstrap-installers.test.mjs:325` (`Confirmation requires a terminal`) hangs indefinitely when run inside a PTY shell because `bash install.sh` opens `/dev/tty` unless detached with `setsid -w`. (2) `schedule` with `TimerCondition: "any"` auto-cancels when an unrelated background task (e.g. wiki commit) finishes; CI watch timers must use `TimerCondition: "never"`. (3) Background `run_command` without `NotificationTimeoutSeconds` can hang silently if a test blocks. (4) Redirecting `codex exec > phase2.log 2>&1` left Herdr Core panes blank until switched to `2>&1 | tee`. (5) Calling bare `npm run build` in WSL2 invoked Windows `npm.cmd`/`cmd.exe` on a UNC path; calling Linux `node scripts/build-distribution.mjs` directly avoided the interop failure. (6) `skills/delivery-operations/AGENTS.md` sits at `24,541 / 24,576 B` (only 35 B below headroom warning).

### 5. Which limits are approaching?

Zero new `headroomAlerts` at `c21ab4df` (4 unchanged baseline items: `openspec-delivery` 47/60, `wiki-delivery-sync` 50/60, `contained-independent-review/spec.md` 41851/38250, `openspec-integration/spec.md` 38778/38250). `README.md` remains `15,061 / 15,200 B`. `wiki-overlap.mjs` is `44,338 / 46,000 B` and `wiki-wave-recap.mjs` is `44,506 / 46,000 B`. Critical near-miss: `skills/delivery-operations/AGENTS.md` cumulative chain is `24,541 / 24,576 B` (35 B headroom) — scheduled for cleanup in Wave 39. `runbooks/pitfalls.md` stays minimal at 7/15 active external rules (0 untracked, 0 shipped fix links).

### 6. Which interruptions were unnecessary?

Zero Decision Cards emitted; operator nudges were strictly due to silent pane redirection (fixed via `tee`) and the PTY test hang + `TimerCondition: "any"` timer cancellation (both turned into Wave 39 engineering/doc fixes).

### 7. How should the plan change?

Shipped and archived both #1137 (PR #1139/#1140) and #1138 (PR #1141/#1142) with 0 Wave-38 spec-drift findings on both `delivery-wiki` and `native-test-scheduling` at `c21ab4df`. Under `auto_promote: true`, overhauled `briefs/next/` for a parallel 2-Driver Wave 39: (1) promoted `supervisor-driver-sandbox-and-cli-ergonomics-01maxk8nw7va7dnxn4c08bwrz8` (priority 7) enriched with Wave-38 `release-train-supervisor` doc/ergonomics fixes (`self-improvement-loop.md` shadow-store `store_head` mapping, `herdr.md` live `tee` Driver output, `cli-efficiency.md` `TimerCondition: "never"` & timeout floors); and (2) minted `wiki-pty-installer-test-and-help-drift-01may93nara93es6qpa9k7fyyp` (priority 8) fixing the PTY `/dev/tty` test hang in `tests/wiki-bootstrap-installers.test.mjs`, the Later-only contradiction in `wiki-help.mjs:174`, and restoring >= 1 KB cumulative headroom in `skills/delivery-operations/AGENTS.md`. Rotating cleanly to fresh 0%-context Wave-39 Supervisor with monotonic carried bounds (`waves_remaining: 6`, `deadline: 2026-12-28T14:48:00.000Z`).

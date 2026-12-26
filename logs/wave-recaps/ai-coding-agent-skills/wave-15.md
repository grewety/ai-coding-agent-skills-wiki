# Wave wave-15

## Retrospective

### 1. What determined the critical path?

Wave 15 ran two parallel worktrees (#1048 session-rotation & test split + #1049 two-stage second-opinion review & AgY stream-json). Critical path was #1049 Phase 1/charter-v1 R1-R5 -> Phase 2 (1,876 passed) -> Opus 5.6 R1 + Neon R1 (196s via excluded-docs diff) -> fix-1 rebase onto #1048 main 2fa56478 (10m) -> Opus 5.6 R2 -> fix-2 Stage 2 abort guard (4m) -> Opus 5.6 R3 (54s, 0 findings) -> PR #1052 CI (5m45s) -> Publish/Verify main CI (5m29s) + 254/254 Pages parity + archive PR #1053, overlapping cleanly with #1048 shipping first (PR #1050, archive PR #1051).

### 2. Which round trips were preventable?

Four preventable roundtrips occurred: (1) Neon R1 agy stream-json stalled at user_input on the full 225 KB #1049 diff before succeeding in 196s when excluding large docs/lockfile (~159 KB); (2) #1049 R2 uncovered a concrete Low Stage 2 abort-signal guard omission cleanly caught in 1 bounded fix-2 turn before PR; (3) archive worktree creation without --no-link-node-modules leaves an untracked node_modules symlink that triggers archive-change.mjs scopedChanges fail; (4) minor CLI flag discovery friction on run-readonly-review.mjs (--change-id), verify-pages-parity.mjs (positional args), worktree-lifecycle retire (--remove-copied-node-modules --force-branch), delivery-wiki upgrade (--replace-runtime), and unquoted #1052 in wiki frontmatter.

### 3. How efficiently did we use tokens?

Executed #1048 and #1049 in disjoint parallel Codex Drivers (t22, t23) via Herdr Core; generated dry-run prompts outside worktrees; bounded Neon R1 input to code/tests/review-config plus full diffstat (59,671 input tokens, 0 tool calls); used incremental prior-review R3 for fix-2 (54s, $0.83); retired WT1/t22 and WT2/t23 immediately on merge; upgraded wiki managed runtime to 1.39.1 (session-rotation-adapters.mjs) before end-of-wave rotation; and kept Supervisor rotation scheduled cleanly at wave boundary after context compaction.

### 4. What unexpected problems did we encounter?

Observed five tooling quirks: (1) live codex invocation in run-readonly-review.mjs overlaps ambient ~/.codex host auth on this WSL2 host requiring --dry-run + direct claude/agy invocations; (2) check-candidate.mjs via npm run prefixes a banner that rejects --check-candidate JSON parsing unless invoked directly via node scripts/check-candidate.mjs; (3) worktree node_modules is copied rather than symlinked on WT2 (requiring --remove-copied-node-modules) while default create symlinks node_modules and trips archive-change.mjs; (4) delivery-wiki upgrade requires --replace-runtime on both dry-run and confirm when replacing reconciled baseline files; (5) wiki-markdown.mjs treats whitespace+# in unquoted next_action scalars as a comment and throws Malformed frontmatter value.

### 5. Which limits are approaching?

Wave 15 (#1048) resolved both prior Wave 14 critical alerts (session-rotation.mjs split via session-rotation-adapters.mjs at 279 lines, tests/delivery-operations.test.mjs split into 3 suites under export caps). Remaining check-candidate advisories are all non-blocking headroom warnings: wiki-delivery-sync/SKILL.md (23,636 / 24,000 B, 47/60 files), delivery-wiki/spec.md (44,542 B), release-train-supervision/spec.md (44,369 B), openspec-integration/spec.md (38,778 B), and contained-independent-review/spec.md (41,851 B post-archive). runbooks/pitfalls.md stays at 7/15 active [external] rules.

### 6. Which interruptions were unnecessary?

Zero operator interruptions throughout Wave 15: all charter loops, R1-R3 review remediations, parallel_companions rebase onto #1048, PR CI watches, Pages parity checks, archives, local skill updates, and 1.39.1 wiki runtime upgrade stayed cleanly within carried zero-touch bounds.

### 7. How should the plan change?

Shipped #1048 (PRs #1050/#1051, 374efe14) and #1049 (PRs #1052/#1053, 16dcafc9), verified 254/254 Pages parity twice, upgraded wiki runtime to 1.39.1 (e2d0e94), updated local codex/agy/claude-code skills, consolidated Wave 15 CLI/frontmatter/archive flag guidance into codex-sandbox-git-and-agy-stream-json-guidance-01marta3eyfextb2cy1harqe0f (serialized after 01marnz1 via overlap-check because both touch release-train-supervisor and wiki-delivery-sync), and dropped the redundant synthetic wave-cli-error stub per Delete-on-Supersede.

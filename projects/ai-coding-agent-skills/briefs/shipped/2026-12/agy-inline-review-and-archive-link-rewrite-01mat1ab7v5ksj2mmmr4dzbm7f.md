---
title: "Inline Stage 2 agy review prompts and auto-rewrite shadow archive links in brief-ship"
type: brief
project: ai-coding-agent-skills
slug: agy-inline-review-and-archive-link-rewrite
change_id: agy-inline-review-and-archive-link-rewrite-01mat1ab7v5ksj2mmmr4dzbm7f
github_issue: "1069"
lane: shipped
status: shipped
stage: proposing
next_action: "Phase 1 OpenSpec proposal and charter-v1 review"
worktree_head: d5033494
updated: 2026-12-26
scope_paths: skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-markdown.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/references/closeout.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/AGENTS.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/environment-preparation.md, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-workflow.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-supervisor.test.mjs, tests/delivery-operations-wave-train.mjs, tests/delivery-operations-workflows.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki
depends_on: none
shipped_date: 2026-12-26
shipped_commit: c3a7f377c8c82eee4fb3bdf4773d8af32473a283
review_gates_required: none
receipt_sha256: none
prs: "1070, 1071"
summary: Inlined Stage 2 agy review prompts and auto-rewrote shadow OpenSpec archive links in brief-ship
---

# Change Brief: Inline Stage 2 `agy` review prompts and auto-rewrite shadow archive links in `brief-ship`

Source observation: Wave 1 of `katafoxi-keymap-editor-extended` (`wt-20261226-02`, 2026-12-26). Both findings below are framework-level (not project-specific) and recur in any adopter using two-stage `claude` + `agy` read-only review and shadow OpenSpec archives.

## Problem 1 — Stage 2 `agy` read-only review fails on turn 1 when pointed at `$RECORDS_ROOT` paths

### Reproduction
Running Stage 2 second-opinion static review with the recommended read-only settings:
```sh
agy --model gemini-4-neon-high --effort high --mode plan --disable-slash-commands \
  --settings "$RECORDS_ROOT/agy-readonly-settings.json" \
  -p "Read diff file $RECORDS_ROOT/wave-05/diff.patch and Opus findings $RECORDS_ROOT/wave-05/review1.txt ..."
```

### Observed failure
`agy` exited 0 in 14s without performing the review:
```text
warning: --mode plan has no effect while slash command expansion is disabled.
I am blocked from completing this review because reading both input files failed with a permission error matching a user-configured deny rule:
- diff-symbol-align.patch: Permission denied for read_file(...). Matches user-configured deny rule.
- review1-opus-symbol-align.txt: Permission denied for read_file(...). Matches user-configured deny rule.
```

### Root cause
`agy-readonly-settings.json` intentionally restricts `read_file` outside the workspace (including `$RECORDS_ROOT`), while Supervisor templates/prompts often pass file paths under `$RECORDS_ROOT`.

### Expected fix
1. Update `release-train-supervisor` Stage 2 `agy` review guidance (`references/cli-efficiency.md` and any dispatch templates) to **inline both the diff patch and Stage 1 findings directly into the prompt** (passed via `-p "$(cat ...)"` or stdin) instead of asking `agy` to call `read_file` on `$RECORDS_ROOT`.
2. Explicitly note `--mode plan` has no effect with `--disable-slash-commands` so reviewers/supervisors aren't misled by the warning.
3. Optional: provide a small size-aware helper (or documented fallback) for very large diffs (> ~150 KB) that writes a temporary review bundle inside an allowed read-only directory if inline argv limits are hit.

## Problem 2 — `brief-ship` fails `wiki-check` when shadow OpenSpec change directory was archived first

### Reproduction
In a shadow OpenSpec project where briefs live at `projects/<project>/briefs/now/<change_id>.md` and link to `../../openspec/changes/<change_id>/{proposal,specs/.../spec,design,tasks}.md`:
1. Move `projects/<project>/openspec/changes/<change_id>` to `projects/<project>/openspec/changes/archive/2026-12-26-<change_id>`.
2. Commit the archive move.
3. Run:
```sh
node scripts/wiki.mjs brief-ship --project <project> --change-id <change_id> --shipped-commit <sha> --records-root "$RECORDS_ROOT" --date 2026-12-26 --commit
```

### Observed failure
`brief-ship` aborted inside `wiki-check` with 16 broken-link failures (4 links × 4 briefs):
```text
FAIL projects/.../briefs/now/<id>.md:17 [markdown-link]: Broken Markdown link (../../openspec/changes/<id>/proposal.md)
...
wiki-check failed (16 failures, 12 warnings)
```
Supervisor had to manually rewrite `../../openspec/changes/<id>/` → `../../openspec/changes/archive/2026-12-26-<id>/` in `briefs/now/<id>.md`, re-commit, and re-run `brief-ship`.

### Expected fix
- In `brief-ship` (or a new `--archive-dir <path>` option), detect when `openspec/changes/<change_id>/` no longer exists and `openspec/changes/archive/<date>-<change_id>/` (or matching `*-<change_id>/`) does exist, and automatically rewrite the brief's `openspec/changes/<change_id>/` relative links **before** running link rebasing and `wiki-check`.
- Preserve existing `--dry-run` preview behavior by showing the rewritten archive links in the preview.

## Additional Datapoint (for context only — likely covered by existing work)
- All 4 parallel Codex `workspace-write` Drivers (`drv-host-legend`, `drv-keycap-elev`, `drv-symbol-align`, `drv-key-editor`) in linked git worktrees hit read-only `.git/index.lock` when attempting to commit, leaving clean unstaged edits for the Supervisor to commit. This corroborates the `codex-sandbox-git-and-agy-stream-j...` work already observed in `ai-coding-agent-skills-wiki`.

## Acceptance Criteria
- Stage 2 `agy` static-review template/playbook defaults to inline diff + Stage 1 findings (zero `read_file` calls against `$RECORDS_ROOT`) and passes cleanly under `agy-readonly-settings.json`.
- `brief-ship` succeeds cleanly in `--dry-run` and `--commit` when the shadow OpenSpec change directory has already been moved to `openspec/changes/archive/YYYY-MM-DD-<change_id>/`, with unit tests covering link rewriting and rebasing.
- Notify `keyboard-delivery-wiki` Supervisor if adopters need to run `wiki-delivery-sync` upgrade / skill update to incorporate these improvements.

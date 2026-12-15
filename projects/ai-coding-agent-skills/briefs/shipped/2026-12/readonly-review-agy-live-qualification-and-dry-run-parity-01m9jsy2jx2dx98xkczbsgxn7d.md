---
title: Change Brief — Qualify Live Host-AgY Review on Windows and Align Dry-Run Prompt Parity
type: brief
project: ai-coding-agent-skills
slug: readonly-review-agy-live-qualification-and-dry-run-parity
change_id: readonly-review-agy-live-qualification-and-dry-run-parity-01m9jsy2jx2dx98xkczbsgxn7d
github_issue: 672
lane: shipped
status: shipped
stage: merged
prs: "677, 678"
worktree_head: c18347bf01a2e193e6a53ffd668765ffcc74e334
next_action: "PR #677 merged at c18347bf; creating Wave 87 batched archive PR"
track: loop-improvement
priority: 100
depends_on: none
scope_paths: scripts/run-readonly-review.mjs, scripts/readonly-review-env.mjs, tests/run-readonly-review.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: c18347bf01a2e193e6a53ffd668765ffcc74e334
receipt_sha256: none
summary: "Qualified live Windows host-AgY review (request-review + validated Windows APPDATA/LOCALAPPDATA/TEMP/TMP + SystemRoot fallback + denied_actions guard; live 1m13s claude-opus-5-5-medium verdict), aligned --dry-run committed-diff parity, and reduced run-readonly-review.mjs to 41,872 B (#672, PR #677, Archive PR #678 at d0a015b7)"
---

# Change Brief: Qualify Live Host-AgY Review on Windows and Align Dry-Run Prompt Parity

## Goal

Eliminate the live Windows dogfood hang observed on Wave 86-B (`#666` / PR `#670`) and close Wave 86-B R3 low advisories #1 and #2:

1. **Resolve live Windows supervised `--client agy --host-auth` timeout (`scripts/run-readonly-review.mjs`, `scripts/readonly-review-env.mjs`, `tests/run-readonly-review.test.mjs` — Wave 86-B live dogfood & R3 low #2):**
   - During Wave 86-B live verification, standalone `agy --mode plan --sandbox --disable-slash-commands --output-format json --settings <agy-settings.json>` succeeded in `3.85s`–`12.5s`, whereas supervised `run-readonly-review.mjs --client agy --host-auth --model gemini-4-carbon-medium` timed out (`>3m`) on a full worktree review.
   - Diagnose and fix the root cause in `prepareHostAgy` / `launchNativeReview` (e.g., forwarding validated external Windows `APPDATA`, `LOCALAPPDATA`, `TEMP`, `TMP` paths via `readonly-review-env.mjs` so AgY's runtime/cache/sandbox work reliably on Windows, and checking whether `toolPermission: "request-review"` or non-interactive `--print` tool calls block on unlisted read-only tools) so live `node scripts/run-readonly-review.mjs --client agy --host-auth` completes cleanly end-to-end on Windows.
   - Add deterministic unit tests in `tests/run-readonly-review.test.mjs` covering Windows `APPDATA`/`LOCALAPPDATA`/`TEMP`/`TMP` containment and host-AgY launch env/settings behavior.
2. **Align `--dry-run` prompt parity for `--client agy --host-auth` and direct Windows host Claude (`scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs` — W86-B R3 low #1):**
   - Ensure `--dry-run` (including `--prompt-out`) generates the exact same committed-diff prompt that a live `--client agy --host-auth` or direct Windows Claude run sends (without requiring live OAuth token lookup during `--dry-run`), and add a deterministic unit test verifying `--dry-run` includes `Committed candidate diff (data)` for `--client agy --host-auth`.
3. **Preserve `run-readonly-review.mjs` byte-cap headroom (`< 43,500 B`):**
   - Extract host-AgY environment/settings helpers into `scripts/readonly-review-env.mjs` (currently `4,980 B`) as needed so `scripts/run-readonly-review.mjs` stays comfortably `< 43,500 B` (currently `43,020 B`).
4. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/readonly-review-agy-live-qualification-and-dry-run-parity-01m9jsy2jx2dx98xkczbsgxn7d/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `scripts/run-readonly-review.mjs`
2. `scripts/readonly-review-env.mjs`
3. `tests/run-readonly-review.test.mjs`
4. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- All existing `worktree-readonly-review` spec contracts MUST remain 100% intact.
- `scripts/run-readonly-review.mjs` MUST stay `< 43,500 B` and `scripts/readonly-review-env.mjs` well below `49,500 B`.
- Zero external npm dependencies; zero Aikido SAST findings.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `skills/**`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 87).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/run-readonly-review.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and `scripts/run-readonly-review.mjs < 43,500 B`.

---
title: Change Brief — Recalibrate Skill Script Caps to 50 KB / 46 KB Warn, Unlock 46/45 File Slots, and Restore 2-Space Formatting (A1)
type: brief
project: ai-coding-agent-skills
slug: script-cap-recalibration-and-tab-cleanup
change_id: script-cap-recalibration-and-tab-cleanup-01m9mkp42mx634cgz6c4725xbc
github_issue: 793
lane: shipped
status: shipped
stage: pr-checks
prs: "796, 797"
worktree_head: 58ae0db515dd14a8d498acab0e2dce1d81a4924e
next_action: "Watching PR #796 checks on 58ae0db5 after Claude Opus 5.5 R3 approve (0 findings)"
track: loop-improvement
priority: 94
depends_on: none
scope_paths: scripts/check-candidate-contracts.mjs, openspec/specs/openspec-integration, openspec/specs/contained-independent-review, openspec/specs/delivery-wiki, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-spend.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-preflight.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-direct-worktree.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, docs/worker-runtime.md, docs/openspec-workflow.md, docs/claude-reviewer.md, docs/claude-installation.md, docs/openspec-installation.md, tests/check-candidate.test.mjs, tests/well-known-skills.test.mjs, tests/claude-packaging.test.mjs, tests/release-notes.test.mjs
scope_specs: openspec-integration, contained-independent-review, delivery-wiki
updated: 2026-12-12
shipped_date: 2026-12-12
shipped_commit: c22e0773505c8b87324a239f121c3e16d3b3d86c
receipt_sha256: none
summary: "Recalibrated skill script byte caps to 50 KB hard / 46 KB warn, unlocked 46/45 file slots, synced autonomous-implementation-review 0.38.16 / autonomous-orchestration 1.28.16, and restored uniform 2-space indentation across 4 reviewer scripts"
---

# Change Brief: Recalibrate Skill Script Caps (`50 KB` Hard / `46 KB` Warn), Unlock `46`/`45` File Slots, and Restore 2-Space Formatting (`A1`)

## Governance Authorization

- **Operator Decision Card A (`2026-12-12`, Wave 103 closeout):** Operator explicitly approved **`A1` (Hybrid Recalibration)** based on the Wave 103 `agy` Gemini 4 Neon (XHigh) headroom architecture study and live inspection of Hermes `tools/skills_guard.py` (`MAX_FILE_COUNT = 50`, `MAX_TOTAL_SIZE_KB = 5120`, `MAX_SINGLE_FILE_KB = 256`).

## Goal

End recurring manual byte-cap micro-compaction across skill scripts while preserving every real internal runtime ceiling (`55,000 B` `checkScriptSinks` / `delivery-status.mjs`, `65,536 B` runtime script read & diff hunk, `131,072 B` Direct-CLI whole-file) and Hermes's `50`-file / `5 MiB` / `256 KB` limits:

1. **Recalibrate per-script byte caps & unlock 2–3 free file slots under Hermes's 50-file ceiling:**
   - Update `scripts/check-candidate-contracts.mjs` (`checkByteCaps`) so all three skill script directories (`openspec-delivery/scripts`, `autonomous-implementation-review/scripts`, `wiki-delivery-sync/scripts`) share one coherent 3-tier ladder:
     - **Headroom warning:** `46,000 B`
     - **Hard failure:** `50,000 B` (matching existing `change-guard.mjs`; well below `55,000 B` `checkScriptSinks` / `delivery-status.mjs` and `65,536 B` runtime script reads)
   - Update `tests/well-known-skills.test.mjs`, `tests/claude-packaging.test.mjs`, `tests/check-candidate.test.mjs`, and `AGENTS.md` to enforce:
     - `<= 50,000 B` hard / `46,000 B` warn on skill scripts,
     - `openspec-delivery <= 46` files (2 free slots under Hermes's `50`-file limit),
     - `autonomous-implementation-review <= 45` files (3 free slots under Hermes's `50`-file limit),
     - Explicit `AGENTS.md` rule prohibiting line-packing or unreadable ad-hoc whitespace/indentation hacks solely to satisfy byte caps (keep indentation uniform across all skill scripts).
   - Author clean OpenSpec deltas (`## MODIFIED Requirements`, **NO YAML frontmatter**, never edit `openspec/specs/**` directly) for:
     - `openspec/specs/openspec-integration/spec.md` (`<= 46` files / `<= 50,000 B` hard, `46,000 B` warn)
     - `openspec/specs/contained-independent-review/spec.md` (`<= 45` files / `<= 50,000 B` hard, `46,000 B` warn)
     - `openspec/specs/delivery-wiki/spec.md` (`<= 50,000 B` hard, `46,000 B` warn)
     - Keep all 3 projected specs strictly `< 32,000 B`.
2. **Restore uniform 2-space indentation on Wave 103's 4 tab-indented reviewer scripts + close W103-A R1 advisories:**
   - Restore clean, uniform 2-space indentation across `review-spend.mjs`, `review-preflight.mjs`, `review-direct-worktree.mjs`, and `review-inputs.mjs` (resolving Wave 103-A's mixed tab/space formatting advisory while landing around `~39–40 KB`, `~10 KB` below the new `50,000 B` cap).
   - Remove the `1,265 B` duplicate `parseStrictJson` in `review-inputs.mjs` by importing it from `agent-configuration.mjs` (preserving exact behavior).
   - Remove the unused third argument `true` passed to `fileState` inside `reviewGitIntegrity` in `review-direct-worktree.mjs` (Wave 103-A R1 low advisory).
   - Synchronize `autonomous-implementation-review` `0.38.15` -> `0.38.16` and `autonomous-orchestration` `1.28.15` -> `1.28.16` across `SKILL.md`, `.claude-plugin/marketplace.json`, `CHANGELOG.md`, `README.md`, `AGENTS.md`, `skills/autonomous-ai-agents/AGENTS.md`, `docs/`, and packaging/release-notes tests.
3. **Author OpenSpec change artifacts:**
   - Under `openspec/changes/script-cap-recalibration-and-tab-cleanup-01m9mkp42mx634cgz6c4725xbc/` with `.openspec.yaml`, `proposal.md` (with `github_issue`), `design.md`, `tasks.md` (all `[x]`), and the 3 spec deltas.

## Scope

1. `scripts/check-candidate-contracts.mjs` and `AGENTS.md`
2. OpenSpec deltas for `openspec-integration`, `contained-independent-review`, and `delivery-wiki`
3. The 4 `autonomous-implementation-review/scripts/*.mjs` files + `0.38.16`/`1.28.16` version companions
4. Packaging, well-known, release-notes, and `check-candidate` tests

## Hard Invariants

- Do NOT directly edit `openspec/specs/**` (`main_spec_edits` rule); keep all 3 projected specs strictly `< 32,000 B` and preserve existing normative keyword style (`MUST`/`SHALL`).
- Keep `55,000 B` (`checkScriptSinks` / `delivery-status.mjs`), `65,536 B` (runtime script reads & diff hunks), `131,072 B` (Direct-CLI whole-file), and `<= 50` files (Hermes `skills_guard`) strictly untouched.
- Preserve 100% of runtime behavior across the 4 reviewer scripts; keep `autonomous-implementation-review` at 42 files and `tests/` at 75 files.

## Done Looks Like

- Targeted `node scripts/test-shard.mjs` (covering `tests/check-candidate.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/claude-packaging.test.mjs`, `tests/release-notes.test.mjs`, `tests/openspec-metadata.test.mjs`, `tests/review-*.test.mjs`, `tests/low-touch-review.test.mjs`, `tests/item55-review-concurrency.test.mjs`), `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with `0` failures, `0` warnings, and `0` `headroomAlerts`.

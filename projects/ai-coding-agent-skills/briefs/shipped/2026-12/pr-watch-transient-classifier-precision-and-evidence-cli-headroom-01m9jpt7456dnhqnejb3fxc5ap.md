---
title: Change Brief — Tighten PR-Watch Transient Classifier and Reclaim evidence-cli.mjs Headroom
type: brief
project: ai-coding-agent-skills
slug: pr-watch-transient-classifier-precision-and-evidence-cli-headroom
change_id: pr-watch-transient-classifier-precision-and-evidence-cli-headroom-01m9jpt7456dnhqnejb3fxc5ap
github_issue: https://github.com/grewety/ai-coding-agent-skills/issues/665
lane: shipped
status: shipped
stage: archive-queued
prs: "668, 671"
summary: Tighten PR-Watch Transient Classifier and Reclaim evidence-cli.mjs Headroom
worktree_head: 933aa3e5ab92943b0ee00a92702772a3284ffd11
next_action: "Merged PR #668 at 933aa3e5 and retired worktree; queued for batched Wave 86 archive PR"
track: loop-improvement
priority: 100
depends_on: none
scope_paths: skills/software-development/openspec-delivery/scripts/evidence-cli.mjs, skills/software-development/openspec-delivery/scripts/external-verification.mjs, skills/software-development/openspec-delivery/SKILL.md, skills/software-development/AGENTS.md, tests/pr-watch.test.mjs, .claude-plugin/marketplace.json, AGENTS.md, README.md, docs/claude-installation.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, tests/claude-packaging.test.mjs, tests/release-notes.test.mjs, tests/well-known-skills.test.mjs
scope_specs: none
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 933aa3e5
receipt_sha256: none
---

# Change Brief: Tighten PR-Watch Transient Classifier and Reclaim `evidence-cli.mjs` Headroom

## Goal

Eliminate Wave 85-B (`#658` / PR `#663`) R1 low advisories #1, #3, and #4 and reclaim `>= 3 KB` of byte-cap headroom on `evidence-cli.mjs`:

1. **Reclaim `evidence-cli.mjs` byte-cap headroom (`skills/software-development/openspec-delivery/scripts/evidence-cli.mjs`, `external-verification.mjs` — W85-B R1 low #3):**
   - On `b31ba4e1`, `evidence-cli.mjs` is `41,752 B / 42,000 B` (`99.4%` cap usage, only `248 B` headroom).
   - Extract the PR-watch poll loop and helper logic cleanly from `evidence-cli.mjs` into `external-verification.mjs` (currently `34,792 B`) with zero new files so `evidence-cli.mjs` drops `< 39,000 B` and `external-verification.mjs` stays `< 39,500 B`.
2. **Prevent repo-name false positives in `isTransientPollError` (`external-verification.mjs`, `tests/pr-watch.test.mjs` — W85-B R1 low #1):**
   - Restrict transport-code matching (`ETIMEDOUT`, `ECONNRESET`, `EAI_AGAIN`, `TLS handshake timeout`, `EOF`) in `isTransientPollError` to `error.code` and `stderr` (never matching the Node `execFile` command-line string in `error.message` when `stderr` is empty, so a repository named e.g. `owner/ECONNRESET` or `owner/ETIMEDOUT` cannot turn a permanent failure into a transient retry).
   - Add a deterministic unit test in `tests/pr-watch.test.mjs` confirming immediate fail-closed (`observations === 1`, zero retry) when `error.message` includes a transport token in the repository argument with empty `stderr` and no transient `error.code`.
3. **Document `observations` attempt-counter semantics & synchronize skill version companions (`skills/software-development/AGENTS.md`, package/doc/test companions — W85-B R1 low #4):**
   - Document clearly that `pr-watch` `observations` counts observe attempts (so a permanent failure on the first attempt reports `observations: 1`) and synchronize the `openspec-delivery` version across marketplace, docs, and packaging/release-notes/well-known tests.
4. **Author OpenSpec change artifacts (`skip_specs: true`):**
   - Under `openspec/changes/pr-watch-transient-classifier-precision-and-evidence-cli-headroom-01m9jpt7456dnhqnejb3fxc5ap/` with `.openspec.yaml` (`schema: spec-driven`, `skip_specs: true`), `proposal.md`, `design.md`, and `tasks.md` (all `[x]`).

## Scope

1. `skills/software-development/openspec-delivery/scripts/evidence-cli.mjs` & `external-verification.mjs`
2. `tests/pr-watch.test.mjs`
3. Synchronized `openspec-delivery` version companions (`SKILL.md`, `AGENTS.md`, `skills/software-development/AGENTS.md`, `README.md`, `docs/*`, `.claude-plugin/marketplace.json`, packaging/release-notes/well-known tests)
4. OpenSpec change artifacts (`skip_specs: true`)

## Hard Invariants

- Preserve all existing `pr-watch` JSON output fields, exact-head matching, `--settle-all` semantics, and `openspec-delivery` file count (`44/50` files, zero new files in `skills/**`).
- `evidence-cli.mjs` MUST drop `< 39,000 B` and `external-verification.mjs` MUST stay `< 39,500 B` with zero Aikido SAST findings.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/run-readonly-review.mjs`, `tests/run-readonly-review.test.mjs`, `scripts/test-shard.mjs`, `tests/test-shard.test.mjs`, `scripts/check-candidate.mjs`, `tests/check-candidate.test.mjs`, `.github/workflows/**`, or `openspec/specs/**` (100% file-disjoint for 3-Driver parallel Wave 86).

## Done Looks Like

- `node scripts/test-shard.mjs --files tests/pr-watch.test.mjs,tests/claude-packaging.test.mjs,tests/release-notes.test.mjs,tests/well-known-skills.test.mjs,tests/openspec-metadata.test.mjs,tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs --base origin/main --json` pass cleanly with zero warnings, zero `headroomAlerts`, and `evidence-cli.mjs < 39,000 B`.

---
title: Change Brief — B2.1 Capture external evidence without executing it
type: brief
project: ai-coding-agent-skills
slug: snapshot-external-contribution-evidence
change_id: snapshot-external-contribution-evidence-01m9rpgsx1zd76zdq5hw08hgwj
github_issue: 954
lane: shipped
status: shipped
stage: finishing
track: security
priority: 100
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-contribution-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-runtime.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-installation.md, docs/openspec-workflow.md, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, packages/delivery-wiki-cli/package.json, tests/wiki-issue-intake.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: external-contribution-intake
prs: "955, 956"
next_action: "Watching archive PR #956 CI checks"
worktree_head: 237eb107a342d39399f7df35971a1084c9f15489
updated: 2026-12-14
shipped_date: 2026-12-14
shipped_commit: 2f75c41d93f1fb2addaed47a0950a27c86d4d6b5
receipt_sha256: none
summary: "Implemented B2.1 content-addressed external evidence snapshot store, external-manual origin declaration and wiki-check gate, opt-in inbound PR/comment capture with 300-file and 256 KiB holds, wiki-contribution-intake.mjs shared module, and 1.30.0 runtime/CLI/docs/tests (#954, PR #955 8f50e7ce, Archive PR #956 2f75c41d)"
---

# B2.1 — Capture external evidence without executing it

## Outcome

A maintainer can inspect a bounded, reproducible snapshot of a public issue or PR, including explicitly selected comments and attachment metadata. Manual transfers declare their origin and use the same evidence record.

## Hard invariants

Keep ADR 006 identity pins, holds and issue hash checks. Default to metadata only. No checkout, link traversal, automatic attachment download, install, execution, promotion or publication. Keep private evidence outside tracked notes. Keep `openspec/specs/delivery-wiki/spec.md` (`35,995/36,000 B`) untouched by placing new requirements in `openspec/specs/external-contribution-intake/spec.md`, allocate at most **one** new shared module (`wiki-contribution-intake.mjs`, registered in `wiki-runtime.mjs` `runtimeNames` and `scaffold.mjs` `scriptNames`) for B2.1–B2.3 so `wiki-delivery-sync` stays `<= 40/42` files, and keep all scripts `< 46,000 B`.

## Adaptable legacy assumption

Reuse the existing delivery workflow where possible. The implementation may change; the trust boundary must not depend on prompt wording.

## Pinned Architecture Decisions (Ready for Spec)

- **Content-addressed private snapshot store:** Add `--records-root <dir>` (defaulting to the ADR 005 `$RECORDS_ROOT` state root) to `issue-intake` and `brief-new`. Persist canonical snapshot JSON at `$RECORDS_ROOT/intake/snapshots/<sha256>.json` (independent of `change_id` minting so pre-minted replays deduplicate in O(1) and lane moves never relocate records), link from brief frontmatter via `evidence_sha256` (alongside `source_issue_sha256` for GitHub issues), and prune under the ADR 005 7-day post-ship TTL.
- **Manual origin declaration:** Add `--source-origin external-manual --source-ref <ref> --evidence-file <path>` (or `--evidence-sha256 <hex>`) to `brief-new` (and `issue-intake --manual`), writing `intake_origin: external-manual` + `evidence_sha256` into frontmatter—strictly distinct from `briefs/contributed/` outbound PR fields (`upstream_pr`, `contributed_commit`). `wiki-check.mjs` fails/holds any `intake_origin: external-manual` brief missing a valid `evidence_sha256`, while keeping maintainer-authored briefs without `intake_origin` friction-free.
- **Opt-in inbound PR intake & deterministic bounds:** Keep `issue-intake --online` issues-only by default; add `--pr <number>` (and `--include-prs`) for inbound PR snapshots capturing `base`, `head`, `merge_base`, effective diff digest (GitHub `compare`), selected issue/review comment IDs and digests, and parsed Markdown link/image attachment metadata without fetching remote URLs. Hold intake on `> 300` compare files (matching `wiki-overlap.mjs`), incomplete pagination, or snapshot payload `> 256 KiB`.
- **Execution & test speed:** Extend `tests/wiki-issue-intake.mjs` and `tests/delivery-operations-briefs.test.mjs` with synthetic offline fixtures (no new `.test.mjs` file needing shard calibration).

## Pre-Approved Mechanical Companions

`README.md`, `AGENTS.md`, `CHANGELOG.md`, `.claude-plugin/marketplace.json`, `packages/delivery-wiki-cli/package.json`, `skills/delivery-operations/wiki-delivery-sync/SKILL.md`, `skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs`, `skills/delivery-operations/AGENTS.md`, `docs/delivery-operations.md`, `docs/environment-preparation.md`, `docs/claude-installation.md`, `docs/openspec-workflow.md`, `tests/claude-packaging.test.mjs`, `tests/well-known-skills.test.mjs`, `tests/wiki-bootstrap-installers.test.mjs`, `tests/delivery-operations.test.mjs`, `tests/delivery-operations-wave-train.mjs`, `tests/release-notes.test.mjs`, `tests/documentation.test.mjs`.

## Execution acceptance

Synthetic fixtures bind repository, kind, number, retrieval time, title/body digest and selected item identities and digests. PR evidence includes base, head, merge base and effective diff digest. Separate observation time from content identity. Replays deduplicate; changed content, incomplete pagination, oversized data or uncertain external origin hold intake. Prove no side effects beyond authorized evidence storage. Require independent review of the exact candidate and the applicable repository checks.

## Planning and evidence

B2 sequence 1 of 4. Design input: [[references/external-contribution-intake]] and [[decisions/006-trusted-github-issue-intake]]. Proposal and issue binding are pending. Reuse this identity; native OpenSpec `tasks.md` remains the task authority. No dispatch or external writes granted.

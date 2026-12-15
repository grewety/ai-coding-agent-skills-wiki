---
title: Change Brief — Trusted GitHub Issue Intake and Maintainer Approval Gate
type: brief
project: ai-coding-agent-skills
slug: trusted-github-issue-intake-and-approval-gate
change_id: trusted-github-issue-intake-and-approval-gate-01m9fypbaqbm4w5dpb2g25dpey
github_issue: 510
lane: shipped
status: shipped
stage: merged
prs: "513, 514"
worktree_head: eabc290dcd8cad84e07a75900edc1bef8a07573b
next_action: "PR #513 merged at eabc290d; publishing Wave 61 batched OpenSpec archive PR"
track: feature
priority: 95
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/runtime-provenance.md, skills/delivery-operations/AGENTS.md, docs/delivery-operations.md, docs/claude-installation.md, docs/openspec-workflow.md, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, packages/delivery-wiki-cli/package.json, tests/wiki-issue-intake.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-wave-train.mjs, tests/well-known-skills.test.mjs, tests/claude-packaging.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, tests/fixture-durations.json, tests/fixture-shards.json
scope_specs: delivery-wiki
updated: 2026-12-10
shipped_date: 2026-12-10
shipped_commit: 0863f4831ffaa3125db3e96c7f9f7164f03194d3
receipt_sha256: none
summary: "Implemented ADR 006 two-stage fail-closed Trusted GitHub Issue Intake & Maintainer Approval Gate (wiki-issue-intake.mjs, wiki.mjs issue-intake, trusted_approvers & source_issue_sha256 schema validation, prompt-injection sanitization, dual wave:approved / /wave-approve verification, needs-details quarantine, wiki-delivery-sync 1.16.0 / delivery-operations 1.23.0, tests/wiki-issue-intake.mjs, and delivery-wiki spec update; Issue #510, PR #513 at eabc290d, Archive PR #514 at 0863f483)."
---

# Change Brief: Trusted GitHub Issue Intake and Maintainer Approval Gate

## Goal

Implement ADR 006 (**Trusted GitHub Issue Intake & Maintainer Approval Gate**) in `skills/delivery-operations/wiki-delivery-sync` so public repositories can safely ingest open GitHub issues into operational-wiki briefs without indirect prompt-injection, post-approval edit TOCTOU, or under-specified scanner floods:

1. **Add `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs` and wire the `wiki.mjs` `issue-intake` subcommand:**
   - CLI interface: `issue-intake --project <name> [--online] [--input <json-file>] [--write] [--max-proposals <n>] [--json] [--root <dir>]` via `wiki.mjs` (offline-first by default; `--input <file>` loads deterministic issue snapshots for offline testing/replay; `--online` queries GitHub read-only via `gh api` for open issues, labels/events, and comments).
   - **Trusted Approvers Parsing (`PROJECT.md` `trusted_approvers`):** Parse comma/list entries in `<login>:<numeric_user_id>` format (e.g., `forgegod:574518`). Fail closed if `trusted_approvers` is malformed or uses non-numeric IDs.
   - **Deterministic Prompt-Injection Sanitization:** Strip HTML comments (`<!-- ... -->`), zero-width/bidi Unicode control characters (`\u200B-\u200F`, `\u202A-\u202E`, `\u2060-\u206F`, `\uFEFF`), and untrusted YAML frontmatter delimiters from raw issue titles/bodies before computing display excerpts or writing sanitized brief skeletons. Never allow raw issue text to set `Hard Invariants`, `scope_paths`, or budget caps.
   - **Dual Maintainer Approval Verification + Body-Hash Pinning (`source_issue_sha256`):**
     - Compute `source_issue_sha256` as SHA-256 of canonicalized `(title + "\n\n" + body)`.
     - An issue is `approved` ONLY when a pinned `trusted_approvers` numeric `user.id` with `author_association` in `["OWNER", "MEMBER", "COLLABORATOR"]` has EITHER:
       - Applied the `wave:approved` label (verified via label-event actor `user.id` + timestamp after latest issue body edit), OR
       - Posted a `/wave-approve` slash-command comment (optionally specifying `track=...`, `priority=...`, `sha256=<prefix-or-full>`), posted **after** the issue's latest body edit (`issue.updated_at` / body-edit event check).
     - If an already-briefed issue's live `source_issue_sha256` differs from the pinned frontmatter `source_issue_sha256`, report `status: "approval-stale-body-changed"` and **fail closed** (never promote or dispatch until re-approved).
   - **Remote Hold & External-Close Hygiene:**
     - Recognize `wave:hold` label or `/hold [reason]` comment from a pinned trusted approver -> report `held: true` and block promotion to `next/`.
     - Flag existing `next/`/`later/` briefs whose bound `github_issue` is now `closed` on GitHub (`externallyClosed: true`).
   - **Actionability / Completeness Lint (`needs-details` Quarantine):**
     - Detect under-specified issues (such as generic scanner exports lacking concrete repository file paths, symbol names, or repro commands) and keep them strictly in `briefs/later/` (`status: needs-details`) even if authored by a maintainer, unless explicitly overridden with scoped paths.
   - **Safe Quarantine Writes (`--write`):**
     - When `--write` is passed, mint at most `--max-proposals` (default `5`) new briefs via invariant `<slug>-<ulid>` filenames: unapproved or under-specified issues go strictly to `briefs/later/` (`status: triage` or `status: needs-details`); verified approved & actionable issues go to `briefs/next/` (`status: ready`) with pinned `github_issue` and `source_issue_sha256`. Never overwrite existing briefs already bound to that `github_issue`.
2. **Validate `trusted_approvers` and `source_issue_sha256` in `wiki-check.mjs` and document `issue-intake` in `wiki-help.mjs` & `docs/delivery-operations.md`:**
   - Validate `PROJECT.md` `trusted_approvers` syntax (`<login>:<positive-int-id>`) and optional brief frontmatter `source_issue_sha256` (64-char lowercase hex) in `wiki-check.mjs`.
   - Keep `wiki-delivery-sync` well under its 50-file cap (`37 -> 38/50`) and update `tests/well-known-skills.test.mjs` for the new `wiki-issue-intake.mjs` file entry.
3. **Add comprehensive unit tests (`tests/wiki-issue-intake.mjs`, imported by `tests/delivery-operations-briefs.test.mjs` to preserve the calibrated 75-file `tests/*.test.mjs` CI shard inventory) and concise `delivery-wiki` delta spec:**
   - Test: untrusted author quarantine (`later/triage`), trusted numeric-ID + `author_association` check (rejecting forged login with wrong ID or `NONE` association), `wave:approved` label approval, `/wave-approve` comment approval, post-approval body-edit tamper failure (`approval-stale-body-changed`), `/hold` & `wave:hold` pause, `needs-details` quarantine for generic scanner issues, HTML-comment & bidi/zero-width Unicode sanitization, external-close detection, `--max-proposals` cap, and `wiki-check` schema validation.
   - Author concise delta spec under `openspec/changes/trusted-github-issue-intake-and-approval-gate-01m9fypbaqbm4w5dpb2g25dpey/specs/delivery-wiki/spec.md` (keeping projected `openspec/specs/delivery-wiki/spec.md` well under `38,250 B`, currently `31,525 B`).

## Scope

1. Add `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs` and wire it into `wiki.mjs`, `wiki-check.mjs`, `wiki-help.mjs`, and `lib.mjs`.
2. Document `issue-intake` and `trusted_approvers` in `docs/delivery-operations.md` and update `tests/well-known-skills.test.mjs`.
3. Add `tests/wiki-issue-intake.mjs` (imported by `tests/delivery-operations-briefs.test.mjs`), synchronize `AGENTS.md` mechanical version/inventory companions (`wiki-delivery-sync 1.16.0` / `delivery-operations 1.23.0`), and author OpenSpec artifacts (`specs/delivery-wiki/spec.md`).

## Hard Invariants

- **Fail closed by default:** No external issue text may ever promote directly to `briefs/next/` without verified pinned numeric `user.id` + `author_association` (`OWNER|MEMBER|COLLABORATOR`) + unmutated `source_issue_sha256`.
- **Zero dynamic `fs` SAST sinks:** Use `record-io.mjs` / contained path helpers (`assertContainedPath`) and clean `execFileSync("gh", [...])` argument arrays (no shell interpolation, no raw path traversal).
- **Script & spec headroom:** Keep `wiki-issue-intake.mjs` concise (`< 20 KB`), keep `wiki.mjs` / `wiki-check.mjs` well below the `49,500 B` warning cap, keep `wiki-delivery-sync` at `38/50` files, and keep projected `openspec/specs/delivery-wiki/spec.md` well under `38,250 B`.
- **Ordered Wave 61 scope:** Do NOT touch `docs/getting-started.md`, `docs/autonomous-workflow-guide.md`, `skills/autonomous-ai-agents/**`, `skills/delivery-operations/release-train-supervisor/**`, `scripts/shard-weights.json`, or `tests/test-shard.test.mjs`. Mechanical version/inventory companions (`README.md`, `AGENTS.md`, `CHANGELOG.md`, `.claude-plugin/marketplace.json`, `packages/delivery-wiki-cli/package.json`, `docs/claude-installation.md`, `docs/openspec-workflow.md`, `tests/documentation.test.mjs`, etc.) are updated per `AGENTS.md` `openspec-mechanical-companions` and rebased cleanly after sibling Wave 61 PRs (#511, #512) merge.

## Non-Goals

- Automatically dispatching Drivers from `issue-intake` (intake only stages/audits briefs; `wave-plan` and Supervisor grants remain separate).
- Mutating GitHub issues or posting GitHub comments from `issue-intake` (strictly read-only on GitHub).

## Done Looks Like

- `node --test tests/wiki-issue-intake.mjs tests/well-known-skills.test.mjs tests/claude-packaging.test.mjs tests/wiki-bootstrap-installers.test.mjs tests/release-notes.test.mjs tests/documentation.test.mjs tests/test-shard.test.mjs tests/delivery-operations-briefs.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `node scripts/check-candidate.mjs` pass with zero warnings, zero SAST sink issues, and zero headroom alerts.

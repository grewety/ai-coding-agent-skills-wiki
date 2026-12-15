---
title: Change Brief — Foreign-Upstream Contribution Custody and Squash/Rebase Closeout in openspec-delivery
type: brief
project: ai-coding-agent-skills
slug: openspec-delivery-foreign-upstream-contribution-custody
change_id: openspec-delivery-foreign-upstream-contribution-custody-01m9qx5s2sd9zjtj9r0a2egkpq
github_issue: 944
lane: shipped
status: shipped
stage: pr-open
prs: "945, 946"
worktree_head: e61366fe66e972ef72ecc04353fe723bdabf5c55
next_action: "Watching PR #945 CI rerun at e61366fe after Linux minimal PATH test fix"
priority: 80
depends_on: contributed-lane-and-foreign-fork-supervision-01m9qx5rqfeqzth1f3w4qsne07
scope_paths: skills/software-development/openspec-delivery/SKILL.md, skills/software-development/openspec-delivery/references/delivery-policy.md, skills/software-development/openspec-delivery/references/integration.md, skills/software-development/openspec-delivery/references/operator-workflow.md, skills/software-development/openspec-delivery/references/workspace.md, skills/software-development/openspec-delivery/references/guard.md, skills/software-development/openspec-delivery/scripts/change-guard.mjs, skills/software-development/openspec-delivery/scripts/delivery-cli.mjs, skills/software-development/openspec-delivery/scripts/delivery-evaluation.mjs, skills/software-development/openspec-delivery/scripts/delivery-policy.mjs, skills/software-development/openspec-delivery/scripts/delivery-preflight.mjs, skills/software-development/openspec-delivery/scripts/external-verification.mjs, skills/software-development/openspec-delivery/scripts/protected-finish.mjs, skills/software-development/openspec-delivery/scripts/records-maintenance.mjs, skills/software-development/AGENTS.md, docs/openspec-workflow.md, docs/openspec-operator-tutorial.md, docs/openspec-operator-runbook.md, docs/openspec-metadata.md, docs/environment-preparation.md, docs/claude-installation.md, docs/openspec-installation.md, docs/worker-runtime.md, docs-lab/multi-repo/zero-footprint-fork-contributions.md, docs-lab/guides/planning-and-delivery.md, docs-lab/reference/glossary.md, docs-lab/help/faq.md, README.md, AGENTS.md, CHANGELOG.md, plugin.json, .agents/plugins/marketplace.json, .claude-plugin/marketplace.json, .codex-plugin/plugin.json, .cursor-plugin/marketplace.json, .cursor-plugin/plugin.json, scripts/check-candidate.mjs, tests/change-guard.test.mjs, tests/check-candidate.test.mjs, tests/protected-finish.test.mjs, tests/delivery-preflight.test.mjs, tests/delivery-runtime.test.mjs, tests/delivery-status.test.mjs, tests/openspec-metadata.test.mjs, tests/external-verification.test.mjs, tests/openspec-delivery.test.mjs, tests/openspec-integration.test.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: openspec-protected-finish, lossless-closeout-evidence, openspec-planning-and-freeze, foreign-fork-contributions
updated: 2026-12-13
shipped_date: 2026-12-13
shipped_commit: ea7e5a21cd42f603cec8b11678f2a92697e20699
receipt_sha256: none
summary: "Extended two-root external OpenSpec store custody in openspec-delivery 1.29.0 (openspec-development 1.29.0) with opt-in --integration-mode external-upstream, pre-merge contributed handoff, upstream-rebase renewal, optional --issue null, squash/rebase-compatible offline receipt replay, ratcheted 30,008 B SKILL.md, synchronized docs/tutorials/manifests, and offline Git fixture suites (#944, PR #945 18f43bac, Archive #946 ea7e5a21)."
---

# Change Brief: Foreign-Upstream Contribution Custody and Squash/Rebase Closeout in `openspec-delivery`

## Goal

Extend two-root external OpenSpec store custody in `openspec-delivery` so contributions from a fork to a **foreign upstream GitHub repository** (where maintainers hold merge authority and routinely squash-merge or rebase-merge PRs onto a fast-moving default branch) have an end-to-end cryptographic lifecycle — from pre-merge **`contributed` handoff** and **upstream-rebase review renewal** through **squash/rebase-compatible post-merge archive & receipts** — accompanied by synchronized documentation, skill instructions, and operator tutorials.

## Problem Statement

Today's two-root external-store custody (`--openspec-store`, shipped in `openspec-delivery 1.25.0`) works cleanly through planning, candidate execution, and direct-worktree review, but breaks down at publication and closeout against a foreign upstream repository:

1. **Closeout rejects squash-merges, rebase-merges, and active upstreams:**
   - `externalSnapshot` in `change-guard.mjs` and `externalFinish` in `protected-finish.mjs` require `ancestor(codeRepo, head, integrated)`, `exactTree(codeRepo, integrated) === snapshot.tree`, `exactTree(repo, target) === tree`, and `checkCodeRange(repo, head, target, goal.contract.scope)`.
   - On a foreign open-source project, maintainers commonly **squash-merge** or **rebase-merge** PRs (so fork commit `head` is never an ancestor of the upstream commit), and unrelated commits land on `upstream/main` between branch creation and merge (so whole-repo tree equality `exactTree(target) === tree` fails even on a merge commit).
2. **No pre-merge `contributed` stop or upstream-rebase continuation path:**
   - `openspec-delivery finish` expects publication, merge, integrated gates, archive, and receipt generation to complete in one continuous run.
   - Foreign PRs wait days or weeks for maintainer review and often require rebasing onto newer `upstream/main` plus review fixes — changing `codeParentSha` (`base`) and `codeHeadSha` — with no defined renewal step that preserves external-store custody.
3. **Mandatory `issueUrl` assumption on foreign repositories:**
   - External-store receipts currently require a canonical `issueUrl` (`input.issue`) in `protected-finish.mjs` / `verifyEvidenceIdentity`. Contributors submitting direct bugfix/feature PRs to foreign repositories often do not (and should not) create upstream tracking issues purely for local delivery metadata.

## Scope

1. **Pre-Merge `contributed` Handoff Boundary (`contribute` / external-upstream finish mode):**
   - Add an explicit external-upstream contribution posture (e.g., `--integration-mode external-upstream` or `contribute` handoff stage in `delivery-cli.mjs`, `protected-finish.mjs`, and `SKILL.md` / `references/integration.md`):
     - Verifies exact-head candidate scope (still rejecting any `openspec/`, `.openspec.yaml`, `AGENTS.md`, or `_meta/` files at every depth), exact-head contributor gates, and independent read-only worktree review.
     - Seals a portable **contributed submission checkpoint** binding `(codeParentSha, codeHeadSha, storeId, storeParentSha, storePlanSha, planDigest, upstreamPrUrl)` and stops cleanly at the `contributed` boundary without attempting merge or closure PR creation.
     - Clearly aligns terminology with `wiki-delivery-sync` (`contributed` lane, avoiding overload of internal `publish-ready` / `release.state: "published"`).
2. **Upstream-Rebase & Maintainer-Feedback Renewal Path:**
   - Define and enforce a deterministic re-baseline / review-fix continuation flow for open `contributed` PRs when `upstream/<default>` advances or maintainers request changes:
     - Re-pins `(codeParentSha', codeHeadSha')` against the refreshed `upstream/<default>` commit while preserving the approved store `planDigest` (when planning/scope did not drift) or requiring refreeze on scope/contract drift.
     - Requires fresh exact-head contributor gates and fresh independent review (or verified delta review lineage) on the rebased `codeHeadSha'` before updating the cross-fork PR and refreshing the `contributed` checkpoint.
3. **Squash/Rebase-Compatible External-Upstream Closeout & Receipts (`change-guard.mjs`, `protected-finish.mjs`, `delivery-evaluation.mjs`, `records-maintenance.mjs`):**
   - Add explicit `external-upstream` integration verification for external-store closeout (`archive-change`, `finish`, and receipt replay):
     - Accept `integrationStrategy: "merge" | "squash" | "rebase"` alongside `upstreamPrUrl`, `integrated` (the upstream merge/squash/rebase commit SHA on `upstream/<default>`), and `verified` (`target` SHA containing `integrated`, verified via `ancestor(codeRepo, integrated, verified)`).
     - Instead of requiring `ancestor(codeRepo, head, integrated)` or whole-repo `exactTree(target) === tree` for `squash`/`rebase` (or moved `upstream/main`), verify:
       1. The submitted candidate `head` passed exact-head scope, gate, and independent review checks before contribution (bound in the contributed checkpoint/receipt).
       2. `integrated` is an ancestor of the verified `upstream/<default>` `target` (`verified`), contains no forbidden delivery files (`openspec/`, `_meta/`, `AGENTS.md`, `.openspec.yaml`), and satisfies declared **integrated gates** executed on a clean detached checkout at `verified`.
       3. Receipt schema records `integrationStrategy`, `upstreamPrUrl`, `codeParentSha`, `codeHeadSha` (reviewed submitted candidate), `integrated` (upstream commit), `verified`, and the store archive binding (`storeId`, `storeParentSha`, `storePlanSha`, `storeArchiveSha`, `planDigest`), preserving deterministic offline replay.
   - Keep strict `ancestor(head, integrated)` + `exactTree` checks 100% unchanged for standard `in-repo` projects and operator-owned (`merge_authority: operator`) external-store projects.
4. **Optional Documentation Issue (`issue: null` or Upstream PR Reference):**
   - Allow `issue: null` (with mandatory canonical `integrationReference` / `upstreamPrUrl` on contribution and closeout) in `external-upstream` mode across proposal metadata, freeze, `verifyEvidenceIdentity`, and `externalFinish`, so foreign repositories never need synthetic tracking issues while still preserving auditability.
5. **Documentation, Instructions & Tutorials (Required in the Same Change):**
   - Update `skills/software-development/openspec-delivery/SKILL.md` and `references/{delivery-policy,integration,operator-workflow,workspace,guard}.md` with the `external-upstream` / `contributed` handoff, rebase-renewal, and squash/rebase closeout procedures.
   - Update `docs/openspec-workflow.md`, `docs/openspec-operator-tutorial.md`, `docs/openspec-operator-runbook.md`, `docs/openspec-metadata.md`, `docs-lab/multi-repo/zero-footprint-fork-contributions.md`, `docs-lab/guides/planning-and-delivery.md`, `docs-lab/reference/glossary.md`, `docs-lab/help/faq.md`, `skills/software-development/AGENTS.md`, `README.md`, and `AGENTS.md` with clear step-by-step instructions and worked synthetic examples for contributing to a foreign GitHub repo using a sibling OpenSpec store.
   - Keep `openspec-mechanical-companions` synchronized (`CHANGELOG.md`, `.claude-plugin/marketplace.json`, `docs/environment-preparation.md`, `docs/claude-installation.md`, `docs/openspec-installation.md`, `docs/worker-runtime.md`, and packaging/docs tests).
6. **OpenSpec Specs & Regression Tests:**
   - Update `openspec/specs/openspec-protected-finish/spec.md`, `openspec/specs/lossless-closeout-evidence/spec.md`, `openspec/specs/openspec-planning-and-freeze/spec.md`, and `openspec/specs/foreign-fork-contributions/spec.md` (without breaching `openspec-integration/spec.md`'s 34,500 B ceiling).
   - Add offline deterministic Git fixture tests in `tests/change-guard.test.mjs`, `tests/openspec-delivery.test.mjs`, `tests/openspec-integration.test.mjs`, and `tests/documentation.test.mjs` covering:
     - `contributed` pre-merge handoff seal and clean stop
     - upstream-rebase continuation with preserved `planDigest` and rejected scope/delivery-file leakage
     - squash-merge and rebase-merge closeout on a moved `upstream/main` with additional unrelated commits
     - `issue: null` with canonical `upstreamPrUrl`
     - unchanged strict fail-closed enforcement for single-repo and operator-owned external-store projects.

## Hard Invariants

- **Zero weakening of operator-owned custody:** Single-repo projects and `merge_authority: operator` external-store projects retain identical strict ancestry, whole-tree equality, and receipt checks when `external-upstream` mode is not explicitly selected.
- **Zero footprint in foreign product commits:** Every product commit (`base..head` and `integrated`) remains strictly free of `openspec/`, `.openspec.yaml`, `AGENTS.md`, and `_meta/` at every depth.
- **Fail closed on unverified integration:** Never allow skipping candidate review, integrated gates on `verified`, or store archive immutability; reject missing `upstreamPrUrl`, non-ancestor `integrated..verified`, or altered store archives/receipts.
- **Offline deterministic replay:** All custody and receipt verifications remain 100% offline with zero network calls inside `change-guard.mjs` / `protected-finish.mjs` and zero machine-local paths in receipts.
- **Caps & packaging ceilings:** Respect `openspec-delivery` `SKILL.md <= 30,154 B` (and never raise ratcheted ceilings), `<= 46` packaged files, per-script `< 46,000 B` warning / `<= 50,000 B` hard cap, and `openspec-integration/spec.md <= 34,500 B`.

## Non-Goals

- Changing how `grewety/ai-coding-agent-skills` itself runs operator-owned in-repo protected finish.
- Supporting non-Git external folders or wiki-nested OpenSpec stores.
- Automatically pushing to forks, opening upstream PRs, or merging PRs without explicit operator authorization.

## Done Looks Like

- `openspec-delivery` supports end-to-end foreign-upstream fork contributions using a sibling Git OpenSpec store: `contributed` handoff stop, upstream-rebase review renewal, optional `issue: null`, and squash/rebase-compatible closeout & offline receipt replay.
- All affected skill references, `docs/` guides/tutorials/runbooks, and `docs-lab/` tutorials (`zero-footprint-fork-contributions.md`, `planning-and-delivery.md`, `glossary.md`, `faq.md`) are updated and tested in the same change.
- Affected `node --test` suites, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, and `npm run check:candidate -- --base origin/main --json` pass with zero `headroomAlerts`.

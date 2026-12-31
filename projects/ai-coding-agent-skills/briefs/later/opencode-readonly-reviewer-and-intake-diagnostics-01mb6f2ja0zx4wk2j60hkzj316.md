---
title: "Change Brief — Document OpenCode standalone read-only reviewer adapter and surface intake hub diagnostics"
type: brief
project: ai-coding-agent-skills
slug: opencode-readonly-reviewer-and-intake-diagnostics
change_id: opencode-readonly-reviewer-and-intake-diagnostics-01mb6f2ja0zx4wk2j60hkzj316
github_issue: null
friction_id: opencode-readonly-reviewer-and-intake-diagnostics-20261231
scope_paths: skills/delivery-operations/release-train-supervisor/references/cli-efficiency.md, skills/delivery-operations/release-train-supervisor/SKILL.md, skills/delivery-operations/release-train-supervisor/scripts/feedback-loop.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/references/worker-handoff.md, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, tests/feedback-loop.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-briefs.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, openspec/specs/delivery-wiki/spec.md, openspec/specs/delivery-wiki-readiness/spec.md, openspec/specs/delivery-wiki-planning/spec.md, packages/delivery-wiki-cli/package.json, .claude-plugin/marketplace.json, README.md, AGENTS.md, CHANGELOG.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md
scope_specs: delivery-wiki, delivery-wiki-readiness, delivery-wiki-planning
lane: later
status: brief
stage: brief
priority: 21
depends_on: default-concurrent-next-promotion-policy-01mb61rjb89s933nq65cta7wpc
prs: []
next_action: Run R2 dual-model brief review before promotion to next/
worktree_head: null
updated: 2026-12-31
---

# Change Brief: Document `opencode` Standalone Read-Only Reviewer Adapter and Improve Intake/Readiness Diagnostics

## Goal

Document an isolated operator-run `opencode` standalone read-only second-opinion pattern in `release-train-supervisor` / `autonomous-implementation-review`, and clarify `feedback-loop.mjs intake` + `wave-plan --readiness-lint` diagnostics without breaking fail-closed boundaries or headroom caps.

## Scope

1. **Document isolated `opencode` read-only second-opinion pattern (`release-train-supervisor/references/cli-efficiency.md` & `autonomous-implementation-review/references/worker-handoff.md`):**
   - Document `--standalone`, `-m <provider/model>#<variant>`, `--archived`, and an isolated read-only config/profile (denying edits/plan-dir writes, shell/`bash`, delegation/`task`, plugins, and MCP while allowing only read-only inspection via `read`/`grep`/`glob`/`list`), since `--agent plan` alone permits plan-dir writes and shell under effective policy.
   - Clarify that standalone `opencode` is an operator-run **advisory/second-opinion** tool (distinct from qualified Direct-CLI runner gates and granting no inference/spend/data-sharing authority), note standalone session persistence, require pre/post clean-worktree checks (`git status --porcelain` and `git rev-parse HEAD`), require any operator-approved `envFile` to be canonical, owner-private, and outside checkouts/Git (sourced strictly inside the child invocation without logging, echoing, or hashing path or values), and keep `autonomous-implementation-review/SKILL.md <= 5,500` chars (version-only bump). Add a credential-free fixture check in `tests/documentation.test.mjs` / `tests/feedback-loop.mjs` verifying documented flags and effective denials.
2. **Distinguish `unknown_hub_project` in `feedback-loop.mjs intake`:**
   - Keep existing omitted/invalid CLI `--project` refusal unchanged (`candidates: []`, non-zero exit). Emit `unknown_hub_project` (`candidates: []`) **only** when a valid `--project` key is confirmed absent (`ENOENT`) in a verified clean hub (`projects/` canonical unlinked dir, clean/`HEAD` verified). Preserve `inventory_unverified` for symlinked/non-directory `projects/` or `projects/<project>`, missing/malformed `PROJECT.md`, invalid lanes, or unreadable/changed records. Exercise both module and public CLI entry points in `tests/feedback-loop.mjs` and `tests/delivery-operations.test.mjs`.
3. **Add non-blocking unlinked-companion advisory to `lintNextBriefs` (`wiki-overlap.mjs`, `wiki-wave.mjs`, `wiki-check.mjs`):**
   - Scan same-project `briefs/next/` `next_action` and non-dependency body headings (excluding `## Dependencies` / `## Prerequisites` already enforced by `extractBriefDependencies`) for full `<slug>-<lowercase-ulid>` or `[[<change_id>]]` tokens targeting another active brief in `briefs/{now,next,later}/`, excluding self, declared `depends_on` targets, shipped/invalid IDs, and cross-project IDs, deduplicated per target.
   - Implement matching inside `wiki-overlap.mjs` (zero circular imports; keep `wiki-wave.mjs < 46,000 B` via scoped extraction if needed, `wiki-overlap.mjs <= 46,000 B`, and `wiki-check.mjs <= 46,000 B`), filter advisories cleanly out of `waveNextHint`'s `blocked` boolean so genuine blockers still trigger `blocked`, and forward via `onAdvisory` for `doctor --readiness-lint` parity. Cover JSON/text output, duplicate suppression, declared `depends_on`, shipped/invalid targets, and genuine blockers alongside advisories in `tests/delivery-operations.test.mjs`, `tests/delivery-operations-briefs.test.mjs`, and `tests/delivery-operations-portfolio.test.mjs`.

## Hard Invariants

- Never persist, echo, or hash secret values or `envFile` paths/contents into tracked files, receipts, or error diagnostics.
- Keep `feedback-loop.mjs` and `wave-plan` fail-closed on dirty, symlinked, or unverifiable vaults while preserving the existing scoped-planning exception for verified sibling-only edits.
- Respect size caps (`autonomous-implementation-review/SKILL.md <= 5,500` chars, `wiki-wave.mjs < 46,000 B`, `wiki-overlap.mjs <= 46,000 B`, `wiki-check.mjs <= 46,000 B`, `delivery-wiki/spec.md <= 45,000 B`, `release-train-supervisor <= 50` files).

## Non-Goals

- Adding interactive daemon reuse for automated reviews, qualifying `opencode` as a Direct-CLI gate, or turning `readiness-lint` advisories into remote fetch requirements.

## Done Looks Like

- `cli-efficiency.md` and `worker-handoff.md` document the isolated read-only `opencode` advisory pattern with verified permission denials, `feedback-loop.mjs intake` distinguishes `unknown_hub_project` from `inventory_unverified`, and `wave-plan --readiness-lint` emits non-blocking unlinked-companion advisories without distorting `blocked` or exceeding headroom caps.

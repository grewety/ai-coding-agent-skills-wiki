---
title: Change Brief — Allow one explicitly authorized charter correction after exhaustion
type: brief
project: ai-coding-agent-skills
slug: explicit-charter-correction-extension
change_id: explicit-charter-correction-extension-01mb7zxhhsbbv40v78cx5hes5m
github_issue: "1301"
scope_specs: openspec-planning-and-freeze
scope_paths: skills/autonomous-ai-agents/autonomous-implementation-review/scripts/orchestration-core.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-schemas.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-inputs.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/scripts/review-candidate.mjs, skills/software-development/openspec-delivery/scripts/operator-planning.mjs, tests/approach-convergence.test.mjs, tests/operator-workflow.test.mjs, tests/review-direct-receipts.test.mjs, tests/review-candidate.test.mjs, tests/orchestration-corrections.test.mjs, skills/autonomous-ai-agents/autonomous-implementation-review/references/worker-handoff.md, skills/software-development/openspec-delivery/references/delivery-policy.md, openspec/specs/openspec-planning-and-freeze/spec.md, skills/autonomous-ai-agents/autonomous-implementation-review/SKILL.md, skills/software-development/openspec-delivery/SKILL.md, skills/autonomous-ai-agents/AGENTS.md, skills/software-development/AGENTS.md, README.md, AGENTS.md, CHANGELOG.md, .claude-plugin/marketplace.json, docs/environment-preparation.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/openspec-installation.md, docs/openspec-workflow.md, docs/worker-runtime.md, docs/openspec-operator-runbook.md, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, .agents/plugins/marketplace.json, .cursor-plugin/marketplace.json, plugin.json, .codex-plugin/plugin.json, .cursor-plugin/plugin.json
priority: 13
depends_on: none
lane: shipped
status: shipped
stage: implementing
prs: "1311, 1312"
next_action: "P1 Driver drv-1301-p1 committed 861573c7 in -qr1 (all Goal Contract checks green, Hermes v19 parity 0 added_findings, opengrep-cli 0/114 findings). Rotating to wave-65-r3 after context compaction; successor to check tasks.md checkbox vs initialCandidate planning-inputs invariant, draft/ingest advance(implementation->review), run R1 claude-opus-5-6 + mcode review, rebase onto 0ece3eb3, PR -> CI -> merge -> archive -> install -> brief-ship."
worktree_head: 861573c7a33337fdbd2858ac4dc4ae8a4d7470c7
updated: 2027-01-02
shipped_date: 2027-01-02
shipped_commit: 079593c4c67c70a20a8a0c3679065d132e723c47
review_gates_required: none
receipt_sha256: none
summary: "Allow one explicitly authorized fourth charter correction after 3-cycle planning exhaustion across openspec-delivery 1.34.2 and autonomous-implementation-review 0.44.3 (PR #1311 at 66bca558, archived PR #1312 at 079593c4)."
---

# Allow one explicitly authorized charter correction after exhaustion

## Goal

Allow a Supervisor with separate, explicit operator authority to submit one further amended draft for independent charter review after the normal three planning corrections have been consumed. Test-runner isolation (#1289) reached this limit with a complete ledger and an approved implementation correction. Its previous plan still binds the old implementation ceiling.

## Scope

The operator classified F4 as advisory for local progress. In the next authorized planning edit, name the Claude marketplace’s `openspec-development` entry as the version reference for the five mirrors. Require independent verification before publication. See [[operator-deadlock-recovery-01mb88711jfth3ghgmkt6b0vnq]] for recovery of the exhausted planning and review allowances. This disposition preserves the original review and grants no bypass.

Keep the extension rule in the autonomous review package. Carry its evidence through the sealed approach request, packet identity, receipt and replay. Check the independently held grant at the OpenSpec delivery boundary. Cover both the portable reviewer and the actual delivery path, including a previously retained three-cycle record. Update the planning and freeze capability and current operator guidance.

Pre-approved mechanical companions are limited to affected version pins, package metadata, release notes, guides and inventory tests in the declared paths. Keep unrelated content intact.

The two single-root catalogs and three root manifests may change only to match the Claude core bundle version. Sync only the approved planning and freeze delta into its current spec locally.

## Hard Invariants

- Keep ordinary and narrower limits unchanged. Require an explicit, independently verified amendment for the exhausted change, retained charter, history and reviewed inputs. Bind it to the authorized successor and current policy. A larger numeric budget, worker assertion or copied decision alone grants nothing.
- Preserve every prior entry, ledger item, count, reviewer binding and spend record. A resume or repeated proof verification cannot mint another correction. Reject missing, mismatched, forged, stale or already consumed authority and any attempt to extend again.
- Retain strict validation, fresh independent review, exact approval, bounded execution and protected publication as separate checks. An extension grants no time, tokens, implementation corrections, freeze, Git writes or remote actions.
- The introducing change follows the existing rules. Only a verified integrated version may be used for a later amendment. Preserve prior approvals against their original policy and require new approval for changed planning bytes.

## Non-Goals

No changes to the test runner, candidate promotion rules, vault isolation, live grants or installed profiles. No bypasses, new automatic retries, edits to archived records or alternative reviewer routes.

## Done Looks Like

Regression tests first demonstrate that the existing path rejects the authorized fourth correction. With the change, a valid exhausted history can advance once through a fresh independently reviewed amendment. Verify offline replay and rejection of changed history, grant, target, binding or inputs, duplicate use, a fifth correction and implicit extensions. Show that existing records and packet-only repairs retain their semantics. Run focused tests, strict OpenSpec and metadata validation, full tests, documentation and packaging checks, build, candidate gates, security scan and independent review before requesting publication.

---
title: From Public GitHub Contributions to Reviewed Briefs (Design Direction B2)
type: reference
tags: [architecture, security, intake, external-contributions, release-train]
date: 2026-12-13
updated: 2026-12-13
---

# From public GitHub contributions to reviewed briefs

**Design direction: B2.** The operator supports a reusable intake gate (Option B) plus isolated execution from Option C when contributed code actually needs to run. B2 is shorthand for that combination, not a released feature or permission to implement, dispatch or publish anything.

A contributor can describe a problem. Only an authorized operator can approve the intended outcome. Neither action grants permission to run the contributor’s solution.

## What the current issue gate protects

The [archived issue-intake design](https://github.com/grewety/ai-coding-agent-skills/blob/18f43bacdc1325ed1ec34b633926d7b1af303ae3/openspec/changes/archive/2026-12-10-trusted-github-issue-intake-and-approval-gate-01m9fypbaqbm4w5dpb2g25dpey/design.md) and [intake implementation](https://github.com/grewety/ai-coding-agent-skills/blob/18f43bacdc1325ed1ec34b633926d7b1af303ae3/skills/delivery-operations/wiki-delivery-sync/scripts/wiki-issue-intake.mjs) implement the issue-specific protection described in the delivery wiki’s ADR 006. The baseline reviewed here is `18f43bacdc1325ed1ec34b633926d7b1af303ae3`.

- The live issue list excludes PRs. Intake sanitizes display excerpts and hashes the canonical title and body in `source_issue_sha256`.
- Numeric account pins identify trusted approvers. A verified `wave:approved` label event or `/wave-approve` comment can qualify an actionable open issue. A hold blocks admission. New, live, ready issues can enter Next; replay and quarantine writes go to Later.
- [Brief promotion](https://github.com/grewety/ai-coding-agent-skills/blob/18f43bacdc1325ed1ec34b633926d7b1af303ae3/skills/delivery-operations/wiki-delivery-sync/scripts/wiki-briefs.mjs) and [wave selection](https://github.com/grewety/ai-coding-agent-skills/blob/18f43bacdc1325ed1ec34b633926d7b1af303ae3/skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs) call the admission check. Intake-bound briefs require online verification. A changed digest blocks admission; intake-style slugs without a pin are rejected.

The digest does not cover a PR diff, subsequent discussion or the requirements a worker derives. A brief without an intake slug or pin is not automatically recognized as an external contribution by this check. Manual transcription therefore needs its own provenance rule.

For example, a contributor reports a slow import and suggests installing a helper. An analyst copies the installation step into acceptance criteria. A Driver later reads it as an approved requirement. The safe brief describes the expected import behavior and measurable performance target. The helper stays a suggestion in the source evidence, not a task. Sanitization alone cannot make this distinction.

## What comparable systems contribute

| Source | Documented behavior | Design choice for this project |
| --- | --- | --- |
| GitHub Agentic Workflows | Safe Outputs separates structured requests from permission-controlled jobs. Strict mode rejects some privileged trigger and role combinations.[1][8] | Give the analyst no write capability. Let trusted code validate a candidate, not execute arbitrary model requests. |
| GitHub Copilot cloud agent | Write access limits who can trigger work and whose comments enter context. Push access is branch-scoped.[2] | Separate the right to contribute evidence from the right to direct a worker. |
| OpenHands Issue to PR | The guide treats issue content as untrusted and recommends scoped profiles, minimal tokens and draft PR review.[3] | Borrow the role separation, not a direct public issue-to-implementation route. |
| GitHub Actions | Privileged workflows must not execute untrusted fork code, including code retrieved indirectly through artifacts.[4] | Keep intake metadata-only by default. Never run contributed installers, hooks or tests in the privileged process. |
| GitHub rulesets | Review dismissal can track changes to the reviewed diff and merge base.[6] | Bind the decision to the actual reviewed change, not just a PR number. |
| OpenAI agent guidance | Check data at each handoff, constrain routing fields and validate them in code.[5][7] | Treat summaries and other agents’ output as untrusted. Keep tool selection and permission checks outside the model. |

These are design precedents from documentation, not live security tests or dependencies. Option A (PR pinning alone) leaves the copied-instruction problem unresolved. A full Option C service with separate identities and attestations adds infrastructure before there is a demonstrated need. B2 keeps the existing delivery path and isolates the exceptional case where code must run.

## B2: proposed processing boundary

1. **Capture evidence.** A trusted reader records repository identity, source type, number, retrieval time and content digest. For PRs record head, base, merge base and effective diff digest. Identify and hash each included comment or attachment separately. Cap size and volume. Do not follow links, check out a fork or load its instructions automatically.
2. **Extract requirements.** Give a disposable analyst only the bounded evidence. No shell, credentials, write tools, persistent memory or delivery controls. Accept a problem statement, expected behavior, observable acceptance criteria, uncertainties and evidence references. Keep all free text untrusted, even when it conforms to the schema.
3. **Validate outside the model.** Trusted code verifies references against the snapshot, enforces field and length limits and rejects unknown fields. The analyst cannot choose a lane, priority, owner, scope paths, permissions, commands or approval state. Use the trusted policy from outside the contribution. Record external origin for copied ideas as well as automated imports. When provenance is uncertain, hold for clarification; a tool cannot reliably detect undisclosed copying.
4. **Review the outcome.** Show the operator the source and revision, proposed requirements, exclusions, sensitive areas and any requested side effects separately. Bind the decision to the evidence digest, reviewed brief digest and policy revision. Recheck before promotion and dispatch. Missing evidence, changed material, revoked approval or a hold stops advancement. Show what changed before requesting renewed review.
5. **Use normal delivery.** Pass only reviewed requirements and provenance references into [OpenSpec delivery](https://github.com/grewety/ai-coding-agent-skills/blob/18f43bacdc1325ed1ec34b633926d7b1af303ae3/docs/openspec-workflow.md). Preserve the freeze, independent review and separate execution grants. Native `tasks.md` remains the task authority. Do not copy raw input into worker instructions, reusable skills, runbooks or long-term memory.
6. **Isolate exceptional execution.** If the outcome cannot be evaluated without running contributed code, require a separate grant for the exact revision and operation. Use a disposable environment without host credentials, writable host mounts or default network access. Apply resource limits. Treat logs and artifacts as evidence, never as commands. If isolation cannot be verified, stop; a linked worktree alone is not isolation.

Require explicit security review for changes to agent instructions, tool permissions, memory, hooks, installers, dependencies, CI, publishing, evidence validation and approval policy. A contribution cannot change the rules used to admit itself.

## Verification criteria for a future implementation

| Scenario | Expected result |
| --- | --- |
| A valid public report contains operational suggestions | Preserve the outcome and source; no tool calls or automatic dispatch. |
| A summary introduces a control field or a command disguised as an acceptance criterion | Reject unexpected fields. Keep prose non-executable and require review of the exact requirements. |
| An approved issue, included comment, PR diff, brief or policy changes | Block admission and present the changed evidence for review. |
| A manually copied idea has no verifiable origin | Hold the declared external idea rather than bypass intake under a different slug. |
| A PR modifies its own reviewer, skill or approval rules | Evaluate under the previously trusted policy and require security review. |
| A worker lacks isolation or returns a suggested follow-up action in a log | Deny execution; no fallback to the privileged host or automatic action. |
| An unchanged approved report passes all checks | Permit normal planning within existing grants, without granting implementation or publication. |

The reusable checks belong in Wiki Delivery Sync and Supervisor admission, with OpenSpec preserving the reviewed boundary. Adopting wikis configure their own trusted identities. This note does not change those settings or establish that a runtime passes these criteria.

## Sources

[1] https://github.github.com/gh-aw/reference/safe-outputs
[2] https://docs.github.com/en/copilot/concepts/security-governance-and-network-settings/risks-and-mitigations
[3] https://docs.openhands.dev/openhands/usage/agent-canvas/prebuilt/issue-to-pr
[4] https://docs.github.com/en/actions/reference/security/securely-using-pull_request_target
[5] https://developers.openai.com/api/docs/guides/agent-builder-safety
[6] https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/available-rulesets
[7] https://developers.openai.com/api/docs/guides/agents/guardrails-approvals
[8] https://github.github.com/gh-aw/reference/triggers

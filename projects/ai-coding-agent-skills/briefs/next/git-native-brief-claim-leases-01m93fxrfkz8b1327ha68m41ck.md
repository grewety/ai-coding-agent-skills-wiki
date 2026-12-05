---
title: Change Brief — Git-Native Cross-Machine Brief Claim Leases
type: brief
project: ai-coding-agent-skills
slug: git-native-brief-claim-leases
change_id: git-native-brief-claim-leases-01m93fxrfkz8b1327ha68m41ck
github_issue: null
prs: none
lane: next
status: brief
priority: 8
depends_on: windows-herdr-test-agent-execution-01m8yc5n3frvvdy7ydxs1szwx0
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, docs/delivery-operations.md, openspec/specs/delivery-wiki/spec.md, tests/delivery-operations.test.mjs, packages/delivery-wiki-cli/
scope_specs: delivery-wiki
updated: 2026-12-05
---

# Change Brief: Git-Native Cross-Machine Brief Claim Leases

## Goal

Let independent operators on different machines run parallel briefs over the internet **without promoting the same brief twice**: a server-enforced, Git-native claim must exist before a brief can enter `next` or `now`, so the second machine is refused up front instead of discovering the collision at push time.

## Scope

1. **Claim primitive (`wiki.mjs brief-claim`):** acquire a claim with a **create-only push** of `refs/claims/<change_id>` to the canonical wiki remote — verified atomic (a second pusher is rejected by the server). The claim commit records only `change_id`, public `owner`, `claimed_at`, `expires_at`, `brief_sha256`, and target lane. Support `--renew`, `--release`, and `--steal --reason` (steal is an operator governance gate, never automatic).
2. **Promotion gate:** `brief-move` into `next` or `now` fails closed unless a live claim for that `<change_id>` exists and is held by the local owner (`--owner` / `WIKI_OPERATOR`). Demotions (`now→parked`/`later`) and `brief-ship` are unaffected; `brief-ship` releases the claim.
3. **Lease semantics:** default 24h TTL with heartbeat renew from the Supervisor's reactive monitoring loop; expired claims are stealable only with an explicit operator override and recorded reason; unverifiable claim evidence reports *pending*, never a clean verdict.
4. **Visibility before dispatch:** `reconcile --online`, `overlap-check --online`, and `recap` list foreign, expired, and missing claims — including claims on briefs still in `later`/`next` — so a second machine sees the claim before it tries to promote.
5. **Offline-by-default preserved:** claim acquisition and claim verification are explicit online operations; local `reconcile`, `doctor`, and `overlap-check` keep making zero network calls.
6. **Tests, spec delta & companion sync:** deterministic tests for the two-machine race (exactly one promotion succeeds), expired-claim steal gating, foreign-claim refusal, and offline behavior; `openspec/specs/delivery-wiki` delta; `docs/delivery-operations.md` and `SKILL.md` updates; `packages/delivery-wiki-cli/` plus mechanical companions per `PROJECT.md` `parallel_companions`; companion closeout syncs this wiki's `scripts/` copies.

**Sequencing:** `depends_on` *Running AI Agents Inside Herdr on Windows* (#217) because both changes touch `docs/delivery-operations.md` and `tests/delivery-operations.test.mjs`.

## Hard Invariants

- **No central daemon, lock server, database, or cloud service** — coordination stays purely Git-native; a claim is a Git ref, not a service.
- **No GitHub issue, assignee, label, comment, or Projects/kanban claim or board** (rejected: no conditional writes, assignees are additive, and a board would become a second status surface).
- **Single mutable task authority** stays OpenSpec `tasks.md` in the target repository; briefs and claims never become a second task list.
- **Fail-closed promotion:** no verified live claim held by the caller means no lane promotion; unverifiable remote evidence means *pending*, not clean.
- **Existing local CAS guards retained** (`--expected-head`, `--upstream-ref`, `--expected-upstream`, `--expected-sha`) — the claim adds a remote gate, it does not replace local compare-and-swap.
- **Public-repo hygiene:** claim records and brief frontmatter carry public handles only — no hostnames, usernames, or machine-local paths.

## Non-Goals

- Cross-machine Driver dispatch, remote supervision, or a shared `$RECORDS_ROOT` / handover transport (Drivers and handover files stay machine-local).
- Fencing in-flight writes, or revoking a claim from a machine that ignores the gate.
- Replacing `change/<change_id>` branches, `github_issue`, or `prs` as the existing live-claim signals for product-repo work.

## Defaults to Confirm at Freeze

- Gate `later→next` as well as `next→now` (recommended: yes).
- Default TTL 24h with heartbeat renew; stealing an expired claim requires an operator Decision Card.

## Done Looks Like

- Two machines racing to promote the same brief: exactly one succeeds; the other reports `claimed by <owner> until <timestamp>` and changes nothing.
- A brief in `now` without a live claim, or with a foreign claim, is reported as drift by `reconcile --online`; an expired claim is stealable only with an explicit operator override.
- Local `reconcile`/`doctor`/`overlap-check` remain offline by default; `node scripts/wiki-check.mjs` and the wiki test suite pass; canonical runtime, `packages/delivery-wiki-cli/`, docs, and spec delta stay synchronized.

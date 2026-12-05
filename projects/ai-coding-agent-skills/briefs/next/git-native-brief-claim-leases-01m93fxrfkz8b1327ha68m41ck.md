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

Let independent operators on different machines run parallel briefs over the internet **without two hosts ever working the same brief**: a server-enforced, Git-native claim gives one host custody of a `<change_id>` from before it enters `next` until it ships, must be renewed while work is in flight, and blocks dependents until the prerequisite is published — so a second machine is refused up front instead of discovering the collision at push time.

## Scope

1. **Claim primitive (`wiki.mjs brief-claim`):** acquire a claim with a **create-only push** of `refs/claims/<change_id>` to the canonical wiki remote — verified atomic (a second pusher is rejected by the server). The claim commit records only `change_id`, public `owner`, `claimed_at`, `expires_at`, `brief_sha256`, and lane at claim time. Support `--renew`, `--release`, and `--steal --reason`; every claim mutation is a **CAS** (`--force-with-lease=<ref>:<observed-oid>` for renew/steal, empty expectation for create) — never delete-then-create.
2. **Claim spans the brief's active life:** the claim is keyed by `<change_id>` and covers `next → now → … → brief-ship`; lane is state, claim is custody. Promoting `next→now` requires **no new claim**, and a claim is released only by `brief-ship` or an explicit `--release` abandon. Ref deletion is never treated as proof of shipping.
3. **Custody gate on every tracked mutation:** `brief-move` in **any** direction (including demotion to `parked`/`later`) and `brief-ship` fail closed unless a live claim for that `<change_id>` is held by the local owner (`--owner` / `WIKI_OPERATOR`) — so a non-holder cannot park, promote, or ship someone else's claimed brief.
4. **Lease, heartbeat & phase-boundary re-verification:** default 24h TTL renewed on **every** Supervisor reactive check (a `now` brief can run for days), warning below ~25% remaining. Custody is re-verified at each phase boundary (`propose → freeze → execute → verify → finish`) and immediately before any push; unverifiable, expired, or foreign claim means the host holds nothing and must not mutate or publish. Expiry makes a brief stealable only through an operator Decision Card with a recorded reason, and the steal is still a CAS.
5. **Dependency-aware claims:** `brief-claim` refuses when a `depends_on` prerequisite is not yet **published** or is claimed by another owner; stealing a brief with dependents in `next`/`later` must enumerate them on the operator card. A prerequisite counts as published only with a shipped brief on shared wiki `main` (valid `shipped_date`, `shipped_commit`, `receipt_sha256`) **and** publication evidence — declared `prs` merged and `shipped_commit` reachable on the target repository's default branch. A shipped brief whose declared PRs are still open, or whose `stage` still reads `pr-open`, is *pending*, not satisfied.
6. **Visibility before dispatch:** `reconcile --online`, `overlap-check --online`, and `recap` read the claims namespace (`git fetch origin '+refs/claims/*:refs/remotes/origin/claims/*'`; `ls-remote` alone exposes no timestamps) and project owner, expiry, and status (live / expired / foreign / missing) — including claims on briefs still in `later`/`next`.
7. **Offline-by-default preserved:** claim acquisition and claim verification are explicit online operations; local `reconcile`, `doctor`, and `overlap-check` keep making zero network calls.
8. **Tests, spec delta & companion sync:** deterministic tests for the two-machine race (exactly one promotion succeeds), long-running `now` renewal across TTL boundaries, expired-claim steal gating, foreign-claim refusal on promote/park/ship, dependency-blocked claims, and offline behavior; `openspec/specs/delivery-wiki` delta; `docs/delivery-operations.md` and `SKILL.md` updates; `packages/delivery-wiki-cli/` plus mechanical companions per `PROJECT.md` `parallel_companions`; companion closeout syncs this wiki's `scripts/` copies.

**Sequencing (operator-confirmed):** keep `depends_on` *Running AI Agents Inside Herdr on Windows* (#217) — both changes touch `docs/delivery-operations.md` and `tests/delivery-operations.test.mjs`. #217 is stamped `shipped` while PRs #218/#219 are still open (`stage: pr-open`), so this brief stays blocked until #217 has **publication evidence** (declared PRs merged, `shipped_commit` on the target default branch) — not merely the shipped stamp.

## Hard Invariants

- **No central daemon, lock server, database, or cloud service** — coordination stays purely Git-native; a claim is a Git ref, not a service.
- **No GitHub issue, assignee, label, comment, or Projects/kanban claim or board** (rejected: no conditional writes, assignees are additive, and a board would become a second status surface).
- **Single mutable task authority** stays OpenSpec `tasks.md` in the target repository; briefs and claims never become a second task list.
- **Fail-closed custody:** no verified live claim held by the caller means no lane mutation and no publication; unverifiable remote evidence means *pending*, not clean.
- **Claim mutation is CAS-only:** renew and steal use `--force-with-lease` against the observed claim OID, acquire uses an empty expectation; delete-then-create is forbidden because two reclaimers could both win.
- **TTL is policy, not proof:** `expires_at` and the claim's committer date come from the claiming host's clock and Git validates neither, so expiry only *permits* a steal — custody never transfers without the CAS, and clock skew is a warning, not authority.
- **Release is not shipping, and a shipped stamp is not publication:** dependents unlock only on a prerequisite that is both shipped on shared `main` and verifiably published (declared PRs merged, `shipped_commit` on the target default branch) — never on claim-ref deletion or on a premature `brief-ship`.
- **Custody, not fencing:** this change does not fence in-flight work; a host that ignores the gate can still commit locally, so publication gates and operator authority remain the backstop.
- **Existing local CAS guards retained** (`--expected-head`, `--upstream-ref`, `--expected-upstream`, `--expected-sha`) — the claim adds a remote gate, it does not replace local compare-and-swap.
- **Public-repo hygiene:** claim records and brief frontmatter carry public handles only — no hostnames, usernames, or machine-local paths.

## Non-Goals

- Cross-machine Driver dispatch, remote supervision, or a shared `$RECORDS_ROOT` / handover transport (Drivers and handover files stay machine-local).
- Fencing in-flight writes, revoking a claim from a machine that ignores the gate, or mirroring claim/TTL state into tracked brief frontmatter (that would put claim state in a shared tracked file and create a second status surface — the ref stays authoritative, `recap`/`view` show a read-only projection).
- Replacing `change/<change_id>` branches, `github_issue`, or `prs` as the existing live-claim signals for product-repo work.

## Defaults to Confirm at Freeze

- Gate `later→next` as well as `next→now` (recommended: yes).
- Default TTL 24h with heartbeat renew on every reactive check; stealing an expired claim requires an operator Decision Card that names any dependents.

## Done Looks Like

- Two machines racing to promote the same brief: exactly one succeeds; the other reports `claimed by <owner> until <timestamp>` and changes nothing.
- A `now` brief running longer than one TTL keeps its claim through heartbeat renews; a host that cannot verify its claim mutates and publishes nothing, and a non-holder cannot promote, park, or ship a claimed brief.
- A brief whose `depends_on` prerequisite is unshipped or claimed by another owner cannot be claimed; dependents unlock only when the prerequisite ships.
- A prerequisite stamped `shipped` while its declared PRs are still open does **not** unlock dependents — the claim gate reports it as pending publication.
- A brief in `now` without a live claim, or with a foreign claim, is reported as drift by `reconcile --online`; an expired claim is stealable only with an explicit operator override.
- Local `reconcile`/`doctor`/`overlap-check` remain offline by default; `node scripts/wiki-check.mjs` and the wiki test suite pass; canonical runtime, `packages/delivery-wiki-cli/`, docs, and spec delta stay synchronized.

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

1. **Claim primitive (`wiki.mjs brief-claim`):** acquire a claim with a **create-only push** of `refs/claims/<change_id>` to the canonical wiki remote — verified atomic (a second pusher is rejected by the server). The claim commit records only `change_id`, public `owner`, `claimed_at`, `renewed_at`, `expires_at`, `brief_sha256`, lane at claim time, and `state` (`working` / `awaiting-operator` / `awaiting-ci` / `awaiting-review`). Support `--renew`, `--release`, `--steal --reason`, and `--ttl <duration>`; every claim mutation is a **CAS** (`--force-with-lease=<ref>:<observed-oid>` for renew, steal, and release-delete; empty expectation for create) — never delete-then-create. Verified: a stale release-delete is rejected and cannot remove a newer claim.
2. **Claims exist only for unpublished briefs:** the claim is keyed by `<change_id>` and covers `next → now` until publication; lane is state, claim is custody, and promoting `next→now` requires **no new claim**. Moving a brief to `shipped` (or any later/published state) **releases the claim**, as does a holder-initiated demotion to `parked`/`later` and an explicit `--release` abandon. A claim ref surviving on a published brief is **inert**: every gate ignores it and any host may delete it (CAS-guarded garbage collection). Ref deletion alone is never treated as proof of shipping, so `--release` and demotion must not unlock dependents.
3. **Custody gate on every tracked mutation:** `brief-move` in **any** direction (including demotion to `parked`/`later`) and `brief-ship` fail closed unless a live claim for that `<change_id>` is held by the local owner (`--owner` / `WIKI_OPERATOR`) — so a non-holder cannot park, promote, or ship someone else's claimed brief.
4. **Short, responsive lease with liveness heartbeat:** default **2h TTL** — the TTL *is* the death-detection latency, so a dead host's brief becomes stealable in hours, not days; `--ttl <duration>` records an explicit longer lease in the claim payload for known long waits. Renewal is **Supervisor-owned** (a Driver never holds claim authority) and fires on claim acquire, every phase boundary (`propose → freeze → execute → verify → finish`), every reactive wakeup, **and** explicit blocked states (`awaiting-operator`, `awaiting-ci`, `awaiting-review`); renew only when remaining TTL drops below ~50% (roughly hourly at the default) to avoid push spam, and warn below ~25%. Expiry while legitimately blocked is intended: a brief with no live host is up for grabs, and the operator re-claims or takes over on wake. Custody is re-verified at each phase boundary and immediately before any push; unverifiable, expired, or foreign claim means the host holds nothing and must not mutate or publish. Expiry makes a brief stealable only through an operator Decision Card with a recorded reason, and the steal is still a CAS.
5. **Dependency-aware claims:** `brief-claim` refuses when a `depends_on` prerequisite is not yet **published** or is claimed by another owner; stealing a brief with dependents in `next`/`later` must enumerate them on the operator card. A prerequisite counts as published only with a shipped brief on shared wiki `main` (valid `shipped_date`, `shipped_commit`, `receipt_sha256`) **and** publication evidence — declared `prs` merged and `shipped_commit` reachable on the target repository's default branch. A shipped brief whose declared PRs are still open, or whose `stage` still reads `pr-open`, is *pending*, not satisfied. Publication evidence **supersedes a lingering claim** on that prerequisite, so a host that died between `brief-ship` and claim release cannot block dependents.
6. **Death detection & evidence-based takeover:** expiry is the only positive liveness signal; commit, PR, and issue silence is corroboration, never proof of death. Every takeover is an operator Decision Card carrying the evidence bundle — claim age, last `renewed_at` and `state`, `change/<change_id>` tip and last commit time, declared PR open/closed state, issue state, publication evidence, and dependents — and a `now` takeover must additionally state whether an open PR exists. The taker resumes only from **pushed** state (remote `change/<change_id>` tip plus committed `tasks.md`), re-runs `reconcile --online` and gates, and re-establishes gate/review evidence for the current phase because the previous host's `$RECORDS_ROOT` artifacts are machine-local and invisible; the phase may regress. Unpushed commits from the dead host are unrecoverable.
7. **Visibility before dispatch:** `reconcile --online`, `overlap-check --online`, and `recap` read the claims namespace (`git fetch origin '+refs/claims/*:refs/remotes/origin/claims/*'`; `ls-remote` alone exposes no timestamps) and project owner, expiry, `state`, and status (live / expired / foreign / missing) — including claims on briefs still in `later`/`next`.
8. **Offline-by-default preserved:** claim acquisition and claim verification are explicit online operations; local `reconcile`, `doctor`, and `overlap-check` keep making zero network calls.
9. **Tests, spec delta & companion sync:** deterministic tests for the two-machine race (exactly one promotion succeeds), long-running `now` renewal across TTL boundaries including blocked states, expired-claim steal gating, foreign-claim refusal on promote/park/ship, dependency-blocked claims, publication superseding a lingering claim, and offline behavior; `openspec/specs/delivery-wiki` delta; `docs/delivery-operations.md` and `SKILL.md` updates; `packages/delivery-wiki-cli/` plus mechanical companions per `PROJECT.md` `parallel_companions`; companion closeout syncs this wiki's `scripts/` copies.

**Sequencing (operator-confirmed):** keep `depends_on` *Running AI Agents Inside Herdr on Windows* (#217) — both changes touch `docs/delivery-operations.md` and `tests/delivery-operations.test.mjs`. #217 is stamped `shipped` while PRs #218/#219 are still open (`stage: pr-open`), so this brief stays blocked until #217 has **publication evidence** (declared PRs merged, `shipped_commit` on the target default branch) — not merely the shipped stamp.

## Hard Invariants

- **No central daemon, lock server, database, or cloud service** — coordination stays purely Git-native; a claim is a Git ref, not a service.
- **No GitHub issue, assignee, label, comment, or Projects/kanban claim or board** (rejected: no conditional writes, assignees are additive, and a board would become a second status surface).
- **Single mutable task authority** stays OpenSpec `tasks.md` in the target repository; briefs and claims never become a second task list.
- **Fail-closed custody:** no verified live claim held by the caller means no lane mutation and no publication; unverifiable remote evidence means *pending*, not clean.
- **Claim mutation is CAS-only:** renew, steal, and release-delete use `--force-with-lease` against the observed claim OID, acquire uses an empty expectation; delete-then-create is forbidden because two reclaimers could both win, and a stale release must never delete a newer claim.
- **TTL is policy, not proof:** `expires_at` and the claim's committer date come from the claiming host's clock and Git validates neither, so expiry only *permits* a steal — custody never transfers without the CAS, and clock skew is a warning, not authority.
- **Liveness is renewal, not progress:** only a renewal proves a host is alive; commit, PR, or issue silence is ambiguous (long CI, operator asleep, awaiting review or a governance gate) and never authorizes an automatic takeover.
- **Steal is never automatic:** every takeover is an operator Decision Card carrying the evidence bundle; no unattended dead-host detection.
- **Takeover resumes from pushed state:** a new host may resume only from the remote `change/<change_id>` tip and committed `tasks.md`; machine-local records (handover JSON, receipts, review packets) are not portable, so current-phase gate and review evidence must be re-established and the phase may regress.
- **No claim for published work:** shipping releases the claim, and a claim ref on a published brief is inert — ignored by every gate and deletable by any host — so a host that died before releasing cannot block anything.
- **Release is not shipping, and a shipped stamp is not publication:** dependents unlock only on a prerequisite that is both shipped on shared `main` and verifiably published (declared PRs merged, `shipped_commit` on the target default branch) — never on claim-ref deletion, demotion, `--release`, or a premature `brief-ship`.
- **Custody, not fencing:** this change does not fence in-flight work; a host that ignores the gate can still commit locally, so publication gates and operator authority remain the backstop.
- **Existing local CAS guards retained** (`--expected-head`, `--upstream-ref`, `--expected-upstream`, `--expected-sha`) — the claim adds a remote gate, it does not replace local compare-and-swap.
- **Public-repo hygiene:** claim records and brief frontmatter carry public handles only — no hostnames, usernames, or machine-local paths.

## Non-Goals

- Cross-machine Driver dispatch, remote supervision, or a shared `$RECORDS_ROOT` / handover transport (Drivers and handover files stay machine-local).
- Fencing in-flight writes, revoking a claim from a machine that ignores the gate, or mirroring claim/TTL state into tracked brief frontmatter (that would put claim state in a shared tracked file and create a second status surface — the ref stays authoritative, `recap`/`view` show a read-only projection).
- Automatic dead-host detection or unattended takeover, and portable verification evidence across hosts (records stay machine-local per ADR 005).
- Indefinite or long-lived claims by default: a short TTL is deliberate, and a longer lease must be an explicit, recorded `--ttl` choice.
- Replacing `change/<change_id>` branches, `github_issue`, or `prs` as the existing live-claim signals for product-repo work.

## Defaults to Confirm at Freeze

- Gate `later→next` as well as `next→now` (recommended: yes).
- Default TTL **2h** with renew below ~50% remaining and renewal covering `awaiting-operator` / `awaiting-ci` / `awaiting-review` states; `--ttl` for explicit longer leases; stealing an expired claim requires an operator Decision Card with the evidence bundle and any dependents.

## Done Looks Like

- Two machines racing to promote the same brief: exactly one succeeds; the other reports `claimed by <owner> until <timestamp>` and changes nothing.
- A `now` brief running longer than one TTL keeps its claim through heartbeat renews; a host that cannot verify its claim mutates and publishes nothing, and a non-holder cannot promote, park, or ship a claimed brief.
- A brief whose `depends_on` prerequisite is unshipped or claimed by another owner cannot be claimed; dependents unlock only when the prerequisite ships.
- A prerequisite stamped `shipped` while its declared PRs are still open does **not** unlock dependents — the claim gate reports it as pending publication.
- A host that stops renewing (crash, sleep past TTL) leaves an expired claim; another host takes over only through an operator card showing claim age, last renewal and `state`, branch tip and last commit time, declared PR/issue state, publication evidence, and dependents — and resumes from pushed state with re-established gate evidence.
- A lingering claim on an already-published brief never blocks dependents.
- `brief-ship` releases the claim; a claim ref surviving on a published brief is inert and any host may delete it, while a stale release cannot delete a newer claim.
- With the 2h default TTL, a host that stops renewing loses custody within hours and the brief becomes stealable through the evidence card; a longer lease requires an explicit, recorded `--ttl`.
- A brief in `now` without a live claim, or with a foreign claim, is reported as drift by `reconcile --online`; an expired claim is stealable only with an explicit operator override.
- Local `reconcile`/`doctor`/`overlap-check` remain offline by default; `node scripts/wiki-check.mjs` and the wiki test suite pass; canonical runtime, `packages/delivery-wiki-cli/`, docs, and spec delta stay synchronized.

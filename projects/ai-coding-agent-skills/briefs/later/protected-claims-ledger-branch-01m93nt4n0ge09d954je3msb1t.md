---
title: Change Brief — Protected Claims Ledger Branch for Server-Enforced Claim History
type: brief
project: ai-coding-agent-skills
slug: protected-claims-ledger-branch
change_id: protected-claims-ledger-branch-01m93nt4n0ge09d954je3msb1t
github_issue: null
prs: none
lane: later
status: brief
priority: 6
depends_on: git-native-brief-claim-leases-01m93fxrfkz8b1327ha68m41ck
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-overlap.mjs, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-wave.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, docs/delivery-operations.md, openspec/specs/delivery-wiki/spec.md, tests/delivery-operations.test.mjs, packages/delivery-wiki-cli/
scope_specs: delivery-wiki
updated: 2026-12-05
---

# Change Brief: Protected Claims Ledger Branch for Server-Enforced Claim History

## Goal

Give brief claims a storage primitive that the Git host can actually enforce: move claim records from per-change non-branch refs (`refs/claims/<change_id>`, where force-rewrite and deletion are unprotected — verified: a divergent force push to `refs/claims/*` is accepted even with `receive.denyNonFastForwards=true`, which protects `refs/heads/*` only) to an **append-only, branch-protected ledger branch** whose history cannot be rewritten or deleted. This closes the two gaps the claim-lease brief has to concede: undetectable history rewrites and the absence of any server-side policy.

## Scope

1. **Ledger layout:** a single `refs/heads/claims` branch on the canonical wiki remote holding one record file per claim event, e.g. `claims/<change_id>/<epoch>-<nonce>.json`, carrying the same payload fields as the per-change claim (`schema`, `policy_version`, `change_id`, `owner`, `nonce`, `claimed_at`, `renewed_at`, `expires_at`, `epoch`, `max_ttl`, `state`, `lane_at_claim`, `brief_sha256`, optional `revoked_by`). The **current claim** for a `<change_id>` is the highest-`epoch` record at the branch tip; absent records mean no claim.
2. **Append-only semantics:** acquire, renew, steal, revoke, release, and GC all become **appends** — release and GC append a terminal record instead of deleting a ref. Concurrent appends resolve by the server rejecting the non-fast-forward update on a branch, with a rebase-and-retry on the loser; delete-then-create and force-push are forbidden by policy and by client guard. Record immutability makes the checkpoint/history audit sound and makes a rewrite to a previously observed tip impossible.
3. **Protection as a verified prerequisite:** the change must record a hosted-host probe transcript proving that branch protection (no force-push, no deletion, and optionally restricted pushers) is configured for `claims` and actually rejects a force push and a deletion while accepting a fast-forward append. Protection must **not** require status checks, or appends would block on CI. If protection cannot be configured on the wiki remote, this brief stops at proposal with that blocker recorded — it must not ship an unprotected ledger and call it enforced.
4. **Migration from per-change refs:** import every existing `refs/claims/*` ref as a genesis record in one migration commit that records the source OID and the observed tip; only after a verified import may the per-change refs be deleted, and any later push to a per-change ref must be treated as inert and ignored by every gate. Migration must be idempotent and re-runnable.
5. **Read path and mirror:** gates and visibility commands read the ledger branch (one ref) instead of a ref namespace; the local mirror tracks that branch with per-entry coverage and observation timestamps, keeping the core brief's staleness bound, the authoritative-absence versus disappeared-ref disambiguation, and the `pending-unverifiable` fail-closed rule. Absence of a record at a freshly observed tip is authoritative absence (safe to acquire).
6. **Renewal coalescing and growth:** renewals append at most once per the core brief's minimum interval, and records are never rewritten or pruned; document the expected growth (a few hundred bytes per event, order of megabytes per year for a busy vault) and the retention decision (keep all records as the audit trail).
7. **Tests, spec delta & companion sync:** tests against a local bare remote **with branch protection emulated** (a `pre-receive` hook rejecting non-fast-forward and deletion on `refs/heads/claims`) plus a control run without it, covering concurrent append (exactly one winner), steal/revoke/release as appends, migration idempotency, inert legacy per-change refs, ledger-absent → pending, and the audit invariants (no rewritten record, foreign append detected). Also: `openspec/specs/delivery-wiki` delta, `docs/delivery-operations.md`, `SKILL.md`, `packages/delivery-wiki-cli/` and companions per `PROJECT.md` `parallel_companions`; companion wiki-repo scope (this wiki's `scripts/` copies and runbooks) stays outside `scope_paths`.

## Hard Invariants

- **No central daemon, lock server, database, or cloud service** — the ledger is a Git branch, not a service.
- **Append-only history:** no record is ever rewritten or deleted; release, revoke, and GC are appends.
- **No claim for verifiably published work**, **release is not publication**, **single mutable task authority** (OpenSpec `tasks.md`), **public-repo hygiene**, and **existing local CAS guards retained** — all inherited unchanged from [[git-native-brief-claim-leases-01m93fxrfkz8b1327ha68m41ck]].
- **Protection is verified, not assumed:** the shipped behaviour must be backed by a probe transcript on the actual host; an unprotected ledger must never be described as server-enforced.
- **Custody remains cooperative:** branch protection blocks rewrite and deletion, not a fast-forward append by a principal with push access; restricted pushers reduce but do not eliminate that.
- **Fail-closed everywhere:** unverifiable ledger state, an unreachable remote, or a stale mirror yields *pending*, never a clean verdict.

## Non-Goals

- Changing claim semantics, lease classes, the transition table, the error contract, or the dependency rules defined in the claim-lease brief.
- Adversarial prevention against a principal with push access, or fencing in-flight work.
- GitHub issue, assignee, label, comment, or Projects/kanban claims or boards.
- Rewriting or pruning ledger history for size.

## Prerequisites to Settle Before Freeze

- A disposable-host probe transcript: create `claims`, enable protection, verify force-push rejection, deletion rejection, fast-forward append acceptance, and a two-writer append race with exactly one winner.
- Confirmation that the wiki remote's settings allow a ruleset/branch protection on `claims`, and which operator authority configures it.
- An inventory of existing `refs/claims/*` refs at migration time (expected: none today).

## Done Looks Like

- Claims live as append-only records on a protected `claims` branch; a force push and a deletion are rejected by the host, and a fast-forward append is accepted — proven by a recorded probe transcript and by tests.
- Concurrent appends yield exactly one winner; steal, revoke, release, and GC are appends; no record is ever rewritten, and a foreign append is detected as `claim-lost`.
- Migration from per-change refs is idempotent, records source OIDs, and leaves legacy per-change refs inert and eventually deleted.
- Gates read the ledger branch with the core brief's staleness and fail-closed rules; absence at a fresh tip is authoritative absence.
- If protection cannot be configured on the wiki remote, the change stops at proposal with that blocker recorded rather than shipping an unprotected ledger.
- `node scripts/wiki-check.mjs` and the test suite pass; canonical runtime, `packages/delivery-wiki-cli/`, docs, wiki runbooks, and the `delivery-wiki` spec delta stay synchronized.

---
title: Claim-lease verification record (probes and independent reviews)
type: log-entry
date: 2026-12-05
project: ai-coding-agent-skills
summary: "Probe and review evidence for the claim-lease brief: non-branch refs unprotectable, live protected ledger verified, three independent reviews incorporated"
---

# Claim-lease verification record (probes and independent reviews)

- **2026-12-05** — Probe and review evidence for the claim-lease brief: non-branch refs unprotectable, live protected ledger verified, three independent reviews incorporated

## Scope of this record

Evidence gathered on 2026-12-05 for [[git-native-brief-claim-leases-01m93fxrfkz8b1327ha68m41ck]] (lane `next`). Raw reviewer outputs and probe logs were session artifacts; the decisive results are recorded here so implementation and later reviews do not re-derive them.

## Probe 1 — non-branch claim refs are unprotectable (disposable repos on github.com, as admin)

| Test | Result |
| --- | --- |
| Ruleset targeting `refs/claims/*` | HTTP 422 `Invalid target patterns: 'refs/claims/*'` |
| Create `refs/claims/probe-1` (create-only lease) | accepted |
| Fast-forward append | accepted |
| Force push (non-fast-forward) | **accepted** (`forced update`) |
| Delete | **accepted** (`[deleted]`) |
| Classic branch protection and rulesets on a **private** repo | HTTP 403 `Upgrade to GitHub Pro or make this repository public` |

## Probe 2 — protected ledger branch on the live wiki repo (public, as admin)

Branch `refs/heads/claims`; ruleset `claims-append-only` id `28829114`, target branch, enforcement active, rules `deletion` + `non_fast_forward`, `bypass_actors: []`, no required status checks and no pull-request requirement.

| Test | Result |
| --- | --- |
| Branch creation from `origin/main` (genesis `claims/README.md`, no claim records) | accepted `0289421` |
| Fast-forward append | accepted `0289421..3b21826` |
| Force push (non-fast-forward) | **rejected** `push declined due to repository rule violations` |
| Branch deletion | **rejected**, same reason |
| Two-writer append race from `3b21826` | exactly one winner `3b21826..f6e7d89`; loser `cannot lock ref 'refs/heads/claims': is at f6e7d89… but expected 3b21826…` |
| Admin enforcement | all tests run as repo admin; no bypass |
| Required checks | none configured; appends not blocked |

Post-state: `refs/heads/claims` at `f6e7d89` containing `claims/README.md` and the `claims/_probe/` verification artifacts; no claim records; `refs/claims/*` on that remote is empty. The branch cannot be deleted while the ruleset is active.

## Independent reviews incorporated

| Reviewer | Model | Mode | Verdict | Findings |
| --- | --- | --- | --- | --- |
| Claude Code | `claude-opus-5-5` | sealed tool-free packet (gateway blocked tool permissions) | REJECT | 3 Blocker / 8 Major / 9 Minor / 1 Nit |
| Codex CLI | `gpt-6.2-astra` (openai provider override) | read-only sandbox, repository-verified | REJECT | 6 Blocker / 7 Major |
| agy | `gemini-4-hydrogen-high` | read-only sandbox, repository-verified | A: REJECT, B: REJECT | 6 Blocker / 6 Major / 4 cross-brief |

Reviewed packet digests: claim-lease brief `00c28199…`, ledger brief `54a7f1c3…`, amended claim-lease brief `96b5b8eb…`.

## Verified repository facts (do not re-derive)

- Network git is blocked in the wiki runtime: `localGitEnv()` sets `GIT_NO_LAZY_FETCH=1` and `GIT_ALLOW_PROTOCOL=""` (`skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs:294-306`).
- Subcommands are a closed allowlist (`skills/delivery-operations/wiki-delivery-sync/scripts/lib.mjs:28`); `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-check.mjs:395-414` fails on undocumented `node scripts/wiki.mjs <subcmd>`.
- `--owner` is rejected outside `reconcile` (`skills/delivery-operations/wiki-delivery-sync/scripts/wiki.mjs:312`); `brief-new` omits `owner:` and allows `--lane now|next` (`…/scripts/wiki.mjs:459-471`); `…/scripts/wiki-wave-recap.mjs:129-143` emits `later` briefs without `owner:`.
- No brief in this vault declares `owner:` (87 files scanned under `projects/*/briefs/`).
- Frontmatter parsing is flat-scalar only (`…/scripts/lib.mjs:323-345`).
- Size budgets: `…/scripts/wiki.mjs` is 65,778 bytes against a 55,000-byte prose target; `openspec/specs/delivery-wiki/spec.md` is 38,851 bytes against a hard `<= 45000` assertion in `tests/delivery-preflight.test.mjs:25`.
- Local compare-and-swap guards exist on `brief-move` and `brief-ship` (`--expected-head`, `--upstream-ref`, `--expected-upstream`, `--expected-sha`).
- Non-wave `overlap-check` trusts all `briefs/shipped/` IDs without validating `status`, `shipped_date`, `shipped_commit`, or `receipt_sha256`, and wave mode never checks merged PRs, `stage`, or default-branch reachability (`…/scripts/wiki-overlap.mjs:88-113`).
- The shipped validator accepts `receipt_sha256: none` or 64-hex (`…/scripts/wiki-overlap.mjs:108`).
- This wiki's `scripts/` copies have diverged from the canonical skill scripts (local `doctor` pitfalls checks in `scripts/wiki.mjs`).
- `windows-herdr-test-agent-execution-01m8yc5n3frvvdy7ydxs1szwx0` (#217) is published: PRs #218 and #219 are merged and `5fdbdfa` is an ancestor of the product repository's `origin/main`; the shipped brief's `stage: pr-open` is stale.

## Not verified

- No hosted-host probe for remotes other than github.com, and no probe of org-level rulesets or restricted-pusher behaviour.
- Reviewer GitHub API lookups were unavailable during the reviews; #217 publication was verified through git ancestry instead.

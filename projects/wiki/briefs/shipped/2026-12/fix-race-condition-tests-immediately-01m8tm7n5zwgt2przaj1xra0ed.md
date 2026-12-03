---
title: Observation Brief — Fix Race-Condition Test Failures Immediately Instead of Retrying CI
type: brief
project: wiki
slug: fix-race-condition-tests-immediately
change_id: fix-race-condition-tests-immediately-01m8tm7n5zwgt2przaj1xra0ed
github_issue: null
lane: shipped
status: shipped
updated: 2026-12-02
shipped_date: 2026-12-02
shipped_commit: 425c692
receipt_sha256: 425c692
summary: "Promoted CI race-condition root-cause fix rule into runbooks/pitfalls.md (#35)"
---

# Observation Brief: Fix Race-Condition Test Failures Immediately

## Observed Friction (Wave 6 — `#164`, `#165`, PRs `#166`–`#170`, 2026-12-02)

- `tests/agy-implementer.test.mjs:272` (`an active agy worker excludes a second independent single-entry invocation`) failed repeatedly across PRs `#166`, `#167`, `#168`, and `#169` on slower GitHub Actions runners before being inspected.
- Root cause was a deterministic 1-line race condition in `implementer-runtime.mjs` `foreground()`: it checked `view.phase !== lastPhase || Date.now() - lastUpdate >= 15000` without tracking `lastSession`, so a first poll before Python flushed `init` suppressed milestone emission for 15s (exceeding the test's 12s timeout).
- Once fixed in PR `#170` (`3518a25`), both PR `#170` and archive PR `#169` passed `verify` on the very first run.

## Candidate Action (Awaiting Operator Promotion)

Promote into `runbooks/pitfalls.md`: when the same CI test fails twice (especially on a timeout/race), inspect its root cause immediately and fix the race rather than burning CI rerun roundtrips.

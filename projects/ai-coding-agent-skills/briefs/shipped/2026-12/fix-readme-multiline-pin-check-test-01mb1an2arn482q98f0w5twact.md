---
title: Change Brief — Fix check-candidate.test.mjs single-line README version-pin fragility
type: brief
project: ai-coding-agent-skills
slug: fix-readme-multiline-pin-check-test
change_id: fix-readme-multiline-pin-check-test-01mb1an2arn482q98f0w5twact
github_issue: "1222"
scope_paths: tests/check-candidate.test.mjs, scripts/check-candidate.mjs
scope_specs: none
lane: shipped
status: shipped
stage: merged
priority: 20
depends_on: none
prs: "1224"
next_action: "Archive #1222 after Wave-53 merges settle"
worktree_head: 2daf4802f621ce4a0f0a77c3eb64b54f42bf02c2
updated: 2026-12-29
shipped_date: 2026-12-29
shipped_commit: 345161559d83d800e76fa94f47de3cb829f04771
review_gates_required: none
receipt_sha256: none
summary: "Replaced fragile single-line README extraction in check-candidate.test.mjs with synthetic pins and multi-line coverage (PR #1224)"
---

# Change Brief: Fix check-candidate.test.mjs single-line README version-pin fragility

## Goal

Eliminate the fragile single-line `.find(line => line.includes("bundle is"))` fixture extraction in `tests/check-candidate.test.mjs:2241` that caused Wave-52 `4424805d` (`Publish skills` run `52557682793`) to fail on `main` when `README.md` wrapped `intent-driven-testing 1.0.0` onto a subsequent line even though `checkCandidate()` itself passed cleanly.

## Scope

- `tests/check-candidate.test.mjs` (extract version pins reliably across multi-line README sections or construct synthetic fixture pins explicitly without depending on single-line formatting in `README.md`)
- Check whether `.github/workflows/verify-skills.yml` docs classification (`README.md`) should run `tests/check-candidate.test.mjs` when `README.md` changes if any `check-candidate` test reads live `README.md` (optional only if measured runtime impact is negligible; removing the live single-line coupling is preferred).

## Hard Invariants

- Keep all `check-candidate` README headroom warning (`15,200 B`) and cap (`16,000 B`) assertions intact.
- Do not add wall-clock regression to Windows CI shards.

## Non-Goals

- Changing `README.md` byte limits or relaxing `check-candidate` version-pin validation.

## Done Looks Like

- Wrapping version pins across multiple lines in `README.md` no longer breaks `tests/check-candidate.test.mjs` (`"README headroom warns at 15200 UTF-8 bytes and fails only above 16000"`).
- `node --test tests/check-candidate.test.mjs` passes with an explicit multi-line README pin test case.

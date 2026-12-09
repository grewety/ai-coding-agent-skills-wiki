---
title: Change Brief — Wiki Main CI Host Parity and Online Test Speed
type: brief
project: wiki
slug: wiki-main-ci-host-parity-and-online-test-speed
change_id: wiki-main-ci-host-parity-and-online-test-speed-01m9ctccxgv762f3r6g9mqfyz5
github_issue: null
lane: shipped
status: shipped
stage: implementing
track: loop-improvement
priority: 98
depends_on: none
scope_paths: scripts/wiki.mjs, scripts/wiki-overlap.mjs, scripts/wiki.test.mjs
scope_specs: none
next_action: Driver implementing online test speed optimization and Wave 40-C host parity advisories
updated: 2026-12-09
shipped_date: 2026-12-09
shipped_commit: c00cbb5e8d36a0ace9754edf0505ae16845e7c45
receipt_sha256: none
summary: "Unified GitHub host validation across wiki.mjs and wiki-overlap.mjs, added enterprise origin URL parsing and mixed-host/missing-origin tests, and cut online reconcile test wall time 32.5s -> 17.0s."
---

# Change Brief: Wiki Main CI Host Parity and Online Test Speed

## Goal

Cut `scripts/wiki.test.mjs` wall time (currently 96s locally, with the single `online reconcile and doctor...` test taking 40.5s — 42% of the entire suite) and close all four Wave 40-C Claude Opus 5.5 R1 low advisories (`7f0861a2`):

1. **Speed up the 40.5s `online reconcile and doctor` test in `scripts/wiki.test.mjs`:**
   - Observed in Wave 40 dual-CWD runs: `online reconcile and doctor check each repository's latest completed main workflows and unpushed wiki main` ran in `40,520ms` out of `96,054ms` total, making dual-CWD local verification take 3m31s.
   - Refactor/split or parallelize independent mocked-`gh` sub-cases (and reuse shared fixture scaffolding where safe without introducing shared mutable state) so `scripts/wiki.test.mjs` runs significantly faster with zero loss of test coverage.

2. **Align allowed GitHub host validation across `scripts/wiki.mjs` and `scripts/wiki-overlap.mjs`:**
   - Close Wave 40-C Claude R1 Low #1: `mainHealthChecks` (`scripts/wiki.mjs:983`) passes any validated `repository_host` to `gh run list --repo <host>/<owner>/<name>`, while `verifyRemoteClaims` (`scripts/wiki-overlap.mjs:226`) only accepts `github.com` or `*.ghe.com`. Unify the host-validation helper/policy so both code paths agree on supported GitHub hosts (and degrade loudly on unsupported hosts).

3. **Support `*.ghe.com` / enterprise hosts in the wiki `origin` URL parser (`scripts/wiki.mjs`, `scripts/wiki.test.mjs`):**
   - Close Wave 40-C Claude R1 Low #2: extend the wiki `origin` remote parser to recognize `*.ghe.com` (and custom enterprise hosts consistent with product bindings) in HTTPS and SSH URLs rather than only `github.com`, passing `--repo <host>/<owner>/<name>` for non-`github.com` hosts while continuing to degrade loudly for non-GitHub remotes.

4. **Close test coverage advisories (`scripts/wiki.test.mjs`):**
   - Close Wave 40-C Claude R1 Low #3: add a mixed-host test where one project uses default `github.com` and another uses a custom host (confirming `github.com` keeps bare `owner/name`, custom host uses `<host>/<owner>/<name>`, and same `owner/name` on distinct hosts are not merged as duplicates).
   - Close Wave 40-C Claude R1 Low #4: assert the `unpushed_main` parity warning in the missing-origin test case (since `git remote remove origin` removes `refs/remotes/origin/main`).

## Problem Statement

Observed in Wave 40 dual-CWD testing and Claude Opus 5.5 R1 review (`7f0861a2`):
- A single online health test consumes 40.5s (42% of `wiki.test.mjs`).
- `scripts/wiki.mjs` and `scripts/wiki-overlap.mjs` disagree on supported custom GitHub hosts, the wiki `origin` parser only recognizes `github.com`, mixed-host deduplication is untested, and the missing-origin test omits asserting `unpushed_main`.

## Scope

1. Online test speed optimization + mixed-host & missing-origin assertions in `scripts/wiki.test.mjs` (using `canonicalTmp()` for all temp directories).
2. Unified GitHub host validation and enterprise `origin` URL parsing across `scripts/wiki.mjs` and `scripts/wiki-overlap.mjs`.

## Hard Invariants

- Offline `reconcile` and `doctor` remain 100% network-free with zero regressions.
- Every temp directory in `scripts/*.test.mjs` uses `realpathSync.native(tmpdir())` (`canonicalTmp()`).
- Full `node --test scripts/*.test.mjs` (both worktree CWD and external CWD) and `node scripts/wiki-check.mjs --strict` pass with 0 failures and 0 warnings.

## Non-Goals

- Modifying target product repositories (`ai-coding-agent-skills`), `briefs/**`, `scripts/session-rotation.mjs`, or `AGENTS.md`.

## Done Looks Like

- `scripts/wiki.test.mjs` runs measurably faster, all four Wave 40-C Claude R1 low advisories are resolved with unit tests, dual-CWD tests pass 100%, and `wiki-check --strict` passes with 0 warnings.

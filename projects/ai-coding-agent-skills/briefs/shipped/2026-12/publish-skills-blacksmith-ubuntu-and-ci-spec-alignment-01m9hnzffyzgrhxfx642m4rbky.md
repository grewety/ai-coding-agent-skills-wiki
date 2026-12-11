---
title: Change Brief — Run Publish Skills Build on Blacksmith Ubuntu and Align Benchmark Spec
type: brief
project: ai-coding-agent-skills
slug: publish-skills-blacksmith-ubuntu-and-ci-spec-alignment
change_id: publish-skills-blacksmith-ubuntu-and-ci-spec-alignment-01m9hnzffyzgrhxfx642m4rbky
github_issue: 560
lane: shipped
status: shipped
stage: merged
prs: "564, 566"
next_action: "Merged at 0aaae235; queued for batched Wave 71 archive PR"
worktree_head: 0aaae235949965b2b370b87113e32b02dbefd912
track: loop-improvement
priority: 95
depends_on: none
scope_paths: .github/workflows/publish-skills.yml, tests/ci-supply-chain.test.mjs, tests/publishing.test.mjs
scope_specs: ci-supply-chain
updated: 2026-12-11
shipped_date: 2026-12-11
shipped_commit: 0aaae235949965b2b370b87113e32b02dbefd912
receipt_sha256: none
summary: "Routed trusted main Publish skills build to blacksmith-4vcpu-ubuntu-2404 (cutting closeout build from ~3m30s to 1m42s-1m47s and total Publish skills from 4m17s to ~2m05s), kept workflow_dispatch exact-ref preflight and deploy on ubuntu-latest with explicit !cancelled() && needs.build.result == 'success', and aligned ci-supply-chain spec (Issue #560, PR #564 at 0aaae235, Archive PR #566 at 0f6b77ff)."
---

# Change Brief: Run Publish Skills Build on Blacksmith Ubuntu and Align Benchmark Spec

## Goal

Cut `Publish skills` `main` closeout wall time by ~2 minutes on every wave (`3m 30s` on GitHub-hosted `ubuntu-latest` -> `~1m 30s` on `blacksmith-4vcpu-ubuntu-2404`, matching `Verify skills`) and close the PR #557 Claude Opus 5.5 R1 low-severity spec-consistency note:

1. **Use `blacksmith-4vcpu-ubuntu-2404` for trusted `Publish skills` `build` runs in `.github/workflows/publish-skills.yml`:**
   - Select `blacksmith-4vcpu-ubuntu-2404` when `github.repository == 'grewety/ai-coding-agent-skills'` and `github.ref == 'refs/heads/main'` (automatic fail-closed fallback to `ubuntu-latest` for forks/non-owner repositories, e.g. `runs-on: ${{ github.repository == 'grewety/ai-coding-agent-skills' && github.ref == 'refs/heads/main' && 'blacksmith-4vcpu-ubuntu-2404' || 'ubuntu-latest' }}`).
   - Keep the lightweight `deploy` job (`10s`, `pages: write`, `id-token: write`) on `ubuntu-latest` so privileged Pages deployment stays strictly on GitHub-hosted infrastructure.
   - Preserve every trust-boundary hardening from PR #557 (#354): `if: github.ref == 'refs/heads/main'`, `test "$GITHUB_REF" = refs/heads/main`, exact-SHA checkout, `persist-credentials: false`, `package-manager-cache: false`, symlink/hard-link rejection in `dist`, and exact build-job artifact selection.
2. **Update tests and align `openspec/specs/ci-supply-chain/spec.md`:**
   - Update `tests/ci-supply-chain.test.mjs` and `tests/publishing.test.mjs` to assert the fork-safe `build` runner expression (trusted owner `main` -> `blacksmith-4vcpu-ubuntu-2404`, non-owner fallback -> `ubuntu-latest`) and GitHub-hosted `deploy`.
   - Author OpenSpec change artifacts under `openspec/changes/publish-skills-blacksmith-ubuntu-and-ci-spec-alignment-01m9hnzffyzgrhxfx642m4rbky/` with delta spec `specs/ci-supply-chain/spec.md`:
     - Document the fail-closed `Publish skills` runner selection (Blacksmith Ubuntu for trusted owner `main` build, `ubuntu-latest` fallback and `deploy`).
     - Close the PR #557 Claude Opus 5.5 R1 review note by adding the `MODIFIED` qualifier on `Isolate manual CI runner benchmarks` scenario `An operator selects a provider and workload` so it explicitly reflects the upstream-`main` ref constraint for managed providers alongside `Restrict managed benchmark dispatches`.

## Scope

1. `.github/workflows/publish-skills.yml`
2. `tests/ci-supply-chain.test.mjs`
3. `tests/publishing.test.mjs`
4. OpenSpec change artifacts (`specs/ci-supply-chain/spec.md`)

## Hard Invariants

- Non-owner repositories and non-`main` refs MUST NEVER execute `Publish skills` `build` on paid Blacksmith runners; `deploy` MUST remain on `ubuntu-latest`.
- Preserve all full 40-char SHA pins, `persist-credentials: false`, `package-manager-cache: false`, and PR #557 trust-boundary guards.
- Do NOT create any new `tests/*.test.mjs` file (preserve the 75-file inventory).
- Do NOT touch `scripts/**`, `skills/**`, `tests/test-shard.test.mjs`, `tests/check-candidate.test.mjs`, or `.github/workflows/{ci,ci-runner-benchmark,release}.yml` (100% file-disjoint for 3-Driver parallel Wave 71).

## Done Looks Like

- `node --test tests/ci-supply-chain.test.mjs tests/publishing.test.mjs tests/workflow-hardening.test.mjs tests/openspec-metadata.test.mjs tests/openspec-references.test.mjs`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`, `npm run build`, and `npm run check:candidate -- --base origin/main --json` pass with zero warnings.
- Post-merge `Publish skills` on `main` runs `build` on `blacksmith-4vcpu-ubuntu-2404` and deploys live Pages with 189/189 byte parity.

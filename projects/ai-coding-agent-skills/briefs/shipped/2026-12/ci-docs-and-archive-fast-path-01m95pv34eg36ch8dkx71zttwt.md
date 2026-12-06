---
title: Change Brief — CI Fast Path for OpenSpec Archive and Docs-Only PRs
type: brief
project: ai-coding-agent-skills
slug: ci-docs-and-archive-fast-path
change_id: ci-docs-and-archive-fast-path-01m95pv34eg36ch8dkx71zttwt
github_issue: 242
lane: shipped
status: shipped
stage: pr-open
prs: "244, 245"
worktree_head: 20e237b
next_action: Monitoring PR #244 (3-OS CI + Aikido) after local claude-opus-5-5 PASS (0 findings) -> merge first before Wave 7B archive
priority: 10
depends_on: none
scope_paths: .github/workflows/ci.yml, .github/AGENTS.md, tests/ci-supply-chain.test.mjs
scope_specs: ci-supply-chain
updated: 2026-12-06
shipped_date: 2026-12-06
shipped_commit: 79b9110
receipt_sha256: bf6316a
summary: "Shipped fail-closed docs/archive CI fast path in .github/workflows/ci.yml (PR #244 bf6316a, archive PR #245 79b9110): live archive PR #245 verified end-to-end in ~24s (classify 6s + Verify documentation and OpenSpec 14s + verify 4s vs ~25m44s previously, 64x faster) while preserving full 3-OS matrix on code/workflow PRs and all pushes to main."
---

# Change Brief: CI Fast Path for OpenSpec Archive and Docs-Only PRs

## Goal

Cut GitHub Actions verification wall time for OpenSpec archive/closure PRs and
pure documentation/spec PRs from ~20–30 minutes (full 3-OS native fixture
matrix) down to ~1–2 minutes by introducing a deterministic path-classified fast
path in `.github/workflows/ci.yml` while keeping the required `verify` check and
full 3-OS matrix unchanged for all code, test, skill, script, and workflow
changes.

## Scope

- `.github/workflows/ci.yml` — fail-closed path classifier job (`classify`) on
  pull requests (push-to-`main` always runs the full 3-OS matrix) that selects
  a fast Ubuntu validation job ONLY when every changed path strictly matches an
  explicit allowlist (`openspec/**`, `docs/**`, `README.md`, `AGENTS.md`,
  `.github/AGENTS.md`), running `openspec validate --all --strict`,
  `npm run validate:openspec -- --require-issue`, targeted offline suites
  (`openspec-metadata`, `openspec-references`, `documentation`,
  `ci-supply-chain`), and `npm run build`. Any other file or classifier error
  falls through to the full 3-OS matrix.
- `.github/AGENTS.md` — document the fail-closed docs/archive fast-path contract
  and `push` to `main` full-matrix guarantee.
- `tests/ci-supply-chain.test.mjs` — offline assertions covering action SHA
  pins, read-only permissions, fail-closed classification, required `verify`
  aggregation, and full-matrix preservation on `main` pushes.

## Hard Invariants

- Required branch-protection context `verify` MUST still succeed ONLY after all
  applicable verification jobs pass (never skipped silently).
- Any touch to `skills/**`, `scripts/**`, `tests/**`, `.github/workflows/**`,
  `package*.json`, or any non-allowlisted path MUST run the full 3-OS
  (`ubuntu-latest`, `macos-latest`, `windows-latest`) `npm test` + `npm run build`
  matrix.
- Every `push` to `main` MUST always run the full 3-OS matrix.
- Workflow permissions remain `contents: read` with full 40-char SHA-pinned
  third-party actions and `persist-credentials: false`.

## Non-Goals

- Skipping or reducing the `npm test` assertion inventory on code changes.
- Weakening `verify` branch protection or changing runner providers.

## Done Looks Like

- Observed archive/docs-only PR verification drops from ~20–30 min to < 2 min
  with required `verify` green, while any code/workflow PR and every `main` push
  runs the full 3-OS matrix unchanged.
- `tests/ci-supply-chain.test.mjs`, full `npm test`, `npm run build`, and
  OpenSpec validators pass across all 3 OSes.

---
title: Change Brief — Raise OpenSpec readiness probe timeout and surface timeout diagnostics
type: brief
project: ai-coding-agent-skills
slug: openspec-probe-timeout-and-diagnostics
change_id: openspec-probe-timeout-and-diagnostics-01maqjp5jaxpj1fhxf28ga01x7
github_issue: "1036"
lane: shipped
status: shipped
stage: finish-ready
track: loop-improvement
priority: 20
depends_on: none
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs, tests/delivery-operations-supervisor.test.mjs
prs: "1037, 1038"
next_action: Awaiting Decision Card C finish publication authority for issue 1036 (f6cb0755 verified with 0 in-scope findings from Opus 5.6 R1 and Neon R1 and 0 SAST findings)
worktree_head: f6cb075572c1497963900649ad52b329dc8841fc
updated: 2026-12-26
shipped_date: 2026-12-26
shipped_commit: 6f36e12b028c597550438d627df2993b75054598
review_gates_required: none
receipt_sha256: none
summary: "Raise offline OpenSpec JSON readiness probe timeout to 15000 ms, retain 3000 ms for discovery/online checks, and report safe ETIMEDOUT diagnostics (wiki-delivery-sync 1.37.2)"
---

# Change Brief: Raise OpenSpec readiness probe timeout and surface timeout diagnostics

## Goal

Prevent `wiki.mjs doctor`, `env-probe`, and `wave-plan --readiness-lint` from false-failing healthy OpenSpec 2.4.2+ checkouts on slower filesystems (such as WSL2 `/mnt/c` 9p mounts or antivirus-scanned Windows checkouts) where `openspec update --dry-run --json` takes slightly over 3 seconds, and surface explicit timeout diagnostics whenever a readiness probe actually times out instead of collapsing it into a generic update-plan failure.

## Verified Findings

Observed live on WSL2 Linux with native npm `@fission-ai/openspec@2.4.2` against a checkout mounted under `/mnt/c`:

1. **Hardcoded `3000ms` child timeout kills healthy `openspec update --dry-run --json` probes:**
   - `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs` sets a single `const timeout = 3000` (3,000 ms) for all `spawnSync` invocations inside `probeContext()`.
   - Running `OPENSPEC_NO_UPDATE_CHECK=1 openspec update --dry-run --json` directly on `/mnt/c` completes cleanly in `3.05s–3.10s` (`user ~0.55s`, `sys ~0.38s`, rest filesystem I/O wait) with `changes: []`, `failures: []`, and only the accepted `legacy-artifacts` Windsurf routes.
   - Because `spawnSync` aborts at `3000ms` (`ETIMEDOUT`), `json(["update", "--dry-run", "--json"], cwd)` evaluates to `false`, causing `supervisorReadiness()` to fail even though re-running `supervisorReadiness()` with a `15000ms` timeout returns `{ status: "ok", message: "OpenSpec npm 2.4.2, requires 2.4.2+, skills verified" }`.
2. **Opaque timeout failure message hides root cause:**
   - When `openspec update --dry-run --json` times out, `supervisorReadiness()` drops `result.error` (`ETIMEDOUT`) and reports `OpenSpec: npm 2.4.2, requires 2.4.2+. Review openspec update --dry-run --json`—indistinguishable from an unaccepted skill-update prompt or malformed JSON output.

## Scope

### 1. Dedicated OpenSpec readiness probe timeout & `ETIMEDOUT` diagnostics (`skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs`)
- Keep the fast `3000ms` default timeout for lightweight `--version` / tool-discovery probes, while using a dedicated higher timeout (e.g. `15000ms`, preserving `options.timeout` override for tests) for heavier OpenSpec runtime readiness commands invoked by `openSpecCommand` (`openspec version --json`, `openspec config list --json`, `openspec workset list --json`, and `openspec update --dry-run --json`).
- Distinguish `ETIMEDOUT` in `supervisorReadiness()` (and `openSpecRecord()` where applicable) so an actual probe timeout fails closed with an explicit diagnostic naming the timed-out OpenSpec check and timeout budget, rather than misreporting it as a generic `Review openspec update --dry-run --json` plan failure.
- Preserve all fail-closed checks on non-zero exit status, invalid JSON, workset conflicts, `asks: true` (outside the verified 2.4.2 Windsurf-route-only `legacy-artifacts` case), and local/global skill changes.

### 2. Tests (`tests/delivery-operations-supervisor.test.mjs`)
- Add unit tests verifying that OpenSpec readiness commands receive the higher runtime probe timeout (`>= 15000ms`) while generic non-OpenSpec tool `--version` discovery probes keep the fast `3000ms` timeout.
- Add unit tests verifying that an `ETIMEDOUT` result from `openspec update --dry-run --json` (and `config`/`workset` inspection) fails closed with an explicit timeout diagnostic.
- Keep all existing `supervisorReadiness()`, `onlyRoutes()`, and `verifyWorksets()` tests passing without regression.

## Hard Invariants

- Never relax `onlyRoutes()`, `verifyWorksets()`, `asks: true` rejection, `skillsScope`, or any fail-closed OpenSpec 2.4.2 admission guard.
- Keep `OPENSPEC_NO_UPDATE_CHECK=1`, `shell: false`, `windowsHide: true`, and sanitized child environment variables unchanged.
- Keep zero machine-local paths, usernames, or host-specific assumptions in tracked code or tests.

## Non-Goals

- Bypassing `openspec update --dry-run --json` or modifying OpenSpec CLI behavior itself.
- Changing unrelated `wiki-env-probe.mjs` JSON output schemas.

## Done Looks Like

- `supervisorReadiness()`, `wiki.mjs doctor`, and `wiki.mjs wave-plan --project ai-coding-agent-skills --readiness-lint --json` pass cleanly on slower filesystems (including WSL2 `/mnt/c` checkouts) once shipped and runtime-upgraded (`OpenSpec npm 2.4.2, requires 2.4.2+, skills verified`), with zero false `3000ms` timeout failures.
- Genuine OpenSpec probe timeouts fail closed with a clear timeout diagnostic rather than a misleading update-plan error.
- Targeted unit tests (`node --test tests/delivery-operations-supervisor.test.mjs`), `npm run check:candidate`, and `npm run build` pass cleanly.

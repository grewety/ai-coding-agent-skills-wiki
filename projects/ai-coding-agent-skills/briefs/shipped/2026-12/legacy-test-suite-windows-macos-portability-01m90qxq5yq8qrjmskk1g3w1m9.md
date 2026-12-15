---
title: Change Brief — Full Legacy Test-Suite Windows and macOS Portability
type: brief
project: ai-coding-agent-skills
slug: legacy-test-suite-windows-macos-portability
change_id: legacy-test-suite-windows-macos-portability-01m90qxq5yq8qrjmskk1g3w1m9
github_issue: 216
prs: "#220, #221"
lane: shipped
status: shipped
stage: archiving
worktree_head: 5264885
next_action: "Watch Archive PR #221 3-OS CI, squash-merge (closes #216), install:local --update, brief-ship, Wave 3 wave-recap + pitfalls pruning, launch parallel Wave 4 (4A + 4B)"
priority: 7
depends_on: cross-os-reliability-and-parallel-multi-operator-git-01m8y9jkqq5ex031d0gff059ed, ci-efficiency-and-security-scanner-reliability-01m92hftve4qtptd0c239q9d3n, delivery-speed-ci-and-review-reliability-01m92f85zz6rpfzeq1rfh8yb6g, herdr-windows-powershell-support-01m8y5q7s0gnf7ytnebb7s1qn1, upgrade-openspec-2-3-prerequisites-01m8yfr4tw952dynqesd0byapg
scope_paths: .github/workflows/ci.yml, .github/AGENTS.md, skills/software-development/openspec-delivery, skills/autonomous-ai-agents/autonomous-implementation-review, skills/software-development/AGENTS.md, skills/autonomous-ai-agents/AGENTS.md, openspec/specs/native-delivery-portability/spec.md, .claude-plugin/marketplace.json, README.md, AGENTS.md, docs/openspec-installation.md, docs/claude-installation.md, docs/claude-reviewer.md, docs/worker-runtime.md, docs/openspec-workflow.md, tests/agent-setup.test.mjs, tests/agy-implementer-fixture.mjs, tests/agy-implementer.test.mjs, tests/approach-convergence.test.mjs, tests/bounded-worker.test.mjs, tests/change-guard.test.mjs, tests/ci-supply-chain.test.mjs, tests/claude-packaging.test.mjs, tests/delivery-preflight.test.mjs, tests/delivery-runtime-fixtures.mjs, tests/delivery-runtime-setup.mjs, tests/delivery-runtime.test.mjs, tests/delivery-status.test.mjs, tests/direct-edit-custody-fixtures.mjs, tests/documentation.test.mjs, tests/evidence-retention.test.mjs, tests/executable-specs-and-tdd.test.mjs, tests/external-verification.test.mjs, tests/fixture-durations.json, tests/fixture-shards.json, tests/gate-capture.test.mjs, tests/generator-safety.test.mjs, tests/git-environment.test.mjs, tests/git-fixture-template.mjs, tests/herdr-lifecycle-watch.test.mjs, tests/herdr-pane-state.test.mjs, tests/implementer-claims.test.mjs, tests/implementer-observations.test.mjs, tests/implementer-runtime-fixtures.mjs, tests/implementer-runtime.test.mjs, tests/implementer-sandbox.test.mjs, tests/intent-driven-adr.test.mjs, tests/item55-finish-credits.test.mjs, tests/item55-pr-fix-lineage.test.mjs, tests/item55-review-concurrency.test.mjs, tests/local-profile-installation.test.mjs, tests/local-update-integration.mjs, tests/low-touch-delivery.test.mjs, tests/low-touch-review.test.mjs, tests/native-installation.test.mjs, tests/openspec-cli-compatibility.mjs, tests/openspec-cli-lifecycle.mjs, tests/openspec-delivery.test.mjs, tests/openspec-integration.test.mjs, tests/openspec-metadata.test.mjs, tests/openspec-naming.test.mjs, tests/openspec-orchestration-core.test.mjs, tests/openspec-policy.test.mjs, tests/openspec-references.test.mjs, tests/openspec-routing.test.mjs, tests/openspec-worker-continuation.test.mjs, tests/openspec-workspace.test.mjs, tests/operator-workflow.test.mjs, tests/orca-environment-support.test.mjs, tests/orchestration-corrections.test.mjs, tests/pages-parity.test.mjs, tests/planning-boundary.test.mjs, tests/pr-watch.test.mjs, tests/protected-finish.test.mjs, tests/publishing.test.mjs, tests/release-notes.test.mjs, tests/review-candidate.test.mjs, tests/review-command-fixture.mjs, tests/review-direct-fixture.mjs, tests/review-direct-windows-fixture.cs, tests/review-direct.test.mjs, tests/review-git-safety.test.mjs, tests/review-incremental.test.mjs, tests/run-implementer.test.mjs, tests/security_scan_test.py, tests/skills.test.mjs, tests/terminal-adapters.test.mjs, tests/test-shards.mjs, tests/well-known-skills.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/worker-handoff.test.mjs, tests/workflow-hardening.test.mjs, tests/xdg-records.test.mjs
scope_specs: native-delivery-portability
updated: 2026-12-06
shipped_date: 2026-12-06
shipped_commit: c980ba2
receipt_sha256: none
summary: "Full 946-test suite now passes natively across ubuntu-latest, macos-latest, and windows-latest in GitHub Actions CI"
---

# Change Brief: Full Legacy Test-Suite Windows and macOS Portability

## Goal

Eliminate the remaining pre-existing Linux/POSIX-only assumptions in legacy `openspec-delivery`, `autonomous-implementation-review`, and test fixture suites so the **complete** `npm test` suite (not only `--portable`) runs green across `ubuntu-latest`, `macos-latest`, and `windows-latest` in GitHub Actions CI.

## Empirical Baseline (Observed on PR #195 Live 3-OS Runners, 2026-12-04)

Running the full test suite on `macos-latest` and `windows-latest` during [[cross-os-reliability-and-parallel-multi-operator-git-01m8y9jkqq5ex031d0gff059ed]] (#194) identified the exact remaining legacy portability gaps outside Wave 1's scope:

1. **`macos-latest` (1 pre-existing failure out of 618 observed tests):**
   - `tests/low-touch-delivery.test.mjs:751` (`candidate export includes custom artifacts and omits reserved vault preimages and postimages`): `resolveInstalledExecutable("python3")` in `agent-discovery.mjs` failed with `Trusted native executable unavailable for python3` on GitHub's `macos-latest` runner.
2. **`windows-latest` (136 pre-existing legacy failures across out-of-scope modules):**
   - **Leading-`/` canonical repository-root checks (`34x`):** `finish-closeout`, `intent-driven-adr`, and legacy `openspec-delivery` helpers reject Windows drive-letter paths with `Expected an absolute canonical repository-root path`.
   - **Hardcoded `/usr/bin/git` (`20x`):** Legacy `low-touch-delivery.test.mjs` / `review-inputs.mjs` fixtures spawn `/usr/bin/git` directly instead of resolving `git` portably on `win32`.
   - **Windows `tmpdir` NTFS ACL `privatePath()` rejections (`22x`):** Legacy tests (`agent-setup.test.mjs`, `low-touch-review.test.mjs`, `implementer-sandbox.test.mjs`, `delivery-runtime.test.mjs`, `xdg-records.test.mjs`) create synthetic scratch directories under `os.tmpdir()` without owner-private NTFS ACLs, triggering `Expected a private host-owned review ledger directory`, `Setup requires an existing private, user-owned host directory`, and `Operator records must be owner-private`.
   - **POSIX directory `fsync` (`5x`):** Legacy `openspec-delivery` / `autonomous-implementation-review` scripts call directory `fsync` without a `win32` branch (`EPERM: operation not permitted, fsync`).
   - **POSIX-only absolute path / `tar` / shell-stub helpers (`~55x`):** `terminal-adapters.mjs` (`Unsafe absolute path` on Windows drive letters, reached by `tests/documentation.test.mjs:385`), `tests/publishing.test.mjs:15` (GNU `tar -cf C:\...` needs `--force-local` or POSIX path), `tests/git-environment.test.mjs` (`Ambiguous Git environment aliases: PATH`), `tests/gate-capture.test.mjs`, and `tests/implementer-*.test.mjs`.
3. **Wave 1 Friction Mining Findings (`wave-2026-12-05-w1`, observed live on Windows across `#197`–`#200`):**
   - **Windows PowerShell 5.1 `Get-Acl` 260-char path ceiling & `%TEMP%` custody (`agent-configuration.mjs`):** `windowsAclScript` throws `GetAcl_PathNotFound` on review export paths exceeding 260 characters (`approach-export/files/plan/openspec/changes/...`) unless extended-path `\\?\` prefixes are applied, and Windows default `%TEMP%` fails `privatePath()` during native CLI help probes without an owner-private disposable temp dir.
   - **Recovery retry round-cap bug (`review-spend.mjs:418`):** `entry.recovery` retries after malformed receipts are counted against `maxRounds` (missing `!entry.recovery` filter unlike line 422), prematurely exhausting round caps.
   - **Non-Git export attachment citation-carryover failure (`review-candidate.mjs`):** Round 1 reviewer citations referencing generated non-Git export files (`review-context.json:1`, `context/review-gate-summary.json`) fail Round 2 carryover because carryover requires `git show <head>:<path>` (observed across `#197`, `#199`, and `#200`).
   - **Hardcoded Python security test count:** `npm run test:security` baseline verification assumes 3 Python tests and rejects expanded `tests/security_scan_test.py` captures (5 tests after `#197`).

## Scope

1. Fix `agent-discovery.mjs` / `review-direct-fixture.mjs` so `python3` discovery works cleanly on `macos-latest` runners without weakening executable trust checks.
2. Replace POSIX-only leading-`/` path checks, hardcoded `/usr/bin/git` spawns, and unguarded POSIX directory `fsync` calls across `openspec-delivery` and `autonomous-implementation-review` with portable `path.isAbsolute()` / `win32`-aware custody helpers while preserving fail-closed symlink/junction and containment invariants.
3. Add a deterministic Windows owner-private scratch-directory helper for test fixtures (using explicit NTFS owner-only ACLs or portable fixture overrides where appropriate) so `privatePath()` custody tests exercise real Windows permissions instead of failing on inherited `TEMP` ACLs.
4. Fix `tests/publishing.test.mjs` (`tar --force-local` / portable archive path) and `tests/git-environment.test.mjs` case-insensitive Windows `PATH`/`Path` handling, and keep `openspec-delivery` / `autonomous-implementation-review` shared modules byte-identical and within Hermes 50-file limits.
5. Fold in the four empirical Wave 1 reliability fixes: (a) `\\?\` extended-path support in `agent-configuration.mjs` `windowsAclScript` plus owner-private disposable temp directory creation on Windows, (b) `!entry.recovery` exclusion in `review-spend.mjs:418` so malformed-receipt recovery retries do not consume `maxRounds`, (c) excluding non-Git generated review-export attachments (`review-context.json`, `context/review-gate-summary.json`) from Git-blob citation-carryover lookups in `review-candidate.mjs`, and (d) updating security-test baseline assertions to accept `>= 3` passing `tests/security_scan_test.py` tests.
6. Expand `.github/workflows/ci.yml` so `macos-latest` and `windows-latest` graduate from `--portable` to the complete `npm test` suite (skipping only genuinely Linux-kernel-only tests such as `/proc/self/fd` or Linux subreaper probes with explicit platform skip reasons), and update `.github/AGENTS.md` and synchronized mechanical companions.

## Hard Invariants

- **Zero weakening of security or custody guards:** `privatePath()`, symlink/junction refusal, executable trust verification, and review containment remain fail-closed on Linux, macOS, and Windows.
- **50-file Hermes package cap & byte-identity:** Shared scripts between `openspec-delivery` and `autonomous-implementation-review` stay byte-identical and both packages remain `<= 50` files with `addedFindings: 0` under Hermes `skills-guard`.
- **Fast CI runtimes:** Keep all three OS matrix jobs comfortably under `timeout-minutes: 20` using bounded parallel fixture execution.

## Non-Goals

- Running live paid LLM CLI calls or requiring Linux kernel features (`/proc/self/fd`, `PR_SET_CHILD_SUBREAPER`) on Windows/macOS runners.
- Replacing Orca or Herdr runtime adapters (tracked in [[windows-orca-adapter-and-live-verification-01m8y72ya7g5ej3t28ar4dshby]] and [[herdr-windows-powershell-support-01m8y5q7s0gnf7ytnebb7s1qn1]]).

## Done Looks Like

- `.github/workflows/ci.yml` runs the complete test inventory on `ubuntu-latest`, `macos-latest`, and `windows-latest` with zero unexpected failures and all three jobs + aggregate `verify` green under `timeout-minutes: 20`.
- All repository gates (`npm test`, `npm run build`, `openspec validate --all --strict`, `npm run validate:openspec -- --require-issue`) pass with zero new Hermes `skills-guard` or Opengrep SAST findings.

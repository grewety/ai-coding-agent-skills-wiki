---
title: Change Brief — Recognize benign orca-status PreToolUse wrapper in inspectAgyHook
type: brief
project: ai-coding-agent-skills
slug: agy-orca-status-pretooluse-hook-recognition
change_id: agy-orca-status-pretooluse-hook-recognition-01mb72b6119d9t92p6m7rhmswe
github_issue: null
scope_paths: scripts/readonly-review-env.mjs, tests/run-readonly-review.test.mjs, docs/claude-reviewer.md, openspec/specs/worktree-readonly-review/spec.md, skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs, skills/delivery-operations/wiki-delivery-sync/references/local-environment-onboarding.md, tests/delivery-operations-fixture.mjs, openspec/specs/delivery-wiki-readiness/spec.md, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/AGENTS.md, CHANGELOG.md, README.md, AGENTS.md, docs/environment-preparation.md, .claude-plugin/marketplace.json, docs/claude-installation.md, docs/delivery-operations.md, docs/openspec-installation.md, docs/openspec-workflow.md, packages/delivery-wiki-cli/package.json, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/wiki-bootstrap-installers.test.mjs, tests/wiki-oss-pr-lifecycle.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs
scope_specs: delivery-wiki-readiness, worktree-readonly-review
lane: later
status: brief
stage: brief
priority: 4
depends_on: none
prs: []
next_action: "Verify the complete hook against a trusted release and obtain dual-model review before promotion. Sequence with vault isolation (#1300) because the probe tests overlap."
worktree_head: null
updated: 2027-01-01
---

# Change Brief: Recognize benign orca-status PreToolUse wrapper in inspectAgyHook

## Goal

Teach `inspectAgyHook` in `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs` to safely recognize Orca's installed `orca-status` `PreToolUse` wrapper (`/bin/sh -c '... ~/.orca/agent-hooks/antigravity-hook.sh ...'` with `{"decision":"allow"}` fallback) so unattended `agy` Supervisor rotations (`session-rotation.mjs` + `env-probe`) do not fail closed with `unverified_pretooluse_hook` on hosts where Orca's status hook is present.

## Scope

- `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-env-probe-host.mjs` and the existing AgY readiness fixtures in `tests/delivery-operations-fixture.mjs` and `tests/delivery-operations-env-probe.test.mjs`.
- Reconcile the narrow exception with the existing static inspection requirement in `delivery-wiki-readiness` and the local environment onboarding guide. Keep version, packaging, installation and documentation changes confined to the mechanical companions in `scope_paths`.
- Apply the same recognition rules to host-authenticated read-only reviews in `scripts/readonly-review-env.mjs`. Wave 64 reproduced the rejection in both the wiki probe and `prepareHostAgy` before launch. The `worktree-readonly-review` contract requires parity. Exercise both entry points with shared fixtures, including both Windows homes, and update the reviewer guide.

## Hard Invariants

- **Never loosen `-c` generally:** Arbitrary `sh -c` / `bash -c` / dynamic shell commands MUST continue failing closed (`unverified_pretooluse_hook`), and any `"decision":"ask"` / `"force_ask"` literal or return arm MUST continue returning `blocking_pretooluse_hook`.
- Recognize only the exact reviewed Orca wrapper and its canonical in-home script. Preserve the existing `agyBytes` checks for file identity, size, links and containment. Validate the entire script against an independently verified release. The installed hook continues with status reporting after its `PreToolUse` case prints `allow`. A match on that case alone cannot prove the rest of the script is safe. Hold on unknown versions or changes anywhere in the file, including after the case. Never derive trust from the local installation alone.
- Never commit machine-local usernames or absolute paths in fixtures or tracked files.

## Non-Goals

- Weakening `harmlessScript` into an arbitrary multi-statement shell parser, executing hook scripts at probe time, or disabling `agyReadiness` checks.

## Done Looks Like

- `agyReadiness()` reports `status: "ready"` (`zeroTouchReady: true`) on otherwise eligible hosts carrying the verified release of Orca's unmodified `orca-status` `hooks.json` + `antigravity-hook.sh`, while tampered wrappers, tampered hook scripts, arbitrary `-c` commands, and `"ask"` / `"force_ask"` hooks remain blocked/indeterminate in `tests/delivery-operations-env-probe.test.mjs`.
- Regression tests cover an unchanged allow case followed by a modified suffix, an unverified script version, unsafe paths and coexisting blockers. Verify the probe never executes the wrapper or script.
- `npm test`, `npm run build`, and candidate checks pass cleanly.

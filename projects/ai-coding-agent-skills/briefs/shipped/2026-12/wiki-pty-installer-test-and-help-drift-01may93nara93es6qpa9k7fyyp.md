---
title: "Change Brief — Fix PTY installer test hang, align wiki-help Later-only text, and restore delivery-operations AGENTS.md headroom"
type: brief
project: ai-coding-agent-skills
slug: wiki-pty-installer-test-and-help-drift
change_id: wiki-pty-installer-test-and-help-drift-01may93nara93es6qpa9k7fyyp
github_issue: 1143
scope_paths: skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs, skills/delivery-operations/wiki-delivery-sync/SKILL.md, skills/delivery-operations/wiki-delivery-sync/references/runtime-provenance.md, skills/delivery-operations/wiki-delivery-sync/scripts/scaffold.mjs, skills/delivery-operations/AGENTS.md, packages/delivery-wiki-cli/package.json, tests/wiki-bootstrap-installers.test.mjs, tests/delivery-operations.test.mjs, tests/delivery-operations-env-probe.test.mjs, tests/delivery-operations-portfolio.test.mjs, tests/delivery-operations-wave-train.mjs, tests/claude-packaging.test.mjs, tests/well-known-skills.test.mjs, tests/release-notes.test.mjs, tests/documentation.test.mjs, .claude-plugin/marketplace.json, CHANGELOG.md, README.md, AGENTS.md, docs/claude-installation.md, docs/delivery-operations.md, docs/environment-preparation.md, docs/openspec-workflow.md
scope_specs: none
lane: shipped
status: shipped
stage: shipped
track: loop-improvement
priority: 8
depends_on: none
prs: "1145, 1146"
next_action: none
worktree_head: e50f6d74dbd9dbd01078f10669b296cccdacc911
updated: 2026-12-28
shipped_date: 2026-12-28
shipped_commit: 51a87c2505aa6d55b0f15c652a7b017efa4ffa61
review_gates_required: none
receipt_sha256: none
summary: Detached non-TTY installer confirmation check from controlling terminal, aligned wiki-help issue-intake Later-only Ready wording with nested regression test, and restored 1,114 B cumulative headroom in skills/delivery-operations/AGENTS.md (PR 1145, 1146; wiki-delivery-sync and @grewety/delivery-wiki 1.39.17 in delivery-operations 1.49.25)
---

# Change Brief: Fix PTY installer test hang, align `wiki-help` Later-only text, and restore `delivery-operations` `AGENTS.md` headroom

## Goal

Close three concrete Wave-38 friction and headroom issues observed during PR `#1141` verification and review:

1. **Fix PTY `/dev/tty` hang in `tests/wiki-bootstrap-installers.test.mjs`:** In `tests/wiki-bootstrap-installers.test.mjs:325` (`Confirmation requires a terminal`), spawning `bash install.sh` inside an interactive PTY shell inherits `/dev/tty`, causing the non-interactive terminal-check test to hang indefinitely (21-minute stall in Wave 38) unless detached via `setsid -w`. Update the test fixture `install()` helper so the non-TTY confirmation check runs detached from any controlling terminal (`detached: true` / `stdio: ["ignore", "pipe", "pipe"]` or equivalent POSIX session detachment) and fails deterministically in milliseconds on every shell without skipping or relaxing assertions.
2. **Fix `wiki-help.mjs:174` Later-only issue-intake contradiction:** `skills/delivery-operations/wiki-delivery-sync/scripts/wiki-help.mjs:174` still prints `'Only live approval can create Next briefs.'`, contradicting `wiki-issue-intake.mjs:330`, `docs/delivery-operations.md:1066`, and the reconciled `delivery-wiki` spec (caught in `#1138` `charter-v1` R2). Update the help text to reflect that new issue briefs enter `Later` and only live approval marks them `Ready`, with a regression assertion in existing `tests/delivery-operations.test.mjs` or `tests/wiki-bootstrap-installers.test.mjs` (extending existing top-level tests via nested `await t.test(...)` to preserve fixture parity).
3. **Restore `>= 1,000 B` cumulative headroom in `skills/delivery-operations/AGENTS.md`:** At `c21ab4df`, `skills/delivery-operations/AGENTS.md` sits at `24,541 / 24,576 B` (only `35 B` below the `check-candidate` headroom warning that failed PR `#1141` across all 3 OSes after rebase). Tighten and deduplicate repetitive prose in `skills/delivery-operations/AGENTS.md` (routing deep procedural detail to `docs/delivery-operations.md` where already documented) without dropping a single invariant or weakening clarity (per Root `AGENTS.md` Rules 8–9), targeting cumulative chain `<= 23,500 B`.
4. **Synchronize `wiki-delivery-sync` / `@grewety/delivery-wiki` `1.39.16` -> `1.39.17` and `delivery-operations` `1.49.24` -> `1.49.25` across all mechanical companions** (`README.md` strictly `< 15,200 B`).

## Hard Invariants

- Never drop normative invariants or obscure prose to meet byte caps (Rules 8–9).
- Preserve all top-level fixture titles and `fixture_duration_parity` (nest any new test assertions via `await t.test(...)`).
- Zero new `headroomAlerts` in `node scripts/check-candidate.mjs --base origin/main --json`.

## Done Looks Like

- `tests/wiki-bootstrap-installers.test.mjs` passes deterministically inside both PTY and non-TTY shells, `wiki-help.mjs:174` matches the `Later`-only issue intake contract, and `skills/delivery-operations/AGENTS.md` cumulative chain has `>= 1,000 B` of headroom below `24,576 B`.

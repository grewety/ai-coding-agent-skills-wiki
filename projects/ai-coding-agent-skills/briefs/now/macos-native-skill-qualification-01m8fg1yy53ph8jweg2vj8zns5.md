---
title: Change Brief — Native macOS Skill Qualification
type: brief
project: ai-coding-agent-skills
slug: macos-native-skill-qualification
change_id: macos-native-skill-qualification-01m8fg1yy53ph8jweg2vj8zns5
github_issue: 116
lane: now
status: active
stage: proposing
scope_paths: docs/configurable-backends.md, docs/claude-reviewer.md, openspec/specs/macos-qualification
worktree_head: 4214628870d08fcb91f390d82e6ec9dd3a1a6a8a
next_action: Fast-forwarded onto #114 release 42146288; freezing qualification plan via clean Cycle-1 charter-v1 approach review while awaiting clean-host Node/OpenSpec provisioning choice
updated: 2026-11-30
---

# Change Brief: Native macOS Skill Qualification

## Goal
Determine which parts of the released OpenSpec companion skill set work on a clean, native Apple Silicon macOS host. Start with the pending post-Item-8 live Direct-CLI reviewer check, but verify installation and the local delivery workflow separately. **Fail-closed alternative:** record the exact blocked or untested route and do not claim macOS support for it.

## Scope
1. **Clean-host install and discovery.** Pin a published release and its source commit. Record macOS version, architecture, native prerequisites, skill/package versions, and the selected CLI builds. Use new disposable directories and an isolated profile to check the documented upstream OpenSpec prerequisites, complete companion package installation, and skill discovery. The designated runner is in the gitignored local bindings.
2. **Native offline verification.** Run the release's full tests and build, plus the focused Git/worktree and Direct-CLI fixtures on macOS; retain exact commands, exit codes, and logs. Exercise proposal validation, isolated workspace setup, and read-only status in a disposable repository. Verify the Direct-CLI host probe's process-creation denials as required by the selected release; report package discovery and native runtime behavior separately.
3. **Bounded live smoke test.** After a separate live-run grant, exercise one supported reviewer route against a synthetic, pinned candidate. Verify a fresh review session, sealed result, offline replay, and unchanged candidate checkout. Test a native implementer only if the release declares an eligible route and the run is separately within scope. Test the optional `delivery-operations` bundle separately only if the selected release includes it; never count untested components as passing.

## Hard Invariants
- Use native, unprivileged macOS execution; Linux, WSL, package integrity, or synthetic reviewer results do not establish live macOS support. Scope every verdict to the exact OS, architecture, release, client build, and route tested.
- Do not touch existing host workspaces, evidence, or profiles. Do not store SSH bindings or credentials in tracked files, copy authenticated profiles, bypass native guards, or use production source for the live smoke test. Provisioning, live inference, and any paid spend require applicable authority.

## Non-Goals
- Qualifying every reviewer backend, reviving the superseded Seatbelt containment work, testing Stage 2 parallel dispatch, or publishing or merging anything during the pilot.
- Fixing portability defects by weakening safeguards. Preserve failures and propose a separate scoped fix if needed.

## Done Looks Like
- **Planning acceptance:** Pin the release and selected routes, confirm the fresh host boundary, and specify prerequisites, evidence paths, and live-run budget before the trial.
- **Execution acceptance:** Retain a reproducible result for install/discovery, native Git/workspace checks, native reviewer checks, and the live review plus offline replay. Report each route as passed, failed, blocked, or not run with evidence and any follow-up. Verify disposable fixtures are cleaned up and pre-existing work is unchanged.

## Sources
- Legacy workbook `OVERVIEW.md:11`, Item 8 closeout under “Pending optional operator steps” — live macOS Direct-CLI verification was left open.
- Target repository `docs/openspec-installation.md`, `docs/claude-reviewer.md`, and `skills/software-development/openspec-delivery/references/git-environment.md` — installation, native prerequisites, and the distinction between fixtures and live qualification. Recheck these at the selected release.

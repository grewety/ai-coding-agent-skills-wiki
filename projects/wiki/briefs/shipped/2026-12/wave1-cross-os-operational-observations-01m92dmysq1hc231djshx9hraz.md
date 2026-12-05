---
title: Observation — Wave 1 Cross-OS & Delivery Control-Plane Observations
type: brief
project: wiki
slug: wave1-cross-os-operational-observations
change_id: wave1-cross-os-operational-observations-01m92dmysq1hc231djshx9hraz
github_issue: null
lane: shipped
status: shipped
updated: 2026-12-05
shipped_date: 2026-12-05
shipped_commit: bea0478
receipt_sha256: none
summary: "Promoted Wave 1 observations (parallel_companions CHANGELOG/release-notes + pitfalls #39-#43); product items 2 & 4 scoped in Wave 1 reliability brief"
---

# Operational Observations (Wave 1, 2026-12-03 – 2026-12-05)

Lightweight process and tooling observations collected during [[cross-os-reliability-and-parallel-multi-operator-git-01m8y9jkqq5ex031d0gff059ed]] (#194 / PR #195 / PR #196). Promote to `next/` or `runbooks/pitfalls.md` only after an operator decision.

1. **`PROJECT.md` `parallel_companions` missing release-notes files:** Add `CHANGELOG.md` and `tests/release-notes.test.mjs` to `projects/ai-coding-agent-skills/PROJECT.md` `parallel_companions` so changes bumping `wiki-delivery-sync` / `@grewety/delivery-wiki` versions include them in `scope_paths` up front (avoiding a mid-execution scope card like Decision Card G).
2. **`detect-agents.mjs` Windows `.ps1`/`.cmd` discovery gap:** On native Windows, npm installs `openspec.ps1`/`openspec.cmd` rather than `openspec.exe`, causing `detect-agents.mjs` to report `openspec: unavailable` even when `openspec 2.2.0` is installed and working on `PATH`.
3. **Windows Codex `--add-dir` ACL pollution vs. `privatePath()`:** Passing `--add-dir` to `codex` on Windows stamps Codex's Windows sandbox SID onto the target directory, breaking `openspec-delivery` `privatePath()` owner-only NTFS ACL checks. Never pass `--add-dir` pointing at the `host.json` config root or sealed records root on Windows.
4. **`delivery-policy.mjs` `brief-continue` token-mode omission:** On integrated parents prior to fix, `resolveDeliveryPolicy()` omits `policy.lowTouch`, causing `delivery-cli.mjs brief-continue` to fall back to legacy USD validation on token-mode briefs.
5. **Codex startup self-update modal in Herdr panes:** Always launch `codex` in Herdr Driver panes with `-c check_for_update_on_startup=false` so startup update modals never hijack the first prompt submission.
6. **Hermes `skills-guard` baseline parity & `PYTHONPATH`:** Always run `PYTHONPATH="$HERMES_SOURCE" HERMES_SOURCE="$HERMES_SOURCE" python3 -B scripts/check-skill-security.py` before `finish-ready` to catch dynamic `process.env[variable]` (`node_process_env`) regressions that flip `verdict: safe` packages to `caution`, and avoid dynamic bracket indexing on `process.env`.
7. **Live 3-OS CI `review-ledger` packet sizing:** Multi-file feature changes whose diff exceeds `320 KB` produce 6+ candidate packets; under `maxPackets: 10` per ledger (shared with Phase 1), Round 2 full-diff review exceeds `10` packets unless `maxPackets` is sized for 2 full rounds or a signed extension can cover `maxPackets`.
8. **Static-only `agy` delta review prompts:** When running `agy --print --mode plan --disable-slash-commands` for fast cross-family delta verification, pass `--settings` denying `command(*)` (or explicitly forbid shell execution) so `agy` does not spawn a redundant 5-minute `npm test` run inside the print timeout.

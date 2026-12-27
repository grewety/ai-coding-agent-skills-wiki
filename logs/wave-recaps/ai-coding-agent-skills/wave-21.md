# Wave wave-21

## Retrospective

### 1. What determined the critical path?

Wave 21 shipped wave-cli-error-01maqtbb00rknyg850n0fz0dk8 (#1072, PRs #1073/#1074) end-to-end in ~46m (Phase 1 3m39s, charter-v1 46s, Phase 2 freeze + Goal-First planDigest alignment ~3m, implementation + 12-suite local gates ~7m, Opus 5.6 R1 43s + Neon R1 2m01s, bounded R1 fix 2m04s, Opus 5.6 R2 21s, PR #1073 initial CI 5m56s + macOS 1/2 rerun 3m58s, Publish skills 2m25s + Pages parity <15s, archive PR #1074 40s, local skill sync + wiki 1.39.7 upgrade + brief-ship ~3m).

### 2. Which round trips were preventable?

Four preventable roundtrips occurred: (1) two supervisor-decision.json rejections (unsupported grants.max_rounds/max_minutes and context.planDigest instead of goalSnapshot.digest) plus a +5s issued_at future-timestamp stale check; (2) Supervisor shell npm run build initially invoked Windows npm.cmd on a UNC path until Linux node/nvm bin paths were prepended to PATH; (3) one R1->R2 bounded fix (2m04s) removed (mode 0NNN) from storageIssues non-directory/symlink failures in wiki-env-probe-host.mjs; (4) one macOS 1/2 CI rerun (3m58s) after tests/check-candidate.test.mjs:2543 hit the 20s default timeout (20,961.81 ms) under concurrent shard load.

### 3. How efficiently did we use tokens?

Ran wave-cli-error-01maqtbb00rknyg850n0fz0dk8 sequentially with full openspec-mechanical-companions enumerated in scope_paths, closed stale predecessor Supervisor pane t2y on startup, retired Driver pane t31 immediately after PR #1073 merged, and kept r1.diff compact (53,973 B).

### 4. What unexpected problems did we encounter?

Four observations: (1) handover-write.mjs --read-decision enforces an exact grants allowlist, rejects future issued_at (elapsed < 0 -> stale), and Goal-First requires goalSnapshot().digest; (2) opengrep-cli 1.32.0 lives under ~/.cache/aikido-mcp/opengrep-1.32.0/ rather than PATH; (3) tests/check-candidate.test.mjs:2543 omits --timeout-ms and timed out at 20.96s on macos-latest (1/2) on its first run before passing on rerun; (4) install-local-skills.mjs --update still excludes Hermes due to the standing external Hermes Hub conflict.

### 5. Which limits are approaching?

Standing check-candidate headroom warnings remain the 4 baseline items (openspec-delivery 47/60 files, wiki-delivery-sync 48/60 files, contained-independent-review 41,851 B, openspec-integration 38,778 B). Promoted specs (delivery-wiki 36,489 B, release-train-supervision 34,842 B) remain comfortably below 45,000 B; delivery-operations/AGENTS.md chain stayed untouched at 24,568 / 24,576 B; runbooks/pitfalls.md remains at 7/15 [external] rules.

### 6. Which interruptions were unnecessary?

Zero operator interruptions across the entire Wave 21 lifecycle (#1072, charter-v1 auto-continuation, Opus+Neon R1, R1 fix + Opus R2, OpenGrep SAST, PR #1073, macOS rerun, 255/255 live Pages parity, archive PR #1074, local skill sync, wiki 1.39.7 upgrade, and brief-ship).

### 7. How should the plan change?

next/ is now empty and the carried UTC deadline (2026-12-27T00:26:00.000Z) has elapsed. Leave next/ empty (preserving upstream-framework-recap-auto-relay-01mas0jcf5yn5e5pgqg8q9yvst in later/) and halt the Wave-Train cleanly at the Wave 21 boundary without rotating to a successor.

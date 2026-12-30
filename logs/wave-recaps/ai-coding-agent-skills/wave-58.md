# Wave wave-58

## Retrospective

### 1. What determined the critical path?

Wave 58 shipped all 3 parallel changes (#1253 PR #1255/#1256 7c0c191f, #1254 PR #1257/#1258 36e76d66, #1252 PR #1259/#1260 39adfd3a). Slot 1 (#1252) resident Windows ACL worker cut Windows delivery-operations-supervisor-runner-recovery.test.mjs to 211.3s (3m 31s vs 19m 42s baseline, 5.6x faster), delivery-operations-supervisor-runner.test.mjs to 86.7s, delivery-operations-supervisor-runner-boundary.test.mjs to 73.4s, delivery-operations-supervisor-runner-preclaim.test.mjs to 44.2s, and record-io-containment.test.mjs (6 native Windows ACL/reparse/orphan tests) to 5.7s. Remaining CI critical-path outlier on Windows shard 3/12 was documentation.test.mjs at 717.3s (11m 57s; 15m 23s shard total), targeted next by Wave 59 ci-five-minute-shard-ceiling-and-doc-suite-split.

### 2. Which round trips were preventable?

(1) tests/wiki-oss-pr-lifecycle.mjs:231 failed npm test because root AGENTS.md openspec-mechanical-companions for wiki-delivery-sync omitted it, forcing a mid-Phase-2 Goal Contract amendment (65f6d624) + charter-v1 R3; (2) initial supervisor-decision.json included unsupported grants fields rejected by handover-write.mjs --read-decision; (3) shell umask 002 caused initial private-fixture ACL test failures in Slot 2 before running with umask 022.

### 3. How efficiently did we use tokens?

Used $0 agy gemini-4-neon-medium for all Stage 2 cross-family second opinions and Slot 1 charter-v1 R3, kept claude-opus-5-6 API fallback spend to $4.81 (<= $10.00/wave cap) across 5 reviews after agy claude-opus-5-5-high hit third-party quota (429), shared one agy-readonly-settings.json across Wave 58, and wrote 0 ad-hoc .mjs scratch scripts.

### 4. What unexpected problems did we encounter?

(1) agy claude-opus-5-5-high hit 429 third-party quota (159h16m reset); (2) agy -p --settings attempted a custom Subagent call until explicit no-subagent prompt + stream-json mode was used; (3) wslpath -w /var/tmp/... produced a UNC path rejected by Windows npm.cmd (fixed by staging in Windows $env:TEMP); (4) tests/wiki-oss-pr-lifecycle.mjs omitted from root AGENTS.md openspec-mechanical-companions.

### 5. Which limits are approaching?

Post-Wave-58 delivery-wiki/spec.md dropped from 40,505 B to 31,044 B (with delivery-wiki-context 2,974 B, delivery-wiki-planning 3,882 B, delivery-wiki-recap 3,337 B), eliminating the delivery-wiki/spec.md headroom alert. Remaining alerts on main: release-train-supervisor 50/50 files, wiki-delivery-sync 57/60 files, openspec-delivery 50/60 files, wiki.mjs 46,212/50,000 B, release-train-pipeline/spec.md 39,887 B, release-train-supervision/spec.md 40,479 B. runbooks/pitfalls.md remains minimal at 7 [external] rules (<=15).

### 6. Which interruptions were unnecessary?

Zero operator Decision Cards were needed across all 3 Wave 58 slots, including Phase 1/2 corrections, the zero-drift tests/wiki-oss-pr-lifecycle.mjs mechanical companion amendment, Slot 1 Stage 2 Low retirement-stall fix, macOS CI flake reruns, 6 PR/Archive PR merges, local + Windows 1.45.0 CLI sync, and hub wiki 1.45.0 upgrade.

### 7. How should the plan change?

Shipping windows-acl-probe-overhead-reduction and domain-split-delivery-wiki-spec unblocks all 3 dual-approved Wave 59 briefs already queued in briefs/next/ (ci-five-minute-shard-ceiling-and-doc-suite-split, dual-model-brief-review-and-dedupe-gate, handover-and-decision-schemas-from-code); carry Wave 57 R7 3 Low notes into ci-five-minute-shard-ceiling-and-doc-suite-split Phase 1 and include tests/wiki-oss-pr-lifecycle.mjs in wiki-delivery-sync openspec-mechanical-companions in the next wiki-delivery-sync bump.

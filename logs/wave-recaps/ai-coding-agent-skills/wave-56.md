# Wave wave-56

## Retrospective

### 1. What determined the critical path?

Wave 56 shipped 3 parallel changes (#1235, #1236, #1234): Slot 2 (#1235, local-structured-role-config-and-rotation, PR #1237 ddd5e401 / Archive PR #1239 cb0ae2e5) passed Ubuntu in 4m22s, macOS 4m35s-5m18s, Windows shards 3m54s-8m28s; Slot 3 (#1236, effective-review-policy-resolver, PR #1238 d4768d42 / Archive PR #1240 ff2027b2) passed Ubuntu in 2m43s, macOS 4m04s-5m45s, Windows shards 4m01s-8m27s (Archive PR #1240 Verify docs 48s); Slot 1 (#1234, wave-train-runner-p2-tick-wrapper-parallel-dispatch, PR #1241 4b30d12e / Archive PR #1242 3ea70b82) passed Ubuntu in 2m59s, macOS 4m25s-5m59s, Windows shards 4m04s-16m58s (peaking on shard 3/12 at 16m58s, next 4/12 at 10m01s; Archive PR #1242 Verify docs 46s). Dominant critical path was Windows shard 3/12 (16m58s) plus Windows CI remediation turns for PR #1238 and PR #1241.

### 2. Which round trips were preventable?

(1) PR #1238 failed 1 hosted Windows CI run (shard 3/12) because tests/openspec-policy-context.mjs fixture() overrode HOME while inheriting USERPROFILE/APPDATA/LOCALAPPDATA—fixed in b86cd9dc after native Windows reproduction; (2) PR #1241 failed 1 hosted Windows CI run (shard 3/12, 17m25s) because runner-wrapper.mjs spawned powershell.exe with detached:true (DETACHED_PROCESS), exiting before -Command on Windows Node 26—fixed locally via detached Node parent + IPC PID validation + Windows Job regression test (6ce93b08) and 3 AgY delta-review Low fixes (85813050) before second push (17/17 green).

### 3. How efficiently did we use tokens?

Supervisor t10t rotated cleanly out of compacted context (793 transcript lines) into 0%-context visible successor t10y (agy gemini-4-hydrogen-high --effort high), which retired t10t immediately on boot. When claude CLI hit 429 rate limits mid-wave, AgY (claude-opus-5-5-medium) completed R3 and the 129-line Windows delta review (84s, 72,806 tokens) without stalling. Driver prompts stayed single-line via hc send pointing to instruction files under $RECORDS_ROOT.

### 4. What unexpected problems did we encounter?

1) Windows powershell.exe spawned with Node detached:true (DETACHED_PROCESS) exits with code 0 before executing -Command (runner-wrapper.mjs nativeWorkload); 2) tests/openspec-policy-context.mjs inherited Windows USERPROFILE/APPDATA/LOCALAPPDATA when only HOME was isolated, and PowerShell startup touched AppData during initial ACL checks; 3) claude CLI hit 429 rate limits mid-wave; 4) WSL2 invocations of powershell.exe block on inherited stdin without </dev/null; 5) install-local-skills.mjs --update --all still hits the pre-existing Hermes .hub registration conflict in profile 'default' (worked around with --client claude-code --client codex --client agy --client grok).

### 5. Which limits are approaching?

Post-merge check-candidate.mjs on main (3ea70b82) passes (ok: true, 0 failures) with 5 headroomAlerts: release-train-supervisor at 50/50 files (at cap), openspec/specs/release-train-pipeline/spec.md at 40,372 B (>38,250 B warning), openspec/specs/release-train-supervision/spec.md at 40,685 B (>38,250 B warning), wiki-delivery-sync at 56/60 files, and openspec-delivery at 50/60 files. runbooks/pitfalls.md remains at 7 [external] rules (<=15).

### 6. Which interruptions were unnecessary?

Zero operator Decision Cards were needed during Wave 56 resumption, Windows CI remediation, delta review, merge, archive, brief-ship, and local CLI sync under the carried Wave 56 grant.

### 7. How should the plan change?

briefs/next/ retains wave-train-runner-p3-refinery-closeout-host-cutover-01mb2z79xm0m0qznhtj5gc3p2f for Wave 57. Key inputs for Wave 57: (a) release-train-supervisor is at 50/50 files and both release-train-pipeline/spec.md (40,372 B) and release-train-supervision/spec.md (40,685 B) exceed the 38,250 B spec warning threshold—Phase 3 should avoid net-new files or consolidate/adjust caps per PROJECT.md Rule 8; (b) shard 3/12 (16m58s) is ~5.7x Ubuntu and ~1.7x shard 4/12, making Windows test shard balancing worth revisiting when modifying tick suites. Halting cleanly with auto_promote:false and waves_remaining:1.

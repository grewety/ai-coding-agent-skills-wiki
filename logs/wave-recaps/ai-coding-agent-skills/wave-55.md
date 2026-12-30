# Wave wave-55

## Retrospective

### 1. What determined the critical path?

Cross-project Wave 55 shipped 2 parallel changes: Radar PR #10 (radar-tooltip-dedup-and-idle-records-clarity, 881825c4) passed Ubuntu CI in 10-12s and Windows CI in 18-25s (plus Windows herdr-app check passed); ai-coding-agent-skills PR #1232 (#1231, wave-train-runner-p1-derivation-observability, 56debc6d) passed all 17 jobs on the first push: Ubuntu 168s (2m48s), macOS 1/2 318s (5m18s), macOS 2/2 261s (4m21s), Windows 12 shards 219s-495s (peaking on shard 4/12 at 8m15s and shard 7/12 at 8m09s); Archive PR #1233 (3e903c6f) fast-path Verify docs passed in 35s and main Verify skills passed in 1m17s. Dominant latency was PR #1232 Windows shards 4/12 and 7/12 plus Slot 1 Phase 2 implementation (~16m across Phase 2 + 2 review-fix turns).

### 2. Which round trips were preventable?

Four high-leverage review catches avoided hosted CI failures and runtime bugs: (1) Slot 1 charter-v1 R1/R2 caught applying reviewer-only 5,800-char cap to release-train-supervisor/SKILL.md (actual cap 20,400 B), shard-inventory naming for tests/wave-train-runner-derivation.mjs, BLOCKED precedence over review-fix/wait, and missing docs-lab/guides/wave-train-runner-setup.md scope; (2) Slot 1 Stage-2 Opus 5.6 R1 + Gemini Neon Medium second opinion caught 16 real defects (trailing-slash scope_paths, YAML list parsing in readBrief, stage progression across brief-move/brief-ship, reviewDecision:null, duplicate CheckRun names, statusCheckRollup:null, Windows core.longpaths, Windows git.exe CWD hijacking, PowerShell DriveFormat caching & PSModulePath, macOS zombie ps state, exhausted -wave-undefined lookup) fixed before PR push, resulting in first-try green 17/17 cross-OS CI; (3) Slot 2 Neon Medium caught trailing separator on blank severity in 4+ grouped lines and cross-candidate bindings precedence test, fixed in 79cfc874 before PR #10 push.

### 3. How efficiently did we use tokens?

Charter-v1 + Opus 5.6 + Neon Medium second-opinion reviews stayed compact and read-only; using gpt-6-luna low for Slot 1's 2-line P1 R3 edit finished in 49s. A tri-model audit (Opus 5.6 High + Codex Astra 6.3 High + Gemini Neon High) measured ~97-108 KB (~24-27k tokens) of Supervisor boot/dispatch prose and 714 KB of skill references; immediate Quick Win #0 dropped unrendered TRAIN.md from boot and moved Nov history to logs/, and 10 ROI-ranked prose-to-structured-data briefs were minted to cut future boot/dispatch context by 60-75%.

### 4. What unexpected problems did we encounter?

1) scripts/session-rotation.mjs buildAgentLaunchCommand omitted --model and --effort for agy, causing successor Supervisor t10f to boot on ambient default Gemini Neon High instead of gemini-4-hydrogen-high --effort high (captured in local-structured-role-config-and-rotation brief); 2) agy -p rejected --model right after -p without -p="" + --input-format stream-json; 3) wiki.mjs brief-ship rejected unquoted #10 in next_action frontmatter; 4) install-local-skills.mjs --update still hits the pre-existing Hermes .hub registration conflict in profile 'default' (worked around with --client claude-code --client codex --client agy --client grok); 5) supervisor-dispatch.md Q5 prose cited reviewer-only 5,800/6,500-char SKILL.md cap, causing Slot 1 P1 to briefly plan unnecessary SKILL.md relocation (fixed immediately in f98c2ad).

### 5. Which limits are approaching?

Slot 1 PR #1232 and Archive PR #1233 both passed check-candidate.mjs (ok: true, 0 failures): release-train-supervisor is 48/50 files (headroom alert active; wave-train-runner.mjs 43,140/45,500 B, runner-custody.mjs 28,653 B, runner-derivation.mjs 12,847 B, release-train-pipeline/spec.md 37,602/38,250 B, SKILL.md 18,583/20,400 B, AGENTS.md chain 24,574/24,576 B); runbooks/pitfalls.md remains at 7 [external] rules (<=15).

### 6. Which interruptions were unnecessary?

Zero governance Decision Cards were needed during Wave 55 execution under the carried A1 + finish grant (both slots ran propose -> charter-v1 -> apply -> Opus+Neon review -> fix -> PR -> CI -> merge -> archive -> brief-ship -> local sync hands-off). Operator initiated two valuable mid-wave architecture discussions (rotation model config and prose-to-structured-data audit).

### 7. How should the plan change?

Applied Quick Win #0 wiki prose-drift cleanup (f98c2ad) fixing 6 live prose-vs-code contradictions and dropping TRAIN.md from boot. Minted 13 ordered briefs in briefs/later/ (including local-structured-role-config-and-rotation + paired wiki adoption brief, P0-P2 prose-to-structured-data briefs #1-#10 in operator-approved order, and fleet-status-idle-records-provenance from Radar Decision 6). Note for Wave 56: Runner Phase 2 (next/) currently declares broad tests/ which overlaps wiki-delivery-sync briefs; narrow Phase 2's tests/ scope before promoting local-structured-role-config-and-rotation for a parallel Wave 56.

# Wave wave-54

## Retrospective

### 1. What determined the critical path?

Cross-project Wave 54 shipped 2 parallel changes: Radar PR #9 (radar-optional-bus-and-diagnostics-clarity) passed Ubuntu CI in <=11s and Windows CI in <=26s (desktop herdr-app check passed); ai-coding-agent-skills PR #1229 (#1228, fleet-status-optional-state-diagnostics) passed Ubuntu CI in 3m38s, macOS 1/2 in 4m01s, 2/2 in 3m54s, and peaked on Windows shard 6/12 at 8m51s (other Windows shards 3m38s-7m43s); Archive PR #1230 fast-path Verify docs passed in 28s and main Verify skills (9bb36c89) passed. Next critical-path focus: Wave-Train parallel runner redesign (parallel-reconcile-wave-train-runner-redesign).

### 2. Which round trips were preventable?

Three fast bounded review fixes before publication: (1) Radar Stage-2 Opus+Neon R1 caught deliveryIssue() allowlisting non-info explicit severities like 'fail' (fixed in 958a493, R2 0 findings); (2) #1228 Stage-2 Opus+Neon R1 caught nativePathKey() case sensitivity on Windows (fixed in 60c7533c); (3) #1228 Opus R2 caught simulated-Linux casing test running POSIX 0o111n dir-mode checks on native Windows (fixed with platform.value !== 'win32' guard in b2f18a5b, R3 0 findings), preventing a ~9m Windows CI failure.

### 3. How efficiently did we use tokens?

Charter-v1 + Stage-2 Opus 5.6 + Neon second-opinion reviews stayed compact and read-only; running node scripts directly instead of bare npm avoided shell stalls. Note: pwsh.exe hung when inheriting an open stdin pipe from WSL2 until invoked with '< /dev/null'.

### 4. What unexpected problems did we encounter?

1) Bare `npm` in WSL2 resolved to Windows nvm4w `npm` and hung on build/install, whereas Linux NVM `npm` and direct `node scripts/...` succeeded; 2) `pwsh.exe` from WSL2 hung without `< /dev/null` and Windows `npm install -g` mangled WSL UNC paths until copied to `%LOCALAPPDATA%\Temp`; 3) `install-local-skills.mjs --update` hit a pre-existing conflicting Hermes `.hub` registration for `autonomous-implementation-review` in profile `default`; 4) `delivery-wiki fleet-status` 1.42.4 eliminated all false positives on bus/budget/inbox/radar/wiki and immediately surfaced real `0755` permissions on `$RECORDS_ROOT/waves/` (plus Opus/Neon Low follow-ups on `wiki-wave.mjs` `0600` handover mode and `docs-lab/guides/wave-train-runner-setup.md` `0600` pause note).

### 5. Which limits are approaching?

Updated `delivery-wiki-fleet-status` spec and all companion checks passed `check-candidate.mjs` (`ok: true`, `byte_caps` passed: `scaffold.mjs` 45,833/46,000 B, `skills/delivery-operations/AGENTS.md` chain 24,574/24,576 B); `runbooks/pitfalls.md` stays at 7 [external] rules (<=15).

### 6. Which interruptions were unnecessary?

1 expected wall-clock deadline pause (Decision Card A, extended +10h via A1); zero human interruptions for Charter-v1, Stage-2 reviews, Low fixes, desktop herdr-app check, PR merges, archives, or local 1.42.4 sync.

### 7. How should the plan change?

Upgraded wiki managed runtime + local skills + `@grewety/delivery-wiki` CLI to `1.42.4` on WSL2 and Windows. Follow-up candidates for `later/` or Wave-55 cleanup: enforce `0700`/`0600` modes in `wiki-wave.mjs` (`wave-plan --emit-handover` / `waves/` mkdir) and `docs-lab/guides/wave-train-runner-setup.md` (`wave-train.pause` `0600` mode), and narrow `scope_paths` (`tests/`) on queued `parallel-reconcile-wave-train-runner-redesign-01mb1b07c12dksfgy4dg96cgvb` before parallel Wave-55 dispatch.

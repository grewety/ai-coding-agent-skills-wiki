# Wave wave-64

## Candidate headroom

Unavailable

Legacy reported events: 1

## Supporting observations (4)

### Q2 preventable_roundtrips

    operator-deadlock-recovery-01mb88711jfth3ghgmkt6b0vnq (implementation) Two complete reviews versus two packet sends was ambiguous. AA1 expressly covers required packets within caps. R1 needed seven packets for a 220040 byte patch and 49 changed files. Preserve offline export and cost checks before each launch and record rounds separately from invocations.

### Q4 unexpected_footguns

    explicit-charter-correction-extension-01mb7zxhhsbbv40v78cx5hes5m (implementation) P1 stalled on five mandatory manifest version mirrors missing from parent inventory. Cross-check harness-manifests parity before sealing a plugin bump. Q1 and R1 now cover the gap.
    operator-deadlock-recovery-01mb88711jfth3ghgmkt6b0vnq (implementation) Exact operator authority alone returned BRIEF_AUTHORITY_UNVERIFIED. Native brief-continue bound the sealed assessment and ledger, carried 54498 tokens and admitted dispatch after all eight checks. Reuse this route before direct decision attempts and preserve separate scoped commit authority.

### Q5 headroom_pressure

    operator-deadlock-recovery-01mb88711jfth3ghgmkt6b0vnq (implementation) R2 timed out after seven packet reports in a sequential eight-packet export at 600000 ms. Ledger settled all eight. Cumulative 17/20 leaves three, insufficient for another full pass. Timeout and sibling findings exclude framing retry. Forecast full multi-packet wall time and re-review capacity before dispatch. Preserve sealed limits and require independent policy resolution.

## Retrospective

### 1. What determined the critical path?

Wave 64 shipped operator-deadlock-recovery (#1302) via PR #1303 (squash-merged as 5930ac78) and Archive PR #1304 (merged as a8e2e1a8), synced installed skills + @grewety/delivery-wiki@1.50.0 across WSL2 & Windows, and held #1301, #1289, and #1300 pending #1302 integration. Critical path on #1302 was 20 review/correction iterations across multi-packet (7-8 packet) Claude Opus 5.6 reviews (18 rounds, including 600s timeout on 8-packet R2) plus two Windows CI test-fixture iterations (PR #1303 18/18 checks completed in ~4m54s after final push 955c42a5; Archive PR #1304 completed in ~57s).

### 2. Which round trips were preventable?

Two Windows-only test fixture bugs on PR #1303 (tests/low-touch-review.test.mjs:1266 missing unconditional chmod 0o400 on win32; tests/delivery-runtime-setup.mjs missing APPDATA/LOCALAPPDATA/XDG_STATE_HOME/XDG_CACHE_HOME isolation inside profile) required two extra CI fix commits after initial push. Also #1301 P1 stalled on 5 missing harness manifest mirrors (plugin.json, .agents/plugins/marketplace.json, .codex-plugin/plugin.json, .cursor-plugin/{marketplace,plugin}.json). Repeated ad-hoc wave-64-r18 scripts (dispatch-*.mjs, readback-*.py, record-*.py) and standalone packet-check/receipt-readback wrappers remain strong candidates for salvaging into deterministic CLI helpers.

### 3. How efficiently did we use tokens?

Wave 64 executed 18 Supervisor rotations (wave-64-r1 through r18) cleanly in visible Herdr Core agy panes, keeping context bounded. Multi-packet (7-8 packet) Direct-CLI reviews dominated token and wall-time cost on #1302 (R2 hit 600s timeout after 7/8 packets); splitting large changes or forecasting multi-packet budgets up front reduces rework and repeated full-export sweeps.

### 4. What unexpected problems did we encounter?

1) Windows resolveRecordsLayout private-profile failures in tests/delivery-runtime-setup.mjs when outer test-shards env exports XDG_STATE_HOME/XDG_CACHE_HOME; 2) win32 chmod skip in tests/low-touch-review.test.mjs:1266 leaving sealed entry writable; 3) #1301 missing 5 harness manifest mirrors from initial scope_paths; 4) native brief-continue vs direct decision authority requirement (BRIEF_AUTHORITY_UNVERIFIED); 5) 2-complete-reviews vs 2-packet-sends ambiguity in AA1.

### 5. Which limits are approaching?

check:candidate on main a8e2e1a8 passes with advisory headroomAlerts: contained-independent-review/spec.md 39,229 B, delivery-wiki/spec.md 41,502 B, release-train-pipeline/spec.md 40,499 B, release-train-supervision/spec.md 42,076 B, README.md 15,417 B, scripts/test-shard.mjs 927 L, win32 2/12 wave-train-runner-tick.test.mjs 205,059 ms, and cumulative skills/autonomous-ai-agents/AGENTS.md 24,456 B & skills/delivery-operations/AGENTS.md 24,470 B (near 24,576 B warn). Already tracked by modernize-candidate-guardrails-and-modularity-caps-01mb844gja5qkre9c7g5cxy4r7 in next/. runbooks/pitfalls.md remains minimal at 7 [external] rules (<= 15).

### 6. Which interruptions were unnecessary?

Operator was interrupted for Windows CI test-fixture scope grant AT1 (tests/delivery-runtime-setup.mjs outside frozen scope) and earlier multi-round review overrides on #1302, which #1302 itself now codifies into structured operator-selected recovery cycles and Low-finding dispositions.

### 7. How should the plan change?

Shipped #1302, intaken upgrade-openspec-2-5-0-prerequisites-01mb99dr5hpv7npcv6xpz3dx5e from inbox into later/, audited runbooks/pitfalls.md (7 [external] rules), and prepared to resume the unblocked briefs/now/ chain (#1301 -> #1289 -> #1300) followed by eligible briefs/next/ waves under the +25 wave extension.

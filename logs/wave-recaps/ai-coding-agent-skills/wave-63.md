# Wave wave-63

## Candidate headroom

Unavailable

Legacy reported events: 1

## Retrospective

### 1. What determined the critical path?

Wave 63 shipped four changes (#1287 6684edbb, #1292 fd7ef4dc, #1288 e75acf44, #1296 522fafa2), completed #1300 Phase 1 charter-v1 R5 freeze at 0395aab2 (Phase 2 held on #1289), and promoted A2 external webhook push (decision-gate-external-push-notifications) through R20 dual-model approval to next/. PR #1298 CI passed 17/17 checks on 3 OSes after 1 rerun of a pre-existing Windows 5/12 pre-work denial flake and fixing cumulative AGENTS.md byte budget regression on rebase.

### 2. Which round trips were preventable?

On #1296 (PR #1298), initial rebase left cumulative AGENTS.md chains over 24,576 B and a trimmed sentence broke tests/check-candidate.test.mjs literal assertions; both were caught cleanly in local checks and fixed at a369fc1a (24,259 B / 24,430 B) before Stage 2 R5. On A2 external push (R1-R20), dual-model brief review prevented 15+ cross-OS Python/distlib/CPython/Windows-ACL/reapHost/top-level-await pitfalls before OpenSpec propose; streamlining local Hermes CLI subprocess execution to a dedicated follow-up brief eliminated recurring Python site.py/distlib complexity cleanly.

### 3. How efficiently did we use tokens?

Following local host Claude OAuth weekly quota exhaustion and agy opus-5.5 429 limits, Supervisor seamlessly used ANTHROPIC_API_KEY fallback (--max-budget-usd 2.00) for Claude Opus 5.6 Stage 2 R5 (#1296) and charter-v1 R4/R5 (#1300), paired with $0 Codex gpt-6.2-sol and Agy gemini-4-neon-medium reviews across all 20 A2 rounds and 8 #1300 rounds. All skills and @grewety/delivery-wiki@1.50.0 were synced locally across downstream wikis.

### 4. What unexpected problems did we encounter?

1) Windows 5/12 pre-work denial flake on PR #1298; 2) cumulative AGENTS.md chain near 24,576 B ceiling (24,430 B on skills/delivery-operations/AGENTS.md); 3) record-io.mjs byte-identity coupling across release-train-supervisor and wiki-delivery-sync (tests/record-io-containment.test.mjs:265); 4) top-level await deadlock risk in decision-gate-bridge.mjs:563 and wave-train.mjs:759; 5) Windows C:\ root InheritOnly+AppendData ACLs and CPython .pth/distlib startup complexity.

### 5. Which limits are approaching?

check:candidate on main 522fafa2 is green with headroomAlerts: autonomous-implementation-review 46/60 files, openspec-delivery 50/60, release-train-supervisor 50/50, wiki-delivery-sync 58/60 (wiki-help.mjs 46,914/50,000 B), delivery-wiki/spec.md 41,502 B, release-train-pipeline/spec.md 40,499 B, release-train-supervision/spec.md 42,076 B, test-shard.mjs 927 L, win32 2/12 wave-train-runner-tick.test.mjs 205,059 ms, and cumulative skills/delivery-operations/AGENTS.md 24,430/24,576 B (only 146 B spare). runbooks/pitfalls.md remains minimal at 7 [external] rules (<= 15).

### 6. Which interruptions were unnecessary?

Zero unnecessary Decision Cards interrupted the operator across Wave 63 (#1296 Stage 2/CI/merge/archive/ship, 1.50.0 upgrades, #1300 charter-v1 R5 freeze, and A2 R1-R20 hardening ran zero-touch; only real governance stops remain held for operator input: #1289 C1/C2/C3 at t130 and Radar A2 t3-inbox-ergonomics-design-review).

### 7. How should the plan change?

Overhauled wave queue cleanly: shipped #1287/#1292/#1288/#1296, froze #1300 at 0395aab2 with explicit Phase 2 hold on #1289 (shared tests/delivery-operations-supervisor.test.mjs), promoted R20-approved A2 external webhook push to briefs/next/, verified herdr-openspec-delivery-radar and all projects/*/inbox empty with Radar A2 awaiting explicit operator design approval, and verified wave-63 friction/headroom alerts against existing briefs without inventing synthetic tasks.

# Wave wave-52

## Retrospective

### 1. What determined the critical path?

PR #1218 (#1215, post-rebase c8d253d6, run 52561528914) cut peak Windows shard latency by 58s vs Wave 51 (596s in run 52547993217 -> 538s / 8m58s on windows-2025 6/12, 16:16:20Z-16:25:18Z; 9/12 526s, 7/12 517s, 5/12 457s, 1/12 408s, 4/12 377s vs ubuntu-2404 206s and macos-latest 293s/251s). PR #1217 (#1216) Verify docs ran 31s (4424805d) and hotfix PR #1219 (63851ec9) Verify docs ran 38s / Publish skills (52561437178) 3m35s; Radar PR #6 (c09f1489) and PR #7 (00bf8317) CI each passed in 25s-36s; batched archive PR #1220 (6f806446) Verify skills main CI (52564228404) passed in 70s and Publish skills (52564228601) in 4m05s. Next critical-path priorities: migrating Supervisor from WSL2 /mnt/c DrvFs to native Linux ext4 plus redesigning wave-train-runner for parallel tick reconcile.

### 2. Which round trips were preventable?

Three bounded rework loops: (1) PR #1217 moved intent-driven-testing off the README bundle-is line, failing tests/check-candidate.test.mjs:2241 on 4424805d Publish skills (52557682793) and pre-rebase PR #1218 (52558663579) because doc-lane PRs skip the full test suite, hotfixed in PR #1219; (2) openspec archive on the two newly split specs omitted YAML frontmatter and wrote TBD Purpose sections, caught cleanly pre-push by local validation; (3) Radar PR #6 had one Low Opus finding and PR #7 fixed Opus R1 + live 1000x600 keyboard/save probe issues before PR creation.

### 3. How efficiently did we use tokens?

Ran four parallel cross-project Drivers (#1215, #1216, Radar #6, Radar #7) with zero merge-file collisions on Radar, executed Opus 5.6 + Neon parallel static reviews, batched Wave-52 OpenSpec archive (#1215, #1216) into single PR #1220, and enforced compaction rotation cleanly after post-closeout migration.

### 4. What unexpected problems did we encounter?

1) tests/check-candidate.test.mjs:2241 relies on a single-line README match (.find(line => line.includes('bundle is'))) that broke when #1217 wrapped version pins; 2) openspec archive omits custom YAML frontmatter and writes TBD Purpose on newly split capabilities; 3) Opus 5.6 drift audit at 6f806446 confirmed Wave-51 native-test-scheduling contradictions are 100% resolved (0 findings) while uncovering 5 legacy spec contradictions in contained-independent-review, delivery-preflight-automation, and openspec-integration.

### 5. Which limits are approaching?

Wave-52 eliminated all spec and README byte_caps alerts: contained-independent-review/spec.md dropped from 41,851 B to 32,252 B, openspec-integration/spec.md from 38,778 B to 33,100 B, and README.md from 15,188 B to 14,686 B (well under 38,250 B / 15,200 B warn thresholds). Only three existing package file-count headroom alerts remain (wiki-delivery-sync 55/60, openspec-delivery 49/60, release-train-supervisor 46/50).

### 6. Which interruptions were unnecessary?

One genuine product Decision Card (Decision Card A on preserving herdr-t3-inbox workflows in Delivery Radar, resolved as A2) and zero unnecessary engineering interruptions across all four changes, hotfix #1219, batched archive #1220, or Windows herdr-app mod installation.

### 7. How should the plan change?

After Wave-52 push: (1) execute native Linux ext4 reclone migration per handover runbook; (2) intake and promote staged briefs guided-cross-os-runner-setup-docs-and-launchd and parallel-reconcile-wave-train-runner-redesign; (3) mint fix briefs for tests/check-candidate.test.mjs:2241 multi-line README pin fragility and the 5 verified legacy spec contradictions plus herdr-openspec-delivery-radar t3-inbox design-review/ergonomics follow-up under A2 alongside cockpit-rail-palette-and-fork-docs; runbooks/pitfalls.md stays at 7 [external] rules.

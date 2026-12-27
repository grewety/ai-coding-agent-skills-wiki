# Wave wave-24

## Retrospective

### 1. What determined the critical path?

Wave 24 shipped 1 change (#1085 wave-drift-ad8cef057eb8fed6495f-01matcr200gyya4jascwwf4e50; PR #1086 merged at a6d3a747, archive PR #1087 merged at b8686b42) across ~33m of active delivery time (Phase 1 2m, charter-v1 1m10s, Phase 2 3m46s, Opus+Neon R1 2m6s, bounded Codex R1 fix 3m16s, Opus R2 44s, PR #1086 CI + merge 4m30s, Publish skills + 255/255 Pages parity + archive PR #1087 CI + merge 3m30s, plus ~3m local skill sync, 1.39.10 wiki upgrade, and brief-ship), interrupted by a 3h29m closeout hang caused by bare `npm` resolving to Windows nvm4w `npm` (`node.exe` via WSL interop) inside WSL2 without NotificationTimeoutSeconds.

### 2. Which round trips were preventable?

Three preventable roundtrips occurred: (1) Phase 2 rewrote docs/delivery-operations.md manual-evidence guidance to imply manual evidence could be combined with Contributed, caught by Opus 5.6 + Neon R1 against wiki-contribution-intake.mjs:24-26 and fixed in one bounded R1 remediation turn + R2 (~5m); (2) editing active brief frontmatter triggered two wiki-check rejections before quoting `prs: "1086"` and `next_action: "Monitoring PR #1086 ..."` (unquoted `#` in YAML); (3) running `npm run install:local` instead of Linux `node scripts/install-local-skills.mjs` without NotificationTimeoutSeconds hung for 3.5h past the carried 10:29Z deadline.

### 3. How efficiently did we use tokens?

Pre-verified OpenSpec 2.4.2 readiness in phase1-brief.md (eliminating Wave 23's legacy-artifacts pause), kept specs/delivery-wiki/spec.md delta concise (38,110 -> 38,233 B, 17 B under the 38,250 B warn threshold), ran archive-wave-24 + Opus archive review in parallel with Publish skills (52078647133), retired t35 on startup and t39/t3b immediately on phase completion, and folded all 4 Opus+Neon R1 findings into a single bounded codex exec remediation turn.

### 4. What unexpected problems did we encounter?

Two concrete footguns: (1) inside WSL2 bash, bare `npm` resolved to Windows nvm4w `npm` (`node.exe` via WSL interop), which hung indefinitely with zero output on `install:local`, whereas direct Linux `node scripts/install-local-skills.mjs ... < /dev/null` finished in <2s; (2) unquoted `#` (`#1086`) in brief YAML `next_action` failed wiki-check with generic `Malformed frontmatter value`.

### 5. Which limits are approaching?

After Wave 24 archive (b8686b42), openspec/specs/delivery-wiki/spec.md moved from 38,110 B to 38,233 B (still 17 B below the 38,250 B warn threshold and 6,767 B below the 45,000 B cap). Standing headroom alerts remain unchanged: openspec-delivery (47/60 files), wiki-delivery-sync (48/60 files), contained-independent-review (41,851 B), openspec-integration (38,778 B), and release-train-supervision (39,046 B). skills/delivery-operations/AGENTS.md remained untouched at 24,568 / 24,576 B; runbooks/pitfalls.md remains at 7/15 [external] rules.

### 6. Which interruptions were unnecessary?

Zero operator interruptions during active delivery (#1085 Phase 1 through archive PR #1087 merge and 255/255 Pages parity). One governance Decision Card (A) was emitted only after the WSL2 Windows-npm closeout hang pushed wall time past the carried 2026-12-27T10:29:00.000Z Wave-Train deadline; operator selected A1 to complete Wave 24 closeout and halt cleanly.

### 7. How should the plan change?

Always invoke Linux `node scripts/install-local-skills.mjs ... < /dev/null` (never bare `npm` when Windows nvm4w precedes Linux npm on WSL2 PATH) and always set NotificationTimeoutSeconds on long shell commands. After Wave 24 drift audit completes, leave briefs/next/ empty if 0 confirmed drift findings remain (anti-self-perpetuation stop rule) and halt cleanly since the carried 10:29Z Wave-Train deadline has expired.

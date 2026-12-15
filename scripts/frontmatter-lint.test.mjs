import test from "node:test";
import assert from "node:assert/strict";
import { mkdtempSync, mkdirSync, readFileSync, realpathSync, rmSync, writeFileSync } from "node:fs";
import os from "node:os";
import path from "node:path";
import { vaultRoot } from "./lib.mjs";
import {
  lintFrontmatterText,
  lintVaultFrontmatter,
  repairFrontmatterText,
} from "./frontmatter-lint.mjs";

test("accepts valid YAML frontmatter including quoted colons, hashes, tags arrays, and single-quoted Windows paths", async () => {
  const valid = [
    "---",
    'title: "Change Brief — Aikido High Triage: Insecure CI/CD Pipeline (#354)"',
    "type: project",
    'optional_checks: "Aikido Security: Deep Review"',
    "tags: [wiki, obsidian, release-train]",
    "summary: 'Hosted windows-latest C:\\ and D:\\ exclusions (#239).'",
    "updated: 2026-12-15",
    "---",
    "",
    "# Body",
    "",
  ].join("\n");
  assert.deepEqual(await lintFrontmatterText(valid, { requireParser: true }), []);
  assert.deepEqual(await lintFrontmatterText("# Plain markdown without frontmatter\n", { requireParser: true }), []);
});

test("rejects unquoted colons, inline hash comment truncations, duplicate keys, unclosed delimiters, and YAML 1.1 boolean traps", async () => {
  const unquotedColon = "---\noptional_checks: Aikido Security: Deep Review\n---\n\n# Body\n";
  const colonFindings = await lintFrontmatterText(unquotedColon, { requireParser: true });
  assert.equal(colonFindings.length, 1);
  assert.match(colonFindings[0].rule, /^yaml-1\.[12]-syntax$/);

  const hashComment = "---\ntitle: PR #231/#236 Closeout\n---\n\n# Body\n";
  const hashFindings = await lintFrontmatterText(hashComment, { requireParser: true });
  assert.equal(hashFindings.length, 1);
  assert.equal(hashFindings[0].rule, "yaml-comment-truncation");

  const dupKey = "---\ntitle: One\ntitle: Two\n---\n";
  const dupFindings = await lintFrontmatterText(dupKey, { requireParser: true });
  assert.equal(dupFindings.length, 1);

  const unclosed = "---\ntitle: Unclosed\n";
  const unclosedFindings = await lintFrontmatterText(unclosed, { requireParser: true });
  assert.equal(unclosedFindings[0].rule, "frontmatter-delimiter");

  const boolTrap = "---\nactive: yes\n---\n";
  const boolFindings = await lintFrontmatterText(boolTrap, { requireParser: true });
  assert.equal(boolFindings[0].rule, "yaml-1.1-bool-trap");

  const fallbackFindings = await lintFrontmatterText(unquotedColon, { yamlModule: null });
  assert.equal(fallbackFindings[0].rule, "yaml-unquoted-scalar");
});

test("repairFrontmatterText and --fix repair unquoted colons, hashes, and Windows backslashes cleanly", async () => {
  const dir = mkdtempSync(path.join(realpathSync.native(os.tmpdir()), "frontmatter-lint-"));
  try {
    mkdirSync(path.join(dir, "logs"), { recursive: true });
    const file = path.join(dir, "logs", "sample.md");
    const broken = [
      "---",
      "title: PR #231: Fix",
      "summary: Pre-existing C:\\ and D:\\ exclusions; see #239",
      "---",
      "",
      "# Sample",
      "",
    ].join("\n");
    writeFileSync(file, broken, "utf8");

    const before = await lintVaultFrontmatter(dir, { requireParser: true });
    assert.ok(before.findings.length > 0);

    const afterFix = await lintVaultFrontmatter(dir, { fix: true, requireParser: true });
    assert.deepEqual(afterFix.fixed, ["logs/sample.md"]);
    assert.deepEqual(afterFix.findings, []);

    const repaired = readFileSync(file, "utf8");
    assert.ok(repaired.includes('title: "PR #231: Fix"'));
    assert.ok(repaired.includes("summary: 'Pre-existing C:\\ and D:\\ exclusions; see #239'"));
    assert.equal(repairFrontmatterText(repaired), repaired);
  } finally {
    rmSync(dir, { recursive: true, force: true });
  }
});

test("entire repository passes strict YAML frontmatter linting", async () => {
  const result = await lintVaultFrontmatter(vaultRoot(), { requireParser: true });
  assert.ok(result.filesScanned > 0);
  assert.deepEqual(result.findings, []);
});

#!/usr/bin/env node
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import {
  lanes,
  markdownOutsideCode,
  parseFrontmatter,
  projectNames,
  resumeLine,
  scannedFiles,
  slugPattern,
  ulidPattern,
  vaultRoot,
} from "./lib.mjs";

const hygieneRules = [
  { rule: "home-path", re: /\/home\/[A-Za-z0-9._-]+/g },
  { rule: "mount-path", re: /\/mnt\/[a-z]\//g },
  { rule: "users-path", re: /\/Users\/[A-Za-z0-9._-]+/g },
  { rule: "onedrive-path", re: /OneDrive[\\/]/g },
  { rule: "ipv4", re: /\b(?:(?:25[0-5]|2[0-4]\d|1?\d?\d)\.){3}(?:25[0-5]|2[0-4]\d|1?\d?\d)\b/g },
  { rule: "secret", re: /(?:sk-|ghp_|github_pat_|AKIA|xox[baprs]-|AIza)[A-Za-z0-9_-]{8,}/g },
];

const textExtensions = new Set([
  ".md", ".mjs", ".js", ".yml", ".yaml", ".json", ".txt", ".sh", ".gitignore",
]);

export function checkVault(root) {
  const findings = [];
  const files = scannedFiles(root);
  if (files.includes("_meta/local.md")) {
    findings.push(finding("_meta/local.md", 1, "tracked-local", "Machine-local bindings must stay gitignored"));
  }
  for (const file of files) {
    if (file === ".obsidian" || file.startsWith(".obsidian/")) {
      findings.push(finding(file, 1, "tracked-obsidian", "Personal Obsidian state must stay gitignored"));
    }
  }
  const markdown = new Map();
  for (const file of files) {
    const absolute = path.join(root, file);
    if (!existsSync(absolute) || !statSync(absolute).isFile()) continue;
    if (!isText(file)) continue;
    const text = readFileSync(absolute, "utf8");
    if (text.includes("\0")) continue;
    scanHygiene(file, text, findings);
    if (file.endsWith(".md")) markdown.set(file, text);
  }
  for (const [file, text] of markdown) scanWikilinks(root, file, text, files, findings);
  for (const project of projectNames(root)) checkProject(root, project, markdown, findings);
  checkHot(markdown.get("hot.md"), findings);
  return findings;
}

function checkProject(root, project, markdown, findings) {
  const base = `projects/${project}`;
  const required = ["PROJECT.md", "STATE.md", "TRAIN.md", "SHIPPED.md"];
  for (const name of required) {
    if (!markdown.has(`${base}/${name}`)) {
      findings.push(finding(`${base}/${name}`, 1, "missing-project-file", `Missing ${name}`));
    }
  }
  const state = markdown.get(`${base}/STATE.md`);
  if (state) {
    const lines = lineCount(state);
    if (lines > 40) {
      findings.push(finding(`${base}/STATE.md`, lines, "state-budget", `STATE.md has ${lines} lines; limit is 40`));
    }
  }
  const train = markdown.get(`${base}/TRAIN.md`);
  if (train) {
    if (!train.includes(resumeLine(project))) {
      findings.push(finding(`${base}/TRAIN.md`, 1, "resume-line", "TRAIN.md is missing the stable resume line"));
    }
    if (!train.includes(`![[projects/${project}/STATE]]`)) {
      findings.push(finding(`${base}/TRAIN.md`, 1, "state-embed", "TRAIN.md is missing the STATE embed"));
    }
  }
  const projectFile = markdown.get(`${base}/PROJECT.md`);
  let repo = null;
  if (projectFile) {
    try {
      repo = parseFrontmatter(projectFile).data.repo ?? null;
    } catch (error) {
      findings.push(finding(`${base}/PROJECT.md`, 1, "frontmatter", error.message));
    }
  }
  if (repo && state) checkGitHubStateLines(base, state, findings);
  checkBriefs(root, project, train, markdown, findings);
}

function checkGitHubStateLines(base, state, findings) {
  const baseline = state.match(/^- \*\*Baseline:\*\* `([0-9a-f]{40})`$/m);
  if (!baseline) {
    findings.push(finding(`${base}/STATE.md`, 1, "baseline", "Repo projects need a 40-character Baseline SHA"));
  }
  const open = state.match(/^- \*\*Open GitHub State:\*\* issues ([^;]+); pulls (.+)$/m);
  if (!open || !isIdList(open[1]) || !isIdList(open[2])) {
    findings.push(finding(`${base}/STATE.md`, 1, "github-state", "Open GitHub State must list issues and pulls"));
  }
  const worktree = state.match(/^- \*\*Worktree:\*\* (clean|dirty) \(`([0-9a-f]{40})`\)$/m);
  if (!worktree) {
    findings.push(finding(`${base}/STATE.md`, 1, "worktree", "Repo projects need a Worktree clean|dirty line"));
  }
}

function isIdList(value) {
  const text = value.trim();
  if (text === "none") return true;
  return text.split(/\s+/).every((part) => /^#\d+$/.test(part));
}

function checkBriefs(root, project, train, markdown, findings) {
  const prefix = `projects/${project}/briefs/`;
  for (const [file, text] of markdown) {
    if (!file.startsWith(prefix)) continue;
    let data;
    try {
      data = parseFrontmatter(text).data;
    } catch (error) {
      findings.push(finding(file, 1, "frontmatter", error.message));
      continue;
    }
    const archived = file.startsWith(`${prefix}archive/`);
    validateBrief(file, data, archived, findings);
    if (!train || !data.change_id) continue;
    const link = `[[projects/${project}/briefs/${data.change_id}]]`;
    const places = lanePlacements(train, link);
    if (archived) {
      if (places.length > 0) {
        findings.push(finding(file, 1, "archived-on-train", "Archived brief is still linked from TRAIN.md"));
      }
      continue;
    }
    if (places.length !== 1 || places[0] !== data.lane) {
      findings.push(finding(
        file,
        1,
        "lane-mismatch",
        `Brief lane ${data.lane ?? "missing"} appears in TRAIN.md lanes [${places.join(", ")}]`,
      ));
    }
  }
}

function validateBrief(file, data, archived, findings) {
  const slug = data.slug;
  const changeId = data.change_id;
  if (typeof slug !== "string" || !slugPattern.test(slug)) {
    findings.push(finding(file, 1, "slug", "Brief slug must be lowercase kebab-case"));
  }
  if (typeof changeId !== "string" || !slug || !changeId.startsWith(`${slug}-`)) {
    findings.push(finding(file, 1, "change-id", "change_id must be <slug>-<ulid>"));
    return;
  }
  const suffix = changeId.slice(slug.length + 1);
  if (!ulidPattern.test(suffix)) {
    findings.push(finding(file, 1, "ulid", "change_id suffix must be a 26-character lowercase ULID"));
  }
  const base = path.basename(file);
  if (archived) {
    if (data.status !== "archived") {
      findings.push(finding(file, 1, "archive-status", "Archived briefs need status: archived"));
    }
    if (!/^\d{4}-\d{2}-\d{2}-/.test(base) || base.slice(11) !== `${changeId}.md`) {
      findings.push(finding(file, 1, "archive-name", "Archive filename must be YYYY-MM-DD-<change_id>.md"));
    }
    if (!data.shipped_commit || !data.receipt_sha256) {
      findings.push(finding(file, 1, "archive-stamp", "Archived briefs need shipped_commit and receipt_sha256"));
    }
    return;
  }
  if (base !== `${changeId}.md`) {
    findings.push(finding(file, 1, "brief-name", "Brief filename must equal change_id"));
  }
  if (!lanes.includes(data.lane)) {
    findings.push(finding(file, 1, "lane", "lane must be now, next, later, or parked"));
  }
  if (data.status === "archived") {
    findings.push(finding(file, 1, "archive-status", "status archived belongs under briefs/archive/"));
  }
}

function lanePlacements(train, link) {
  const found = [];
  let lane = null;
  for (const line of markdownOutsideCode(train)) {
    const heading = line.match(/^##\s+(Now|Next|Later|Parked)\b/);
    if (heading) {
      lane = heading[1].toLowerCase();
      continue;
    }
    if (lane && line.includes(link)) found.push(lane);
  }
  return found;
}

function lineCount(text) {
  if (text.length === 0) return 0;
  const parts = text.split("\n");
  return text.endsWith("\n") ? parts.length - 1 : parts.length;
}

function checkHot(text, findings) {
  if (!text) {
    findings.push(finding("hot.md", 1, "missing-hot", "Missing hot.md"));
    return;
  }
  const words = text.split(/\s+/).filter(Boolean).length;
  if (words > 500) findings.push(finding("hot.md", 1, "hot-budget", `hot.md has ${words} words; limit is 500`));
}

function scanHygiene(file, text, findings) {
  const lines = text.split("\n");
  lines.forEach((line, index) => {
    for (const { rule, re } of hygieneRules) {
      re.lastIndex = 0;
      if (re.test(line)) findings.push(finding(file, index + 1, rule, `Public-repo hygiene violation (${rule})`));
    }
  });
}

function scanWikilinks(root, file, text, files, findings) {
  const lines = markdownOutsideCode(text);
  const linkRe = /!?\[\[([^\]|#]+)(?:#[^\]|]+)?(?:\|[^\]]+)?\]\]/g;
  lines.forEach((line, index) => {
    for (const match of line.matchAll(linkRe)) {
      const target = match[1].trim();
      if (!target || !resolveWikilink(root, target, files)) {
        findings.push(finding(file, index + 1, "wikilink", `Broken wikilink [[${target}]]`));
      }
    }
  });
}

function resolveWikilink(root, target, files) {
  if (target.startsWith("/") || target.split(/[\\/]/).includes("..")) return false;
  const relative = path.extname(target) ? target : `${target}.md`;
  const absolute = path.join(root, relative);
  if (files.includes(relative)) return true;
  if (existsSync(absolute) && statSync(absolute).isFile()) return true;
  if (!target.includes("/") && !path.extname(target)) {
    return files.some((file) => file.endsWith(".md") && path.basename(file, ".md") === target);
  }
  return false;
}

function isText(file) {
  if (file === ".gitignore") return true;
  return textExtensions.has(path.extname(file));
}

function finding(file, line, rule, message) {
  return { file, line, rule, message };
}

function main() {
  const { values } = parseArgs({ options: { root: { type: "string" } } });
  const root = path.resolve(values.root ?? vaultRoot());
  const findings = checkVault(root);
  for (const item of findings) console.error(`${item.file}:${item.line}: ${item.message}`);
  if (findings.length > 0) {
    console.error(`wiki-check failed (${findings.length})`);
    process.exitCode = 1;
    return;
  }
  console.log("wiki-check ok");
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}

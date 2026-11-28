#!/usr/bin/env node
import { existsSync, readFileSync, statSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import {
  datePattern,
  lanes,
  markdownOutsideCode,
  parseFrontmatter,
  projectNames,
  resumeLine,
  scannedFiles,
  slugPattern,
  ulidPattern,
  vaultRoot,
  yearMonthPattern,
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
  checkLogs(markdown, findings);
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
    if (!train.includes("```dataview")) {
      findings.push(finding(`${base}/TRAIN.md`, 1, "dataview-board", "TRAIN.md must render lanes with dataview blocks"));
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
  checkBriefs(project, markdown, findings);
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

function checkBriefs(project, markdown, findings) {
  const prefix = `projects/${project}/briefs/`;
  const seen = new Map();
  for (const [file, text] of markdown) {
    if (!file.startsWith(prefix)) continue;
    let data;
    try {
      data = parseFrontmatter(text).data;
    } catch (error) {
      findings.push(finding(file, 1, "frontmatter", error.message));
      continue;
    }
    const rel = file.slice(prefix.length);
    const parts = rel.split("/");
    validateBrief(file, project, parts, data, findings);
    if (data.change_id) {
      if (seen.has(data.change_id)) {
        findings.push(finding(file, 1, "duplicate-brief", `Duplicate change_id ${data.change_id} (also at ${seen.get(data.change_id)})`));
      } else {
        seen.set(data.change_id, file);
      }
    }
  }
}

function validateBrief(file, project, parts, data, findings) {
  const slug = data.slug;
  const changeId = data.change_id;
  if (data.project !== project) {
    findings.push(finding(file, 1, "project-mismatch", `Brief project ${data.project ?? "missing"} must match ${project}`));
  }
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
  const base = parts[parts.length - 1];
  if (base !== `${changeId}.md`) {
    findings.push(finding(file, 1, "brief-name", "Brief filename must stay invariant and equal <change_id>.md"));
  }
  if (parts.length === 3 && parts[0] === "shipped") {
    const ym = parts[1];
    if (!yearMonthPattern.test(ym)) {
      findings.push(finding(file, 1, "shipped-month", "Shipped briefs must live under briefs/shipped/YYYY-MM/<change_id>.md"));
    }
    if (data.lane !== "shipped" || data.status !== "shipped") {
      findings.push(finding(file, 1, "shipped-status", "Shipped briefs need lane: shipped and status: shipped"));
    }
    if (!data.shipped_date || !datePattern.test(String(data.shipped_date))) {
      findings.push(finding(file, 1, "shipped-date", "Shipped briefs need shipped_date: YYYY-MM-DD"));
    } else if (String(data.shipped_date).slice(0, 7) !== ym) {
      findings.push(finding(file, 1, "shipped-month-mismatch", `shipped_date ${data.shipped_date} does not match directory ${ym}`));
    }
    if (!data.shipped_commit || !data.receipt_sha256 || !data.summary) {
      findings.push(finding(file, 1, "shipped-stamp", "Shipped briefs need shipped_commit, receipt_sha256, and summary"));
    }
    return;
  }
  if (parts.length === 2 && lanes.includes(parts[0])) {
    const dirLane = parts[0];
    if (data.lane !== dirLane) {
      findings.push(finding(file, 1, "lane-mismatch", `Brief frontmatter lane ${data.lane ?? "missing"} does not match directory briefs/${dirLane}/`));
    }
    if (data.status === "shipped" || data.status === "archived") {
      findings.push(finding(file, 1, "shipped-status", "Shipped briefs belong under briefs/shipped/YYYY-MM/"));
    }
    return;
  }
  findings.push(finding(file, 1, "brief-location", "Brief must live in briefs/{now,next,later,parked}/<change_id>.md or briefs/shipped/YYYY-MM/<change_id>.md"));
}

function checkLogs(markdown, findings) {
  for (const [file, text] of markdown) {
    if (!file.startsWith("logs/")) continue;
    const parts = file.slice("logs/".length).split("/");
    if (parts.length !== 2 || !yearMonthPattern.test(parts[0]) || !/^\d{4}-\d{2}-\d{2}-[a-z0-9-]+\.md$/.test(parts[1])) {
      findings.push(finding(file, 1, "log-location", "Log entries must live in logs/YYYY-MM/YYYY-MM-DD-<slug>.md"));
      continue;
    }
    let data;
    try {
      data = parseFrontmatter(text).data;
    } catch (error) {
      findings.push(finding(file, 1, "frontmatter", error.message));
      continue;
    }
    if (data.type !== "log-entry" || !datePattern.test(String(data.date ?? "")) || !data.project || !data.summary) {
      findings.push(finding(file, 1, "log-frontmatter", "Log entries need type: log-entry, date, project, and summary"));
    } else if (String(data.date).slice(0, 7) !== parts[0]) {
      findings.push(finding(file, 1, "log-month-mismatch", `Log date ${data.date} does not match directory ${parts[0]}`));
    }
  }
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

#!/usr/bin/env node
/**
 * Standard YAML frontmatter linter and repair tool for Markdown files.
 * Uses the `yaml` package to enforce YAML 1.1 (Obsidian / js-yaml) and 1.2 validity,
 * unique keys, and zero inline `#` comment truncations across all vault Markdown files.
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseArgs } from "node:util";
import { safeVaultPath, scannedFiles, vaultRoot } from "./lib.mjs";

const YAML_VERSIONS = ["1.1", "1.2"];
const YAML11_BOOL_TRAP = /^(?:yes|no|on|off|y|n)$/i;

let cachedYaml;
async function loadYamlModule() {
  if (cachedYaml !== undefined) return cachedYaml;
  try {
    const mod = await import("yaml");
    cachedYaml = mod.default ?? mod;
  } catch {
    cachedYaml = null;
  }
  return cachedYaml;
}

/** Extract frontmatter span and normalized body metadata from a Markdown document. */
export function extractFrontmatter(text) {
  if (text.startsWith("\uFEFF")) {
    return { hasFrontmatter: true, error: "UTF-8 BOM before frontmatter delimiter", line: 1 };
  }
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const normalized = text.replace(/\r\n/g, "\n");
  if (!normalized.startsWith("---")) {
    return { hasFrontmatter: false, normalized, eol };
  }
  if (!normalized.startsWith("---\n")) {
    return { hasFrontmatter: true, error: "Opening frontmatter delimiter must be exactly --- followed by a newline", line: 1 };
  }
  if (normalized === "---\n" || normalized.startsWith("---\n---\n") || normalized === "---\n---") {
    return { hasFrontmatter: true, error: "Frontmatter block cannot be empty", line: 1 };
  }
  const endNewline = normalized.indexOf("\n---\n", 4);
  const endEof = endNewline >= 0 ? endNewline : (normalized.endsWith("\n---") ? normalized.length - 4 : -1);
  if (endEof < 0) {
    return { hasFrontmatter: true, error: "Unclosed YAML frontmatter block (missing closing ---)", line: 1 };
  }
  return {
    hasFrontmatter: true,
    yamlText: normalized.slice(4, endEof),
    suffix: normalized.slice(endEof),
    normalized,
    eol,
  };
}

function unquotedNeedsQuotes(val) {
  if (!val) return false;
  const isDouble = val.startsWith('"') && val.endsWith('"') && val.length >= 2;
  const isSingle = val.startsWith("'") && val.endsWith("'") && val.length >= 2;
  const isFlow = (val.startsWith("[") && val.endsWith("]")) || (val.startsWith("{") && val.endsWith("}"));
  if (isDouble || isSingle || isFlow) return false;
  return /:(?:\s|$)/.test(val) || /(?:^|\s)#/.test(val) || /^[&*!|>'"%@`,?{}\[\]]/.test(val) || /^-\s/.test(val);
}

function quoteScalar(val) {
  if (val.includes("\\") && !val.includes("\n") && !val.includes("\r")) {
    return `'${val.replaceAll("'", "''")}'`;
  }
  return JSON.stringify(val);
}

/** Repair simple unquoted scalar lines containing YAML-significant `: `, ` #`, or leading indicators. */
export function repairFrontmatterText(text) {
  const span = extractFrontmatter(text);
  if (!span.hasFrontmatter || span.error) return text;
  const lines = span.yamlText.split("\n");
  let changed = false;
  for (let i = 0; i < lines.length; i++) {
    const match = lines[i].match(/^([A-Za-z0-9_-]+:)(\s+)(.+)$/);
    if (!match) continue;
    const [, keyColon, ws, rawVal] = match;
    const val = rawVal.trim();
    if (unquotedNeedsQuotes(val)) {
      lines[i] = `${keyColon}${ws}${quoteScalar(val)}`;
      changed = true;
    }
  }
  if (!changed) return text;
  const rebuilt = `---\n${lines.join("\n")}${span.suffix}`;
  return span.eol === "\r\n" ? rebuilt.replace(/\n/g, "\r\n") : rebuilt;
}

function collectComments(YAML, node, out = []) {
  if (!node) return out;
  if (node.commentBefore) out.push({ line: 1, text: node.commentBefore });
  if (node.comment) out.push({ line: 1, text: node.comment });
  if (YAML.isMap(node)) {
    for (const pair of node.items) {
      collectComments(YAML, pair.key, out);
      collectComments(YAML, pair.value, out);
    }
  } else if (YAML.isSeq(node)) {
    for (const item of node.items) {
      collectComments(YAML, item, out);
    }
  }
  return out;
}

function lintLexicalFallback(yamlText) {
  const findings = [];
  const seen = new Set();
  const lines = yamlText.split("\n");
  let inList = false;
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    const fileLine = i + 2;
    if (!line.trim()) continue;
    if (/^\t/.test(line)) {
      findings.push({ line: fileLine, rule: "yaml-tabs", message: "Tabs are not allowed in YAML indentation" });
      continue;
    }
    if (inList && /^\s+-\s+/.test(line)) {
      continue;
    }
    const kv = line.match(/^([A-Za-z0-9_-]+):\s*(.*)$/);
    if (!kv) {
      findings.push({ line: fileLine, rule: "yaml-syntax", message: `Malformed frontmatter line: ${line}` });
      continue;
    }
    const [, key, rawVal] = kv;
    if (seen.has(key)) {
      findings.push({ line: fileLine, rule: "yaml-duplicate-key", message: `Duplicate frontmatter key: ${key}` });
    }
    seen.add(key);
    const val = rawVal.trim();
    inList = !val;
    if (!val) continue;
    if (unquotedNeedsQuotes(val)) {
      findings.push({
        line: fileLine,
        rule: /(?:^|\s)#/.test(val) ? "yaml-comment-truncation" : "yaml-unquoted-scalar",
        message: `Unquoted YAML scalar for "${key}" contains YAML-significant syntax; quote it`,
      });
    } else if (val.startsWith('"') && val.endsWith('"')) {
      try {
        JSON.parse(val);
      } catch {
        findings.push({ line: fileLine, rule: "yaml-syntax", message: `Invalid double-quoted YAML scalar for "${key}"` });
      }
    }
  }
  return findings;
}

/** Lint a single Markdown document's YAML frontmatter. */
export async function lintFrontmatterText(text, options = {}) {
  const span = extractFrontmatter(text);
  if (!span.hasFrontmatter) return [];
  if (span.error) {
    return [{ line: span.line ?? 1, rule: "frontmatter-delimiter", message: span.error }];
  }
  const YAML = options.yamlModule !== undefined ? options.yamlModule : await loadYamlModule();
  if (!YAML) {
    if (options.requireParser) {
      throw new Error('The "yaml" package is required (run: npm ci --ignore-scripts)');
    }
    return lintLexicalFallback(span.yamlText);
  }

  const findings = [];
  let checkedComments = false;
  for (const version of YAML_VERSIONS) {
    const doc = YAML.parseDocument(span.yamlText, {
      strict: true,
      uniqueKeys: true,
      version,
      lineCounter: new YAML.LineCounter(),
    });
    for (const err of doc.errors) {
      const line = (err.linePos?.[0]?.line ?? 0) + 1;
      findings.push({
        line,
        rule: `yaml-${version}-syntax`,
        message: err.message.split("\n")[0],
      });
    }
    if (!doc.errors.length && !YAML.isMap(doc.contents)) {
      findings.push({ line: 2, rule: "frontmatter-type", message: "YAML frontmatter root must be a key/value mapping" });
    }
    if (!checkedComments && doc.contents) {
      checkedComments = true;
      const comments = collectComments(YAML, doc.contents, []);
      if (doc.commentBefore) comments.push({ line: 1, text: doc.commentBefore });
      if (doc.comment) comments.push({ line: 1, text: doc.comment });
      if (comments.length > 0) {
        findings.push({
          line: 2,
          rule: "yaml-comment-truncation",
          message: `Unquoted "#" comment inside frontmatter (${comments[0].text.trim().slice(0, 60)}); quote values containing "#"`,
        });
      }
    }
    if (version === "1.1" && YAML.isMap(doc.contents)) {
      for (const pair of doc.contents.items) {
        if (YAML.isScalar(pair.value) && typeof pair.value.source === "string" &&
            !pair.value.type?.startsWith("QUOTE") && YAML11_BOOL_TRAP.test(pair.value.source.trim())) {
          findings.push({
            line: 2,
            rule: "yaml-1.1-bool-trap",
            message: `Unquoted "${pair.value.source.trim()}" parses as a boolean in Obsidian (YAML 1.1); quote it or use true/false`,
          });
        }
      }
    }
    if (findings.length > 0) break;
  }
  return findings;
}

function listMarkdownFiles(root) {
  if (existsSync(path.join(root, ".git"))) {
    return scannedFiles(root).files.filter((file) => file.endsWith(".md"));
  }
  const out = [];
  const walk = (dir, relBase) => {
    for (const entry of readdirSync(dir, { withFileTypes: true })) {
      if (entry.name === ".git" || entry.name === "node_modules") continue;
      const rel = relBase ? `${relBase}/${entry.name}` : entry.name;
      if (entry.isDirectory()) walk(path.join(dir, entry.name), rel);
      else if (entry.isFile() && entry.name.endsWith(".md")) out.push(rel);
    }
  };
  walk(root, "");
  return out.sort();
}

/** Lint (and optionally repair) all Markdown files in the vault. */
export async function lintVaultFrontmatter(root, options = {}) {
  const yamlModule = options.yamlModule !== undefined ? options.yamlModule : await loadYamlModule();
  if (options.requireParser && !yamlModule) {
    throw new Error('The "yaml" package is required (run: npm ci --ignore-scripts)');
  }
  const files = listMarkdownFiles(root);
  const findings = [];
  const fixed = [];
  for (const file of files) {
    const abs = existsSync(path.join(root, ".git")) ? safeVaultPath(root, file) : path.join(root, file);
    if (!existsSync(abs)) continue;
    let text = readFileSync(abs, "utf8");
    if (options.fix) {
      const repaired = repairFrontmatterText(text);
      if (repaired !== text) {
        writeFileSync(abs, repaired, "utf8");
        text = repaired;
        fixed.push(file);
      }
    }
    const issues = await lintFrontmatterText(text, { ...options, yamlModule });
    for (const issue of issues) {
      findings.push({ file, ...issue });
    }
  }
  return { filesScanned: files.length, fixed, findings };
}

const helpText = `Usage:
  node scripts/frontmatter-lint.mjs [--root <dir>] [--fix] [--require-parser] [--help]

Options:
  --root <dir>       Vault root directory (default: repository root)
  --fix              Auto-quote simple unquoted YAML scalars (: , #, indicators)
  --require-parser   Fail if the standard "yaml" npm package is unavailable
  -h, --help         Show this help message
`;

async function main() {
  const { values } = parseArgs({
    options: {
      root: { type: "string" },
      fix: { type: "boolean", default: false },
      "require-parser": { type: "boolean", default: false },
      help: { type: "boolean", short: "h", default: false },
    },
  });
  if (values.help) {
    console.log(helpText.trimEnd());
    return;
  }
  const root = path.resolve(values.root ?? vaultRoot());
  const { filesScanned, fixed, findings } = await lintVaultFrontmatter(root, {
    fix: values.fix,
    requireParser: values["require-parser"],
  });
  for (const file of fixed) {
    console.log(`FIXED ${file}`);
  }
  for (const item of findings) {
    console.error(`FAIL ${item.file}:${item.line} [${item.rule}]: ${item.message}`);
  }
  if (findings.length > 0) {
    console.error(`frontmatter-lint failed (${findings.length} error(s) across ${filesScanned} markdown files)`);
    process.exitCode = 1;
    return;
  }
  console.log(`frontmatter-lint ok (${filesScanned} markdown files)`);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  await main();
}

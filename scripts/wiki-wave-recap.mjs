import { constants, closeSync, fstatSync, openSync, readSync } from "node:fs";
import path from "node:path";
import { assertFileSnapshot, atomicWrite, briefIdClaims, fileSnapshot, generateChangeId, lanes,
  markdownOutsideCode, projectNames, safeVaultPath, sha256Hex, slugPattern, validCalendarDate } from "./lib.mjs";
import { readLaneBriefs, readShippedBriefs, requireProject } from "./wiki.mjs";

const digestPattern = /^[a-f0-9]{64}$/;
const evidencePath = /^(?:[a-zA-Z0-9_-]+\/)*[a-zA-Z0-9_-]+\.json$/;
const maxEvidenceBytes = 1024 * 1024;
const operational = {
  receipt_retry: "Investigate the cause of receipt retries.",
  cli_error: "Reproduce and correct the CLI error with a local fixture.",
  schema_error: "Add a targeted fixture for the schema error.",
  shell_startup_race: "Verify shell readiness before sending a request.",
  headroom_near_miss: "Review observed headroom and the approved scheduling bounds.",
  overlap_collision: "Check whether narrower concrete scopes can avoid the collision.",
};
const governance = {
  goal_drift: "Review the observed goal drift.",
  scope_drift: "Review the observed scope drift.",
  invariant_drift: "Review the observed invariant drift.",
  ci_failure: "Review the recorded CI failure.",
  security_finding: "Review the recorded security finding.",
  governance_observation: "Review the prospective governance change.",
};

function readRegular(file) {
  const fd = openSync(file, constants.O_RDONLY | constants.O_NOFOLLOW | constants.O_NONBLOCK);
  try {
    const stat = fstatSync(fd);
    if (!stat.isFile() || stat.size > maxEvidenceBytes) throw new Error("Invalid evidence file");
    const bytes = Buffer.alloc(stat.size + 1);
    let length = 0;
    while (length < bytes.length) {
      const read = readSync(fd, bytes, length, bytes.length - length, null);
      if (!read) break;
      length += read;
    }
    if (length !== stat.size) throw new Error("Evidence changed while reading");
    return bytes.subarray(0, length);
  } finally {
    closeSync(fd);
  }
}

function validEvidencePath(source) {
  return typeof source === "string" && source.length <= 240 && evidencePath.test(source);
}

function readEvidence(root, source) {
  if (!validEvidencePath(source)) throw new Error("Invalid wave evidence path");
  return readRegular(safeVaultPath(root, source));
}

function readVerificationRecord(root, source) {
  if (!validEvidencePath(source)) throw new Error("Invalid wave evidence path");
  let bytes;
  try {
    bytes = readEvidence(root, source);
  } catch (error) {
    const category = error.code === "ENOENT" ? "missing" : "unreadable";
    throw new Error(`Wave verification record ${source}: ${category}`);
  }
  try {
    return { bytes, record: JSON.parse(bytes) };
  } catch {
    throw new Error(`Wave verification record ${source}: malformed JSON`);
  }
}

function auditFriction(root, record, inlineBytes) {
  const { source, sha256 } = record.friction_log;
  const evidence = { source, sha256 };
  const unavailable = (reason) => ({ status: "unavailable", evidence, reason, receipt_retries: null, counts: null });
  let bytes;
  try {
    bytes = inlineBytes ?? readEvidence(root, source);
  } catch (error) {
    return unavailable(error.code === "ENOENT" ? "missing" : "unreadable");
  }
  if (sha256Hex(bytes) !== sha256) return unavailable("digest_mismatch");
  try {
    const log = JSON.parse(bytes);
    const counts = Object.fromEntries([...Object.keys(operational), ...Object.keys(governance)].map((key) => [key, 0]));
    if (log.schema_version !== 1 || log.project !== record.project || log.wave_id !== record.wave_id ||
        log.complete !== true || !Array.isArray(log.events)) return unavailable("incomplete_or_invalid");
    for (const kind of log.events) {
      if (typeof kind !== "string" || !Object.hasOwn(counts, kind)) return unavailable("incomplete_or_invalid");
      counts[kind] += 1;
    }
    return { status: "measured", evidence, receipt_retries: counts.receipt_retry, counts };
  } catch {
    return unavailable("incomplete_or_invalid");
  }
}

function candidate(record, kind, count, evidence, isGovernance) {
  const slug = `wave-${kind.replaceAll("_", "-")}`;
  // Repeated audits of the same wave identity, closure date and event kind share an ID.
  const identity = sha256Hex(JSON.stringify([record.project, record.wave_id, kind]));
  const id = generateChangeId(slug, Date.parse(`${record.date}T00:00:00Z`), Buffer.from(identity.slice(0, 20), "hex"));
  return {
    change_id: id, slug, kind, count, evidence,
    status: isGovernance ? "observation" : "brief",
    gate: isGovernance ? "human-required" : "full-delivery",
    detail: isGovernance ? governance[kind] : operational[kind],
  };
}

const maxPitfallsTarget = 15;
const pitfallsPath = "runbooks/pitfalls.md";
// Wave recap and close pass the pruning snapshot directly to the audit.
// Keep the shipped IDs with that snapshot instead of caching across runs.
const shippedIdsByPitfallsContent = new WeakMap();

function shippedPitfallIds(root, shipments) {
  const projects = projectNames(root, () => {});
  const shippedIds = new Set(shipments.map(({ changeId }) => changeId));
  for (const project of projects) {
    try {
      for (const brief of readShippedBriefs(root, project)) {
        for (const id of briefIdClaims(brief)) shippedIds.add(id);
      }
    } catch (error) {
      console.warn(`Warning: unable to read shipped briefs for ${project} during pitfalls audit: ${error.message}`);
    }
  }
  return shippedIds;
}

function auditPitfalls(root, shipments, content, shippedIds) {
  let text = content?.toString("utf8");
  try {
    text ??= readRegular(safeVaultPath(root, pitfallsPath)).toString("utf8");
  } catch (error) {
    if (error.code === "ENOENT") {
      return { active_count: 0, target_max: maxPitfallsTarget, untracked_count: 0, shipped_fix_links: [], needs_pruning: false };
    }
    throw error;
  }
  const { rules } = parsePitfallRules(text, shippedIds ?? shippedPitfallIds(root, shipments));
  let active_count = 0;
  let untracked_count = 0;
  const shippedFixSet = new Set();
  for (const { ids, external, prunable } of rules) {
    active_count += 1;
    if (!external && ids.length === 0) untracked_count += 1;
    if (prunable) for (const id of ids) shippedFixSet.add(id);
  }
  const shipped_fix_links = [...shippedFixSet].sort();
  return {
    active_count,
    target_max: maxPitfallsTarget,
    untracked_count,
    shipped_fix_links,
    needs_pruning: active_count > maxPitfallsTarget || untracked_count > 0 || shipped_fix_links.length > 0,
  };
}

function parsePitfallRules(text, shippedIds) {
  const lines = text.match(/[^\n]*\n|[^\n]+$/g) ?? [];
  const markdown = markdownOutsideCode(text);
  const heading = markdown.findIndex((line) => /^## Active Rules\s*$/.test(line));
  // Older runbooks have a single numbered list beneath the title.
  const start = heading < 0 ? 0 : heading + 1;
  const nextHeading = markdown.findIndex((line, index) => index >= start && /^#{1,2}\s/.test(line) &&
    (heading >= 0 || /^##\s/.test(line)));
  const end = nextHeading < 0 ? lines.length : nextHeading;
  const rules = [];
  for (let index = start; index < end;) {
    const first = index++;
    const match = markdown[first] && /^(\d+)\.[ \t]+\S/.exec(lines[first]);
    if (!match) continue;

    for (let next = index; next < end; next += 1) {
      const line = lines[next];
      if (!line.trim()) continue;
      const visible = markdown[next].trimEnd();
      if (/^[ \t]*#{1,6}(?:[ \t]|$)/.test(visible)) break;
      if (!/^[ \t]/.test(line)) {
        // Lazy continuations are adjacent prose. A blank line or a new Markdown block ends them.
        // The Markdown mask also hides fence markers, so check unindented fences separately.
        // List markers survive inline-code masking, but their trailing whitespace may be trimmed.
        const listMarker = markdown[next] && /^(?:\d+[.)]|[-+*])[ \t]/.test(line);
        if (next !== index || /^(?:`{3}|~{3})/.test(line) ||
          listMarker || /^(?:>|<[A-Za-z/!?]|([-*_])(?:[ \t]*\1){2,}$)/.test(visible) ||
          /^(?:=+|-+)$/.test(markdown[next + 1]?.trimEnd() ?? "")) break;
      }
      index = next + 1;
    }
    const rule = lines.slice(first, index).join("");
    const ids = [...new Set([...rule.matchAll(/\[fix:\s*\[\[([^\]|]+)(?:\|[^\]]+)?\]\]\]/g)]
      .map((match) => match[1].trim()))];
    const external = rule.includes("[external]");
    const prunable = !external && ids.length > 0 && ids.every((id) => shippedIds.has(id));
    rules.push({ first, end: index, number: Number(match[1]), rule: rule.trimEnd(), ids, external, prunable });
  }
  return { lines, rules };
}

export function planPitfallsPrune(root, shipments = [], sharedShippedIds) {
  const file = safeVaultPath(root, pitfallsPath);
  let original;
  try {
    original = fileSnapshot(file);
  } catch (error) {
    if (error.code === "ENOENT") return { pruned_rules: [], commit_paths: [] };
    throw error;
  }
  const shippedIds = sharedShippedIds ?? shippedPitfallIds(root, shipments);
  const { lines, rules } = parsePitfallRules(original.bytes.toString("utf8"), shippedIds);
  const pruned_rules = [];
  let remaining = 0;
  const retained = [];
  let cursor = 0;
  for (const { first, end, number, rule, ids, prunable } of rules) {
    retained.push(...lines.slice(cursor, first));
    if (prunable) {
      pruned_rules.push({ number, change_ids: ids, rule });
    } else {
      retained.push(lines[first].replace(/^\d+/, String(++remaining)), ...lines.slice(first + 1, end));
    }
    cursor = end;
  }
  const content = pruned_rules.length ? Buffer.from(retained.concat(lines.slice(cursor)).join("")) : original.bytes;
  shippedIdsByPitfallsContent.set(content, { root, shippedIds, shipmentIds: shipments.map(({ changeId }) => changeId) });
  if (!pruned_rules.length) return { pruned_rules, commit_paths: [], content };
  return {
    pruned_rules, commit_paths: [pitfallsPath], content,
    apply() {
      atomicWrite(file, content, { beforeAttempt() {
        safeVaultPath(root, pitfallsPath);
        assertFileSnapshot(file, original);
      } });
    },
  };
}

export const RETROSPECTIVE_KEYS = [
  "speed_critical_path",
  "preventable_roundtrips",
  "token_efficiency",
  "unexpected_footguns",
  "headroom_pressure",
  "unnecessary_interruptions",
  "plan_overhaul_actions",
];

export function validateRetrospective(input) {
  if (input === undefined || input === null) {
    return { retrospective: null, missing: [...RETROSPECTIVE_KEYS] };
  }
  if (typeof input !== "object" || Array.isArray(input)) {
    throw new Error("Expected retrospective payload to be a JSON object.");
  }
  const retrospective = {};
  const missing = [];
  for (const key of RETROSPECTIVE_KEYS) {
    const val = input[key];
    if (typeof val === "string" && val.trim().length > 0) {
      retrospective[key] = val.trim();
    } else if (Array.isArray(val) && val.length > 0 && val.every((item) => typeof item === "string" && item.trim().length > 0)) {
      retrospective[key] = val.map((item) => item.trim());
    } else {
      missing.push(key);
    }
  }
  return { retrospective, missing };
}

export function auditWave(root, { project, evidenceRoot, waveRecord, retrospective, inlineEvidence, shipments = [], pitfallsContent } = {}) {
  requireProject(root, project, "wave-recap", projectNames(root, () => {}));
  if (!path.isAbsolute(evidenceRoot ?? "")) throw new Error("An absolute --evidence-root is required");
  const { bytes, record } = inlineEvidence
    ? { bytes: inlineEvidence.verification, record: JSON.parse(inlineEvidence.verification) }
    : readVerificationRecord(evidenceRoot, waveRecord);
  if (record?.schema_version !== 1 || record.project !== project ||
      typeof record.wave_id !== "string" || record.wave_id.length > 100 || !slugPattern.test(record.wave_id) ||
      !validCalendarDate(record.date) || record.date < "1970-01-01" || !["completed", "halted"].includes(record.state) ||
      !validEvidencePath(record.friction_log?.source) || typeof record.friction_log.sha256 !== "string" ||
      !digestPattern.test(record.friction_log.sha256)) throw new Error(`Wave verification record ${waveRecord}: invalid closed record`);
  const evidence = { source: waveRecord, sha256: sha256Hex(bytes) };
  const friction = auditFriction(evidenceRoot, record, inlineEvidence?.friction);
  const candidates = Object.entries(friction.counts ?? {}).filter(([, count]) => count > 0)
    .map(([kind, count]) => candidate(record, kind, count, friction.evidence, Object.hasOwn(governance, kind)));
  const provisional_hints = candidates.filter(({ status }) => status === "brief")
    .map(({ change_id, kind, count, evidence }) => ({ change_id, kind, count, evidence }));
  const snapshot = shippedIdsByPitfallsContent.get(pitfallsContent);
  const sameShipments = snapshot?.shipmentIds.length === shipments.length &&
    shipments.every(({ changeId }, index) => changeId === snapshot.shipmentIds[index]);
  const shippedIds = snapshot?.root === root && sameShipments ? snapshot.shippedIds : undefined;
  const pitfalls_audit = auditPitfalls(root, shipments, pitfallsContent, shippedIds);
  const retroSource = retrospective !== undefined ? retrospective : record.retrospective;
  const retroCheck = retroSource !== undefined ? validateRetrospective(retroSource) : null;
  return {
    schema_version: 1, project, wave_id: record.wave_id, date: record.date, state: record.state,
    authority: "none", evidence, friction, candidates, provisional_hints, pitfalls_audit,
    ...(retroCheck && {
      retrospective: retroCheck.retrospective,
      ...(retroCheck.missing.length > 0 && { missing_retrospective_questions: retroCheck.missing }),
    }),
  };
}

function laterBrief(recap, item) {
  const fields = {
    title: `Wave feedback — ${item.kind.replaceAll("_", " ")}`, type: "brief", project: recap.project,
    slug: item.slug, change_id: item.change_id, github_issue: "null", lane: "later",
    status: item.status, gate: item.gate, track: "loop-improvement", updated: recap.date,
  };
  return ["---", ...Object.entries(fields).map(([key, value]) => `${key}: ${value}`), "---", "",
    `# ${fields.title}`, "", item.detail, "",
    `Wave ${recap.wave_id} recorded ${item.count} event(s).`,
    `Verification record: ${recap.evidence.source} (SHA-256 ${recap.evidence.sha256})`,
    `Friction log: ${item.evidence.source} (SHA-256 ${item.evidence.sha256})`, "",
    "## Scope", "", "Verify the evidence and establish concrete scope before promotion.", "",
    "## Hard Invariants", "", "Preserve all applicable approvals, independent review, CI and security gates.", "",
  ].join("\n");
}

export function prepareWaveRecap(root, recap, { writeRecap, writeBriefs, pruning }) {
  const { project, wave_id: wave } = recap;
  const pending = new Map();
  const add = (relative, content, acceptExisting = () => false) => {
    const file = safeVaultPath(root, relative);
    try {
      const existing = readRegular(file).toString("utf8");
      if (existing !== content && !acceptExisting(existing)) throw new Error("Wave output already exists with different content");
    } catch (error) {
      if (error.code !== "ENOENT") throw error;
      pending.set(relative, { file, content });
    }
  };
  if (writeRecap) {
    add(`logs/wave-recaps/${project}/${wave}.json`, `${JSON.stringify(recap, null, 2)}\n`, (existing) => {
      if (!pruning) return false;
      // An existing recap retains its historical audit when pruning is run later.
      const previous = JSON.parse(existing);
      return JSON.stringify({ ...previous, pitfalls_audit: recap.pitfalls_audit }) === JSON.stringify(recap);
    });
  }
  if (writeBriefs && recap.candidates.length) {
    const occupied = new Map();
    const briefs = [...lanes.flatMap((lane) => readLaneBriefs(root, project, lane, { includeInvalid: true })),
      ...readShippedBriefs(root, project)];
    for (const brief of briefs) {
      for (const id of briefIdClaims(brief)) {
        if (!occupied.has(id)) occupied.set(id, []);
        occupied.get(id).push(brief.file);
      }
    }
    for (const item of recap.candidates) {
      const relative = `projects/${project}/briefs/later/${item.change_id}.md`;
      const claims = occupied.get(item.change_id) ?? [];
      if (claims.length && (claims.length !== 1 || claims[0] !== safeVaultPath(root, relative))) {
        throw new Error("Wave candidate identity already exists outside its expected later brief");
      }
      add(relative, laterBrief(recap, item));
    }
  }
  return {
    commitPaths: [...pending.keys()],
    apply() {
      for (const { file, content } of pending.values()) atomicWrite(file, content, { createOnly: true });
    },
  };
}

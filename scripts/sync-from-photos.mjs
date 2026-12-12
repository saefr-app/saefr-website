#!/usr/bin/env node
// Syncs docs + roadmap from saefr-app/saefr-photos into this website repo.
//
// Usage:
//   node scripts/sync-from-photos.mjs [--check] [--ref=<branch|tag|sha>]
//   SAEFR_PHOTOS_REF=<ref> node scripts/sync-from-photos.mjs
//
// The manifest below is locked: 7 MDX docs + roadmap.json. ADRs under
// docs/decisions/* are deliberately NOT synced (repo-only); links to them
// are rewritten to pinned GitHub blob URLs.
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { dirname, join, posix } from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = join(dirname(fileURLToPath(import.meta.url)), "..");
const PHOTOS_REPO = "saefr-app/saefr-photos";
const DOCS_PREFIX = "apps/docs/src/content/docs/";

const MANIFEST = [
  {
    source: "docs/deployment/docker-compose.md",
    dest: `${DOCS_PREFIX}02-install/docker-compose.mdx`,
    kind: "mdx",
    title: "Docker Compose (Recommended)",
    description:
      "Self-host Saefr Photos with the HTTPS-first Docker Compose stack (PostgreSQL 18, Redis, BullMQ worker, Caddy).",
  },
  {
    source: "docs/storage-operations.md",
    dest: `${DOCS_PREFIX}04-administration/storage-operations.mdx`,
    kind: "mdx",
    title: "Storage Operations",
    description: "How Saefr Photos binds to and protects your local ext4 storage.",
  },
  {
    source: "docs/database-migrations.md",
    dest: `${DOCS_PREFIX}04-administration/database-migrations.mdx`,
    kind: "mdx",
    title: "Database Migrations",
    description: "How to apply Saefr Photos database migrations safely.",
  },
  {
    source: "docs/architecture.md",
    dest: `${DOCS_PREFIX}05-architecture-and-contributions/architecture.mdx`,
    kind: "mdx",
    title: "Architecture",
    description:
      "How the Saefr Photos services, storage bindings, and background queue fit together, as implemented.",
  },
  {
    source: "docs/local-setup.md",
    dest: `${DOCS_PREFIX}05-architecture-and-contributions/local-setup.mdx`,
    kind: "mdx",
    title: "Local Setup",
    description: "Run Saefr Photos locally from source for development and testing.",
  },
  {
    source: "docs/roadmap.md",
    dest: `${DOCS_PREFIX}06-roadmap-and-faq/roadmap.mdx`,
    kind: "mdx",
    title: "Roadmap",
    description: "What ships in the Saefr Photos Alpha today and what is planned next.",
  },
  {
    source: "docs/post-alpha-backlog.md",
    dest: `${DOCS_PREFIX}06-roadmap-and-faq/post-alpha-backlog.mdx`,
    kind: "mdx",
    title: "Post-Alpha Backlog",
    description: "Post-Alpha work deferred from v0.1.0-alpha, tracked by GitHub issue (#44–#52).",
  },
  {
    source: "docs/roadmap.json",
    dest: "apps/web/src/data/roadmap.json",
    kind: "json",
  },
];

const BANNER =
  "{/* AUTO-GENERATED from saefr-app/saefr-photos. Run npm run sync:docs instead of editing directly. */}";

function fail(message) {
  console.error(`sync-from-photos: ${message}`);
  process.exit(1);
}

// ---------- ref / args ----------
function parseArgs(argv) {
  let check = false;
  let ref = process.env.SAEFR_PHOTOS_REF || "main";
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === "--check") {
      check = true;
    } else if (arg.startsWith("--ref=")) {
      ref = arg.slice("--ref=".length);
    } else if (arg === "--ref") {
      if (i + 1 >= argv.length) fail("--ref requires a value");
      ref = argv[++i];
    } else {
      fail(`unknown argument "${arg}" (usage: node scripts/sync-from-photos.mjs [--check] [--ref=<ref>])`);
    }
  }
  if (!/^[A-Za-z0-9._/-]+$/.test(ref)) {
    fail(`invalid ref "${ref}": must match ^[A-Za-z0-9._/-]+$`);
  }
  return { check, ref };
}

// ---------- fetch ----------
async function fetchRaw(sourcePath, ref) {
  const apiUrl = `https://api.github.com/repos/${PHOTOS_REPO}/contents/${sourcePath}?ref=${encodeURIComponent(ref)}`;
  const headers = { Accept: "application/vnd.github.raw+json" };
  const token = process.env.GITHUB_TOKEN;
  if (token) headers.Authorization = `Bearer ${token}`;

  let res;
  try {
    res = await fetch(apiUrl, { headers });
  } catch (error) {
    fail(`failed to fetch ${sourcePath} @ ${ref} via GitHub Contents API: ${error.message}`);
  }

  const rateLimited =
    res.status === 403 || res.status === 429;
  if (rateLimited) {
    const body = await res.clone().text().catch(() => "");
    const remaining = res.headers.get("x-ratelimit-remaining");
    if (remaining === "0" || /rate limit/i.test(body)) {
      return fetchRawFallback(sourcePath, ref);
    }
  }
  if (!res.ok) {
    fail(
      `failed to fetch ${sourcePath} @ ${ref}: GitHub Contents API returned HTTP ${res.status} (${apiUrl})`,
    );
  }
  return await res.text();
}

async function fetchRawFallback(sourcePath, ref) {
  const url = `https://raw.githubusercontent.com/${PHOTOS_REPO}/${ref}/${sourcePath}`;
  let res;
  try {
    res = await fetch(url);
  } catch (error) {
    fail(`failed to fetch ${sourcePath} @ ${ref} via raw.githubusercontent.com: ${error.message}`);
  }
  if (!res.ok) {
    fail(`failed to fetch ${sourcePath} @ ${ref}: raw.githubusercontent.com returned HTTP ${res.status} (${url})`);
  }
  return await res.text();
}

// ---------- roadmap.json validation ----------
const ID_PATTERN = /^[a-z0-9-]+$/;
const VERSION_PATTERN = /^v[0-9]+\.[0-9]+\.[0-9]+(?:-[0-9A-Za-z-.]+)?$/;
const PHASE_FIELDS = ["id", "name", "period", "version", "status", "released", "summary", "items"];
const POINT_FIELDS = ["title", "detail"];

function isPlainObject(v) {
  return typeof v === "object" && v !== null && !Array.isArray(v);
}
function checkKeys(obj, allowed, where) {
  for (const k of Object.keys(obj)) if (!allowed.includes(k)) fail(`${where}: unknown field "${k}"`);
  for (const k of allowed) if (!(k in obj)) fail(`${where}: missing required field "${k}"`);
}
function checkNonEmptyString(v, where) {
  if (typeof v !== "string") fail(`${where}: must be a string`);
  if (v.trim() === "") fail(`${where}: must not be empty`);
}

function validateRoadmap(data) {
  if (!isPlainObject(data)) fail("roadmap.json: top level must be an object");
  checkKeys(data, ["version", "phases"], "roadmap.json");
  if (data.version !== 1) fail(`roadmap.json: "version" must be 1, got ${JSON.stringify(data.version)}`);
  if (!Array.isArray(data.phases) || data.phases.length === 0) {
    fail('roadmap.json: "phases" must be a non-empty array');
  }
  const seen = new Set();
  data.phases.forEach((phase, i) => {
    const where = `roadmap.json phases[${i}]`;
    if (!isPlainObject(phase)) fail(`${where}: must be an object`);
    checkKeys(phase, PHASE_FIELDS, where);
    checkNonEmptyString(phase.id, `${where}.id`);
    if (!ID_PATTERN.test(phase.id)) fail(`${where}.id: "${phase.id}" must match ^[a-z0-9-]+$`);
    if (seen.has(phase.id)) fail(`${where}.id: duplicate id "${phase.id}"`);
    seen.add(phase.id);
    for (const f of ["name", "period", "status", "summary"]) checkNonEmptyString(phase[f], `${where}.${f}`);
    checkNonEmptyString(phase.version, `${where}.version`);
    if (!VERSION_PATTERN.test(phase.version)) fail(`${where}.version: "${phase.version}" is not a semver version`);
    if (typeof phase.released !== "boolean") fail(`${where}.released: must be a boolean`);
    if (!Array.isArray(phase.items) || phase.items.length === 0) fail(`${where}.items: must be a non-empty array`);
    phase.items.forEach((point, j) => {
      const pw = `${where}.items[${j}]`;
      if (!isPlainObject(point)) fail(`${pw}: must be an object`);
      checkKeys(point, POINT_FIELDS, pw);
      checkNonEmptyString(point.title, `${pw}.title`);
      checkNonEmptyString(point.detail, `${pw}.detail`);
    });
  });
}

// ---------- MDX transform ----------
function docsRoute(dest) {
  const rel = dest.slice(DOCS_PREFIX.length).replace(/\.mdx$/, "");
  return `/${rel}/`;
}

const routeBySource = new Map(
  MANIFEST.filter((e) => e.kind === "mdx").map((e) => [e.source, docsRoute(e.dest)]),
);

function rewriteLinkTarget(target, sourcePath, ref) {
  if (
    target === "" ||
    target.startsWith("#") ||
    target.startsWith("/") ||
    /^[a-zA-Z][a-zA-Z0-9+.-]*:/.test(target) // scheme: http:, https:, mailto:, data:
  ) {
    return target;
  }
  const hashIndex = target.indexOf("#");
  const pathPart = hashIndex === -1 ? target : target.slice(0, hashIndex);
  const anchor = hashIndex === -1 ? "" : target.slice(hashIndex);
  if (pathPart === "") return target;

  const sourceDir = posix.dirname(sourcePath);
  let resolved = posix.normalize(posix.join(sourceDir, pathPart));
  if (resolved.startsWith("./")) resolved = resolved.slice(2);

  const route = routeBySource.get(resolved);
  if (route) return route + anchor;
  return `https://github.com/${PHOTOS_REPO}/blob/${ref}/${resolved}${anchor}`;
}

function rewriteLinks(segment, sourcePath, ref) {
  return segment.replace(
    /(!?\[[^\]]*\]\()([^)\s]+)((?:\s+"[^"]*")?)(\))/g,
    (_m, prefix, target, title, suffix) =>
      `${prefix}${rewriteLinkTarget(target, sourcePath, ref)}${title}${suffix}`,
  );
}

function escapeMdx(segment) {
  return segment.replace(/(^|[^\\])([<{}])/g, (_m, before, ch) => `${before}\\${ch}`);
}

// Split a non-fence chunk into inline-code / non-code parts and transform only the latter.
function transformProseChunk(chunk, sourcePath, ref) {
  const parts = chunk.split(/(`[^`]*`)/g);
  return parts
    .map((part, idx) => (idx % 2 === 1 ? part : escapeMdx(rewriteLinks(part, sourcePath, ref))))
    .join("");
}

function transformOutsideFences(text, sourcePath, ref) {
  const lines = text.split("\n");
  let inFence = false;
  let fenceMarker = null;
  const out = [];
  let proseBuffer = [];
  const flush = () => {
    if (proseBuffer.length) {
      out.push(transformProseChunk(proseBuffer.join("\n"), sourcePath, ref));
      proseBuffer = [];
    }
  };
  for (const line of lines) {
    const fenceMatch = line.match(/^\s*(```+|~~~+)/);
    if (fenceMatch) {
      const marker = fenceMatch[1][0];
      if (!inFence) {
        flush();
        inFence = true;
        fenceMarker = marker;
      } else if (marker === fenceMarker) {
        inFence = false;
        fenceMarker = null;
      }
      out.push(line);
      continue;
    }
    if (inFence) out.push(line);
    else proseBuffer.push(line);
  }
  flush();
  return out.join("\n");
}

function stripFrontmatterAndH1(text) {
  let body = text;
  if (body.startsWith("---\n") || body.startsWith("---\r\n")) {
    const end = body.indexOf("\n---", body.indexOf("\n") + 1);
    if (end !== -1) {
      const after = body.slice(end + 1);
      const nl = after.indexOf("\n");
      body = nl === -1 ? "" : after.slice(nl + 1);
    }
  }
  const lines = body.split("\n");
  let i = 0;
  while (i < lines.length && lines[i].trim() === "") i++;
  if (i < lines.length && lines[i].startsWith("# ")) {
    lines.splice(i, 1);
  }
  while (i < lines.length && lines[i].trim() === "") lines.splice(i, 1);
  return lines.join("\n").replace(/\n+$/, "\n");
}

function toMdx(rawText, entry, ref) {
  // 1. Normalize line endings, strip BOM, ensure trailing newline.
  let text = rawText.replace(/^\uFEFF/, "").replace(/\r\n/g, "\n").replace(/\r/g, "\n");
  if (!text.endsWith("\n")) text += "\n";
  // 2. Strip existing frontmatter + first leading H1.
  text = stripFrontmatterAndH1(text);
  // 3. Rewrite links; 4. escape bare MDX-breaking chars (outside code).
  text = transformOutsideFences(text, entry.source, ref);
  // 5. Deterministic frontmatter + ref-agnostic banner.
  const frontmatter = [
    "---",
    `title: ${JSON.stringify(entry.title)}`,
    `description: ${JSON.stringify(entry.description)}`,
    "---",
    "",
    BANNER,
    "",
  ].join("\n");
  return frontmatter + text;
}

// ---------- sidebar meta.json check ----------
function checkMetaCoverage() {
  const missing = [];
  for (const entry of MANIFEST.filter((e) => e.kind === "mdx")) {
    const folder = dirname(join(repoRoot, entry.dest));
    const slug = entry.dest.replace(/\.mdx$/, "").split("/").pop();
    const metaPath = join(folder, "meta.json");
    if (!existsSync(metaPath)) {
      missing.push(`${entry.dest}: no meta.json in its folder (missing slug "${slug}")`);
      continue;
    }
    let meta;
    try {
      meta = JSON.parse(readFileSync(metaPath, "utf8"));
    } catch (error) {
      fail(`cannot parse ${metaPath}: ${error.message}`);
    }
    const pages = Array.isArray(meta.pages) ? meta.pages : [];
    if (!pages.includes("...") && !pages.includes(slug)) {
      missing.push(`${entry.dest}: slug "${slug}" missing from ${metaPath.replace(repoRoot + "/", "")} pages`);
    }
  }
  return missing;
}

// ---------- main ----------
const { check, ref } = parseArgs(process.argv.slice(2));

// Compute every output in memory first (all-or-nothing).
const outputs = [];
for (const entry of MANIFEST) {
  const raw = await fetchRaw(entry.source, ref);
  if (entry.kind === "json") {
    let parsed;
    try {
      parsed = JSON.parse(raw.replace(/^\uFEFF/, ""));
    } catch (error) {
      fail(`cannot parse ${entry.source} @ ${ref}: ${error.message}`);
    }
    validateRoadmap(parsed); // aborts before any write if invalid
    outputs.push({ ...entry, content: JSON.stringify(parsed, null, 2) + "\n" });
  } else {
    outputs.push({ ...entry, content: toMdx(raw, entry, ref) });
  }
}

const metaMissing = checkMetaCoverage();

if (check) {
  const drifted = [];
  for (const out of outputs) {
    const destPath = join(repoRoot, out.dest);
    const current = existsSync(destPath) ? readFileSync(destPath, "utf8") : null;
    if (current !== out.content) drifted.push(out.dest);
  }
  if (drifted.length || metaMissing.length) {
    if (drifted.length) {
      console.error("sync-from-photos: drift detected, run `npm run sync:docs`:");
      for (const f of drifted) console.error(`  - ${f}`);
    }
    for (const m of metaMissing) console.error(`sync-from-photos: sidebar meta.json: ${m}`);
    process.exit(1);
  }
  console.log(`sync-from-photos: all ${outputs.length} synced files in sync with ${PHOTOS_REPO}@${ref}`);
} else {
  for (const out of outputs) {
    writeFileSync(join(repoRoot, out.dest), out.content, "utf8");
    console.log(`synced ${out.source} -> ${out.dest}`);
  }
  console.log(`sync-from-photos: synced ${outputs.length} files from ${PHOTOS_REPO}@${ref}`);
  if (metaMissing.length) {
    for (const m of metaMissing) console.error(`sync-from-photos: sidebar meta.json: ${m}`);
    fail("sidebar meta.json is missing synced page slug(s); add them to the folder meta.json (see list above)");
  }
}

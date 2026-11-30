#!/usr/bin/env node
// forge-delta.mjs —— 抓 sp-mod.com 的 updated_between 增量窗口，分类并落 rows.json
//
// 相比 fetch-mods.mjs 只负责「抓」，本脚本把判读口径固化下来：
//   真版本变化 = 窗口内有版本发布（versions[].published_at 落在窗口内）
//   仅元数据   = updated_at 在窗口内，但所有版本都早于窗口
//   best41     = 按约束过滤后的 4.1 线最新版（不是按发布时间取 versions[0]）
// 后一条是 2026-11-08 那次检查踩出来的：双包 mod 的「最新」会落在 4.0 回填包上。
//
// 用法：
//   node scripts/spt-kb/forge-delta.mjs --since 2026-11-01 --until 2026-11-09
//   node scripts/spt-kb/forge-delta.mjs --analyze-only --out-dir <已有目录>
//
// 说明：--until 是开区间上界（要含 11-08 全天就写 11-09）。窗口内所有条目都算「自上次检查以来」，
// 与上一窗口重复出现的 id 只说明这个 mod 连续两周都在动。
import { execFileSync } from "node:child_process";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const SCRIPT_DIR = dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = resolve(SCRIPT_DIR, "../..");
const DEFAULT_OUT = join(REPO_ROOT, "knowledge", "spt-kb", "archive", "forge", "api", "updates");
const API_BASE = "https://sp-mod.com/api/v0/mods";
const PER_PAGE = 50;

function parseArgs(argv) {
  const out = {};
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (!a.startsWith("--")) continue;
    const eq = a.indexOf("=");
    if (eq !== -1) out[a.slice(2, eq)] = a.slice(eq + 1);
    else {
      const next = argv[i + 1];
      if (next !== undefined && !next.startsWith("--")) { out[a.slice(2)] = next; i++; }
      else out[a.slice(2)] = true;
    }
  }
  return out;
}
const opts = parseArgs(process.argv.slice(2));
const analyzeOnly = Boolean(opts["analyze-only"]);
let since = opts.since ? String(opts.since) : "";
let until = opts.until ? String(opts.until) : "";
const outDir = opts["out-dir"] ? resolve(String(opts["out-dir"])) : resolve(join(DEFAULT_OUT, until || "window"));

if (analyzeOnly) {
  const metaPath = join(outDir, "window-meta.json");
  if (!existsSync(metaPath)) { console.error(`--analyze-only 需要 ${metaPath}`); process.exit(2); }
  const meta = JSON.parse(readFileSync(metaPath, "utf8"));
  since = since || meta.window?.since || "";
  until = until || meta.window?.until || "";
}
if (!since || !until) {
  console.error("用法：node forge-delta.mjs --since YYYY-MM-DD --until YYYY-MM-DD [--out-dir <目录>]");
  console.error("   或：node forge-delta.mjs --analyze-only --out-dir <已有窗口目录>");
  process.exit(2);
}
const proxy = process.env.SP_MOD_PROXY ?? "http://127.0.0.1:7890";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
const W0 = Date.parse(`${since}T00:00:00Z`);
const W1 = Date.parse(`${until}T00:00:00Z`);

function apiUrl(page) {
  return `${API_BASE}?per_page=${PER_PAGE}&page=${page}&filter[updated_between]=${since},${until}` +
    "&include=source_code_links,versions&sort=-updated_at";
}
function curlJson(url) {
  const args = ["-g", "-sS", "-m", "120"];
  if (proxy) args.push("-x", proxy);
  args.push(url);
  return JSON.parse(execFileSync("curl.exe", args, { encoding: "utf8", maxBuffer: 128 * 1024 * 1024 }));
}

function targets41(constraint) {
  const c = String(constraint ?? "").trim();
  if (!c) return false;
  if (/<\s*4\.1(?:\.|\s|$)/.test(c)) return false;
  if (c.includes("4.1")) return true;
  if (c === "*") return true;
  if (/^~?4(?:\.(?:x|\*)?)?$/.test(c)) return true;
  if (/^\^4\.0(?:\.\d+)?$/.test(c)) return true;
  if (/^>=\s*4\.0(?:\.\d+)?$/.test(c)) return true;
  if (/^>=\s*4\.0(?:\.\d+)?\s+<\s*4\.2/.test(c)) return true;
  return false;
}
const versionTs = (v) => Date.parse(v?.published_at ?? v?.created_at ?? v?.updated_at ?? "") || 0;
const semver = (v) => String(v ?? "").replace(/[^\d.]/g, "").split(".").map((x) => Number(x) || 0);
function cmpSemver(a, b) {
  const A = semver(a), B = semver(b);
  for (let i = 0; i < 3; i++) { const d = (A[i] || 0) - (B[i] || 0); if (d) return d; }
  return 0;
}

async function fetchWindow() {
  mkdirSync(outDir, { recursive: true });
  const first = curlJson(apiUrl(1));
  const lastPage = Number(first.meta?.last_page ?? 1);
  const siteTotal = Number(first.meta?.total ?? 0);
  const all = [...(first.data ?? [])];
  writeFileSync(join(outDir, "mods-p1.json"), JSON.stringify(first));
  for (let p = 2; p <= lastPage; p++) {
    await sleep(300);
    const j = curlJson(apiUrl(p));
    writeFileSync(join(outDir, `mods-p${p}.json`), JSON.stringify(j));
    all.push(...(j.data ?? []));
  }
  return { all, siteTotal, lastPage };
}

function loadWindow() {
  const pages = readdirSync(outDir).filter((f) => /^mods-p\d+\.json$/.test(f))
    .sort((a, b) => Number(a.match(/\d+/)[0]) - Number(b.match(/\d+/)[0]));
  if (!pages.length) throw new Error(`${outDir} 下没有 mods-p*.json`);
  const all = [];
  for (const f of pages) all.push(...(JSON.parse(readFileSync(join(outDir, f), "utf8")).data ?? []));
  const metaPath = join(outDir, "window-meta.json");
  const siteTotal = existsSync(metaPath) ? Number(JSON.parse(readFileSync(metaPath, "utf8")).totals?.siteTotal ?? 0) : 0;
  return { all, siteTotal, lastPage: pages.length };
}

function classify(mods) {
  return mods.map((m) => {
    const versions = (m.versions ?? []).slice().sort((a, b) => versionTs(b) - versionTs(a));
    const latest = versions[0] ?? null;
    const prev = versions[1] ?? null;
    const created = Date.parse(m.created_at ?? "") || 0;
    const updated = Date.parse(m.updated_at ?? "") || 0;
    const versionsInWin = versions.filter((v) => { const t = versionTs(v); return t >= W0 && t < W1; }).length;
    const best41 = versions.filter((v) => targets41(v.spt_version_constraint))
      .sort((a, b) => versionTs(b) - versionTs(a))[0] ?? null;
    return {
      id: m.id, name: m.name, slug: m.slug, owner: m.owner?.name ?? null,
      category: m.category?.title ?? String(m.category ?? null),
      created: m.created_at, updated: m.updated_at,
      downloads: Number(m.downloads ?? 0), fika: Boolean(m.fika_compatibility),
      teaser: (m.teaser ?? "").slice(0, 200),
      isNew: created >= W0,
      versionsInWin,
      fileChanged: versionsInWin > 0,
      latest: latest ? { version: latest.version, spt: latest.spt_version_constraint, published: latest.published_at, notes: (latest.description ?? "").replace(/\s+/g, " ").trim() } : null,
      prev: prev ? { version: prev.version, spt: prev.spt_version_constraint, published: prev.published_at } : null,
      best41: best41 ? { version: best41.version, spt: best41.spt_version_constraint, published: best41.published_at } : null,
      pointerOld: Boolean(best41 && latest && best41.version !== latest.version),
      rollback: Boolean(latest && prev && cmpSemver(latest.version, prev.version) < 0),
      versions: versions.map((v) => ({ version: v.version, spt: v.spt_version_constraint, published: v.published_at })),
      github: (m.source_code_links ?? []).map((l) => l.url).filter(Boolean).join(" | "),
    };
  });
}

function summarize(rows) {
  const newMods = rows.filter(Boolean).filter((r) => r.isNew);
  const upd = rows.filter((r) => !r.isNew);
  const file = rows.filter((r) => r.fileChanged);
  const meta = rows.filter((r) => !r.fileChanged);
  const byCat = {};
  for (const r of rows) byCat[r.category] = (byCat[r.category] ?? 0) + 1;
  const rank = (arr, n) => arr.slice().sort((a, b) => b.downloads - a.downloads).slice(0, n);
  console.log(`\n窗口 ${since} → ${until}（开区间）  rows=${rows.length}`);
  console.log(`新 mod=${newMods.length}  已有更新=${upd.length}  有新版=${file.length}  仅元数据=${meta.length}  窗口内版本数=${rows.reduce((s, r) => s + r.versionsInWin, 0)}`);
  console.log(`Fika=${rows.filter((r) => r.fika).length}/${rows.length}  4.1.6精确=${rows.filter((r) => r.best41 && /4\.1\.6/.test(String(r.best41.spt))).length}  无4.1版=${rows.filter((r) => !r.best41).length}`);
  console.log("分类:", Object.entries(byCat).sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k} ${v}`).join(" / "));
  console.log("\n新 mod（按下载）:");
  for (const r of rank(newMods, 12)) console.log(`  ${r.id}\t${r.name}\t${r.best41?.version ?? r.latest?.version}\t${r.best41?.spt ?? "-"}\t${r.downloads}`);
  console.log("\n有新版且下载 ≥ 5k（旧 mod）:");
  for (const r of rank(file.filter((r) => !r.isNew && r.downloads >= 5000), 20)) console.log(`  ${r.id}\t${r.prev?.version}→${r.latest?.version}\t${r.latest?.spt}\t${r.downloads}`);
  if (rows.some((r) => r.pointerOld)) {
    console.log("\n最新指针落在旧线（按 4.1 取 best41）:");
    for (const r of rows.filter((r) => r.pointerOld)) console.log(`  ${r.id}\t${r.name}\tlatest=${r.latest?.version}(${r.latest?.spt}) best41=${r.best41?.version}(${r.best41?.spt})`);
  }
}

async function main() {
  const { all, siteTotal, lastPage } = opts["analyze-only"] ? loadWindow() : await fetchWindow();
  const rows = classify(all);
  const payload = {
    window: { start: `${since}T00:00:00Z`, end: `${until}T00:00:00Z` },
    generatedAt: new Date().toISOString(),
    totals: { mods: rows.length, siteTotal, pages: lastPage, newMods: rows.filter((r) => r.isNew).length, updated: rows.filter((r) => !r.isNew).length },
    newMods: rows.filter((r) => r.isNew),
    updatedMods: rows.filter((r) => !r.isNew),
    all: rows,
  };
  writeFileSync(join(outDir, "rows.json"), JSON.stringify(payload, null, 2));
  writeFileSync(join(outDir, "window-meta.json"), JSON.stringify({
    window: { since, until },
    capturedAt: new Date().toISOString(),
    api: apiUrl(1),
    totals: { mods: rows.length, siteTotal },
    notes: "真版本变化 = versions[].published_at 落在窗口内；仅元数据 = updated_at 在窗口内但版本都早于窗口；best41 = 按约束过滤后的 4.1 线最新版。",
  }, null, 2));
  summarize(rows);
  console.log(`\nwritten ${join(outDir, "rows.json")}`);
}

main().catch((e) => { console.error("[FAIL]", e.message); process.exit(1); });

---
name: maintaining-spt-modding-environment
description: "Use after first-run for ongoing SPT modpack maintenance: update the knowledge base across the 8 registered libraries (kb-registry, index.json, curated docs, version tags), refresh Forge metadata / incremental windows (forge-delta), rebuild pack archives, re-distill or re-index books-kb, prune stale Forge archive entries, health-check the environment (SPT + MO2 + templates), restore missing templates, or handle recurring SPT modding environment care. NOT for first-run setup (use setting-up-spt-modding-environment)."
---

# Maintaining the SPT Modding Environment

## When to use

- The environment is already set up and the user asks to maintain, refresh, update, or health-check it.
- The user says "maintain", "update KB", "prune cache", "health check", "维护", or "更新知识库".
- The user asks to regenerate or repair `knowledge/spt-kb/index.json`.
- The user asks to add, correct, or version-tag a curated doc in the spt-kb.
- The user asks to prune or clean the offline Forge archive (stale zips, superseded versions).
- The user asks to restore missing mod templates (`templates/server-mod/`, `templates/client-mod/`).
- The user asks whether to pin an SPT version or KB doc version.
- The user asks what changed on Forge since the last check, or to refresh catalog / compat / hot-index.
- The user adds a new knowledge library, or asks why one library is missing from the MCP listing.

## What this skill replaces

Use `setting-up-spt-modding-environment` for first-run: MO2 detection,
control-plane install, visible MO2 launch, SPT install detection, path
configuration, KB availability check, template verification, and first
semantic smoke.

This skill owns ongoing care after that first-run boundary: spt-kb updates,
Forge archive hygiene, template restoration, recurring environment health
checks, and version-pinning advice.

## What this skill does NOT cover (removed from the BGS lineage)

- **No Nexus credential management.** There is no Nexus API key, no OAuth
  token, no `meta.ini` update-state refresh. Mod metadata comes from the local
  archive at `knowledge/spt-kb/archive/forge/` or, for freshness, the live
  Forge API v0 at `https://sp-mod.com/api/v0` (public, read-only; respect the
  ToS and rate limit).
- **No xEdit.** There are no plugin records, no load-order files, no xEdit
  daemon to maintain.
- **No xSE / script-extender update cascade.** SPT client mods are BepInEx
  plugins pinned to the SPT runtime version, not to a game executable
  FileVersion. Version compatibility is governed by the SPT version (4.1
  locked), not a script-extender runtime tag.
- **No standalone translator CLI maintenance.** SPT 汉化主要走整合包内的
  Simple TranslatorCS / ConfigurationManager 汉化附属；没有需要单独安装或升级的 PyPI CLI。

## 0. 先从注册表定位（8 个库）

维护前先读 `knowledge/kb-registry.json`——它是唯一事实源，不要凭记忆写路径。

| id | 覆盖 | 索引 |
|---|---|---|
| `spt-kb` | SPT API / 版本 / mod 加载 / 冲突 / 整合包档案 | `knowledge/spt-kb/index.json`（2026-11-08 校验 242 条） |
| `norvinsk-notes` | 整合包作者一手笔记（六目录白名单） | `knowledge/indexes/norvinsk-notes.json` |
| `norvinsk-forever` / `life-in-norvinsk` / `exclusive-tarkov` / `inescapable-tarkov` / `norvinsk-stalker` | 各整合包包内构建档案 | `knowledge/indexes/<id>.json` |
| `books-kb` | 书库：逐章摘要 + 体系页 | `knowledge/indexes/books-kb.json` |

- 索引条数会变，别把 242 写死进判断；以 `validate-index.mjs` / `build-index.mjs` 的输出为准。
- 新增库：注册表加一条 → `node scripts/kb/build-index.mjs --kb <id>`（先 dry-run，再 `--write`）。
- **注册表是模块级缓存**：spt MCP 的 `cachedStatus` 不随 mtime 失效；改完要重启 MCP / 开新会话，索引文件可以先跑好。

## spt-kb structure and rules

The spt-kb at `knowledge/spt-kb/` is a **bundled, in-repo knowledge base** —
there is no remote pack distribution and no versioned cache root. Its layout:

| Path | Role | Rule |
|------|------|------|
| `index.json` | Machine-readable index (schema_version 2) | Keep in sync with actual files; machine-checked by `scripts/spt-kb/validate-index.mjs` |
| `wiki/` | Official wiki vendor copy (read-only) | Never edit in place; write corrections to `curated/` |
| `curated/` | Refined layer: modding guide, API notes, recipes | Every doc carries version tags |
| `sources/` | Source registry (`repositories.md`, `third-party.md`) | Record provenance for every external asset |
| `archive/forge/` | Offline Forge snapshot (catalog, hot-index, mod zips, source clones) | Read-only snapshot; prune only with consent |
| `archive/forge/api/` | 元数据快照：catalog / compat / categories / updates | 只由 `scripts/spt-kb/` 脚本刷新，不手改 |
| `curated/packs/` | 四个整合包档案 | 由 `scripts/packs/` 渲染，不手改表格 |
| `curated/operations/forge-update-log.md` | Forge 增量窗口日志（最新在上） | 每轮检查追加一节，并同步 index summary |

Version tags follow `VERSIONS.md`: `[3.11]` reference-only, `[4.0]`, `[4.1]`
(the stable development baseline), `[5.0]` (released forward line), `[通用]` cross-version. New curated content must be tagged;
do not write untagged SPT facts into `curated/`.

## Check + apply spt-kb updates

1. Start by reading `knowledge/spt-kb/index.json`. Verify the `generated` date
   is recent and the entry list matches the files that actually exist under
   `wiki/`, `curated/`, and `archive/`.
2. If entries reference files that no longer exist, or files exist that have no
   entry, regenerate the index (see below) after fixing the underlying issue.
3. For wiki updates: the `wiki/` tree is a vendor copy. If upstream docs
   change, refresh the copy from the registered source (see `sources/`
   registry), then re-run the index build. Do not hand-edit wiki files to "fix"
   them; correct facts belong in `curated/` with a note pointing at the wiki
   discrepancy.
4. For curated updates: add or edit files under `curated/`, ensure frontmatter
   version tags are correct, then rebuild the index.
5. Get user consent before any deletion (pruning) or before downloading large
   replacements.

## Rebuilding the index

The index is a **machine-checked contract** (`schema_version: 2`, implemented in
`tools/spt-mcp/src/kb/`), maintained by an **upsert generator** — never
hand-rebuild it wholesale. Source files carry no `title` (it is a hand-curated
asset), and `wiki/` vs `wiki-tushonka/` title the same page differently, so a
full rebuild would lose data.

```powershell
# 1. Drift report (dry-run; writes nothing). Reports:
#      new files with no entry / orphan entries with no file / invalid entries
node scripts/spt-kb/sync-index.mjs

# 2. Apply ONLY the new entries (existing entries are never rewritten;
#    orphans are reported, never deleted). Refreshes `generated`.
node scripts/spt-kb/sync-index.mjs --write

# 3. Validate against the v2 contract (exit 0 = green).
node scripts/spt-kb/validate-index.mjs
```

`schema_version: 2` shape — required `path` / `title` / `version[]` / `domain`
(`server` | `client` | `both`) / `topic` / `source`; optional `keywords` /
`summary`. `version` is always a `string[]` (v1 permitted a bare string, which
broke the `version` filter at query time with `entry.version.map is not a
function`).

其它库的索引在 `knowledge/indexes/<id>.json`，用注册表驱动脚本重建（默认 dry-run）：

```powershell
node scripts/kb/build-index.mjs --kb books-kb        # 先看 diff
node scripts/kb/build-index.mjs --kb books-kb --write
```

`spt-kb` 例外，仍走上面的 `sync-index.mjs`（它保留手写 title/keywords/summary 的历史条目）。

Both scripts import the contract from the **built spt-mcp dist**, so build first
when `tools/spt-mcp/dist/kb/` is missing:

```powershell
npm --prefix tools/spt-mcp run build
```

After any change, smoke-check:

```text
read knowledge/spt-kb/index.json
-> schema_version is 2; entries have version/domain/topic fields
-> a 4.1 curated doc (e.g. curated/api-notes-4.1/mod-loading.md) is listed and opens
```

## Cache / archive hygiene (Forge snapshot)

The Forge snapshot under `knowledge/spt-kb/archive/forge/` is a **point-in-time
archive**. The current Forge host is `sp-mod.com` (API v0 live); refresh
deliberately via `scripts/spt-kb/` (fetch -> clone -> finalize MANIFEST).

Derived Forge indexes:

- `node scripts/spt-kb/build-hot-index.mjs` — rebuild `hot-index.json` from
  `api/compat-4.1x.json` (all SPT 4.1.x compatible mods; `best_version` /
  `best_spt`). Since 2026-10-18 this is the full 4.1.x set, not the old 94-mod
  wiki list.
- `node scripts/spt-kb/build-mods-index.mjs` — rebuild `MODS-INDEX.md` from
  `mods/*_source/`.

增量窗口（2026-11-08 起的主路径）：

```powershell
node scripts/spt-kb/forge-delta.mjs --since 2026-11-01 --until 2026-11-09
```

- `--until` 是**开区间**：要含当天就写次日。
- 输出 `archive/forge/api/updates/<日期>/{mods-p*.json, rows.json, window-meta.json}`，并打印分类摘要。
- 判读口径：**真版本变化** = `versions[].published_at` 落在窗口内；**仅元数据** = `updated_at` 在窗口但所有版本更早；**best41** = 按 4.1 约束过滤后的最新版（按发布时间取 latest 会落到 4.0 回填包）。
- 配套刷新：`node scripts/spt-kb/fetch-metadata.mjs`（catalog + 4.1 compat）→ `node scripts/spt-kb/build-hot-index.mjs`。
- 分类快照单独刷：`GET /api/v0/mod-categories`（2026-11-01 那轮漏了 UI 分类，直到 11-08 才补）。
- 窗口结论写进 `curated/operations/forge-update-log.md`，同步 `index.json` 该条目的 summary；涉及 NF 包时补 `curated/packs/norvinsk-forever.md` 的上游增量小节。

`archive/forge/tools/check-forge-updates.ps1` 是旧的每日检查器（只读 hot-index），保留但不再是主路径。BGS 时代的 `snapshot.ps1` / `fetch-versions.ps1` / `fetch-releases.ps1` / `build-index.ps1` 针对旧主机，已废弃，不要重跑。

Hygiene policy:

- **Keep** the catalog (`api/mods-catalog.json`), hot-index
  (`hot-index.json`), per-mod detail/version JSONs, and the README.
- **Prunable with consent**: superseded release zips under
  `mods/<id>_release/` when multiple versions are present and only the
  best-version zip is referenced by the hot-index; stale `incoming`-style
  partial downloads left by interrupted fetches.
- **Do not prune** source clones under `mods/<id>_source/` — they are the
  authoritative local archive and provenance trail (offline reproducibility, not
  a survival-copy rationale).
- Before deleting any archive file, surface the exact path list to the user and
  get explicit approval. Preview with a dry-run listing first.

If the archive is missing entirely (fresh clone), restore it from the plugin
distribution or a backup; the live API (`sp-mod.com/api/v0`) can rebuild
metadata, but source clones only come from the repo URLs recorded in a
MANIFEST.

## 其它库的更新线（packs / books / notes）

- **整合包档案**：`scripts/packs/scan-pack.mjs`（只读扫描，产物 `.artifacts/packs/<slug>/scan.json`）→ `render-pack-tables.mjs --mode summary|detail` → `verify-pack-doc.mjs`。落点是 `knowledge/spt-kb/curated/packs/<slug>.md`。两条硬规则：分隔符是**区块页脚**；Forge / Hub / Nexus 三套 id 不可混。
- **书库**：根路径以 `knowledge/kb-registry.json` 的 `books-kb` 条目为准（本机在 `E:\云文件\GitHub\Some_books_knowledgeBase`，其它机器可能不同）；正文是 `中文精读摘要/` + `体系/`，改完用 `build-index.mjs --kb books-kb` 重建索引。`已归档书籍/` 是原文证据，gitignored，不进索引。
- **作者笔记**：`norvinsk-notes` 只扫白名单六目录，排除 `⑥我与AI`、`⑦摘抄和杂谈`、`⑧骑行、运动` 与图片 / PDF。

## Template restoration

`writing-spt-mod` depends on `templates/server-mod/` and
`templates/client-mod/`. If either is missing:

1. Check the plugin distribution / git history for the templates.
2. Restore them under `templates/` (server-mod targets `SPTarkov.Server.Core`
   4.1.0; client-mod is a BepInEx plugin project).
3. Verify with the template smoke used by `writing-spt-mod` (project builds
   against the 4.1 references).
4. If restoration is not possible, surface `[GAP]` and do not claim the
   development workflow is available.

## Health checks

Run the health check when maintenance touched any part of the environment:

```text
SPT:   <SPT_Root>\SPT_Runtime\SPT.Server.exe and SPT.Launcher.exe exist
       <SPT_Root>\SPT_Data\ , <SPT_Root>\user\mods\ , <SPT_Root>\BepInEx\ exist
MO2:   <MO2_Root>\ModOrganizer.exe exists
       <MO2_Root>\plugins\mo2_agent_control.py exists
Templates: templates/server-mod/ and templates/client-mod/ exist
KB:    kb-registry.json lists 8 enabled libs; spt-kb/index.json parses (validate-index.mjs exit 0);
       knowledge/indexes/*.json exist for the other libs
Config: SPT_MO2_ROOT / SPT_ROOT env config matches the recorded paths
```

Expected: all markers present, no missing template, no index drift. If the
health check surfaces a failure, route to the appropriate skill:
`setting-up-spt-modding-environment` for broken setup state,
`diagnosing-spt-problems` for runtime failures, `testing-spt-modpack` for
verification of the installed pack.

## Custom curated content + source registration

To add a custom knowledge record to the spt-kb:

1. Author it under `knowledge/spt-kb/curated/<section>/<id>.md` with frontmatter
   carrying `version`, `domain`, `topic`, `source: curated` (same shape as the
   existing curated docs).
2. Tag the version per `VERSIONS.md` (`[4.1]` etc.) and state the provenance
   (which source file under `sources/` or which archive entry it derives from).
3. Register it in the index with the generator (never hand-edit an existing
   entry's `title`/`keywords`/`summary` — those are curated assets):

   ```powershell
   node scripts/spt-kb/sync-index.mjs          # drift report (dry-run)
   node scripts/spt-kb/sync-index.mjs --write  # append the new entry
   node scripts/spt-kb/validate-index.mjs      # contract check (exit 0)
   ```
4. If the content came from an external source not yet registered, add it to
   `knowledge/spt-kb/sources/repositories.md` (or `third-party.md`) first.

Never write custom content into `wiki/` (read-only vendor copy).

## Version-pinning advice

- **SPT version policy (ADR-0006 + 2026-10-14 注记): 4.1.6 is the stable development baseline; SPT 5.0 is released as the forward line (dual-track).** SPT 3.11
  materials are reference-only learning material, not install targets. Record
  any deviation in the modpack dev-log.
- **Forge mod versions**: the archive's `best_version` / `best_spt` fields are
  the canonical compatibility record. When curating, pin mod versions that
  match SPT 4.1 (or documented 4.0-compatible versions while the 4.1 ecosystem
  migrates — see `archive/forge/README.md` 4.1 status note).
- **KB doc versions**: follow the version tags. A `[4.0]`-tagged doc is not
  authoritative for 4.1 behavior; prefer the `[4.1]` tagged docs and the
  4.0→4.1 migration docs (`wiki/SPT_41/Server_40_to_41.md`,
  `wiki/SPT_41/Client_40_to_41.md`).

## meta.ini `comments=` vs `notes=` field layout (MO2 retained)

MO2's `meta.ini` has TWO note-shaped fields, displayed in different places:

- **`comments=`** shows in the mod list's "Comments" column (at-a-glance).
- **`notes=`** shows only in the mod's Notes tab (full detail).

Content rules and writers are defined in `building-spt-modpack` (meta.ini
content rules): `comments` = one sentence on what the mod does; `notes` =
player-readable feature detail (≤10 lines, compressed from the mod's page
description); `url` = full source link (Forge: `https://sp-mod.com/mod/<id>/<slug>`).
Write multi-line `notes` with `mo2_set_mod_notes` (QSettings-escaped) --
raw writers like `mo2_edit_meta` keep only the first line on MO2 read-back.

## Anti-patterns + warnings

- Never write directly into the SPT install or vanilla EFT install. Any
  game-local change goes through an MO2 mod overlay or overwrite surface.
- Do not re-run the obsolete BGS-era Forge scripts (`snapshot.ps1` etc.); the
  live API is now `sp-mod.com/api/v0` — use `scripts/spt-kb/` for deliberate
  refreshes. The local archive is a snapshot to be preserved, not blindly
  re-fetched.
- Do not delete Forge source clones (`mods/<id>_source/`) — they are the
  authoritative local archive (offline reproducibility + provenance).
- Do not prune archive content without user consent and a dry-run listing.
- Do not hand-edit `wiki/` vendor files; corrections belong in `curated/`.
- Do not add untagged curated content; every doc needs a version tag.
- Do not attempt Nexus credential reads or xEdit maintenance workflows — they
  do not exist in this ecosystem.

## See also

- `setting-up-spt-modding-environment` — first-run MO2 / SPT / KB / template orchestrator.
- `using-spt-modding-superpowers` — session bootstrap, available tools, and hard SPT modding rules.
- `knowledge/spt-kb/README.md`, `knowledge/spt-kb/VERSIONS.md`,
  `knowledge/spt-kb/archive/forge/README.md` — KB structure, version policy, archive layout.
- `scripts/spt-kb/forge-delta.mjs` + `scripts/spt-kb/README.md` — 增量窗口与口径。
- 本仓库的 `skills/` 通过 `.agents/skills` junction 暴露给 DSH；若本技能未被发现，重建：`cmd /c mklink /J .agents\skills skills`。
- `docs/internal/superpowers/specs/2026-06-25-spt-modding-superpowers-design.md` — design reference.

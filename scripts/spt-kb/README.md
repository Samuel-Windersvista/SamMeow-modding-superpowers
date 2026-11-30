# scripts/spt-kb —— sp-mod.com 源码归档工具 + KB 索引管线

本目录有六组工具：

1. **Forge 源码归档**（`fetch → clone → finalize`）：把 [sp-mod.com](https://sp-mod.com)
   上按 SPT 版本 + 更新时间窗口筛选出的 mod 源码，批量浅克隆进知识库归档目录
   `knowledge/spt-kb/archive/forge/mods/`，并生成 provenance MANIFEST。
2. **KB 索引管线**（`sync-index` / `validate-index`）：维护并校验
   `knowledge/spt-kb/index.json`（schema_version 2 契约）。
3. **Forge 元数据快照**（`fetch-metadata`）：刷新全量 mod 目录
   （`api/mods-catalog.json`）与 SPT 4.1.x 兼容集（`api/compat-4.1x.json`）。
4. **4.1.x 兼容索引**（`build-hot-index`）：从 `api/compat-4.1x.json` 生成
   `hot-index.json`（`best_version` / `best_spt`，供 `spt_forge_search` 的
   sptVersion 过滤）。
5. **归档 ID 对照表**（`build-mods-index`）：扫描 `mods/*_source/` 生成
   `MODS-INDEX.md`。
6. **Forge 增量窗口**（`forge-delta`）：按 `updated_between` 抓窗口，分类成「真版本变化 / 仅元数据 / 回填指针」，
   输出 `rows.json`，供 `curated/operations/forge-update-log.md` 使用。

归档脚本源自 2026-09 一次手工采集（271 mod / 297 条源码链接）跑通的临时脚本，
现固化为可重复使用的仓库工具。算法照搬，仅做参数化与合并。

## 零步：KB 索引管线（schema_version 2）

索引契约实现在 `tools/spt-mcp/src/kb/`（`validateIndex` / `parseIndexForQuery`），
两个脚本都**经 dist 相对导入**复用同一份契约，因此需要先构建：

```powershell
npm --prefix tools/spt-mcp run build
```

### sync-index —— upsert 生成器 + drift 报告

```powershell
# 只看漂移（默认 dry-run，不落盘）
node scripts/spt-kb/sync-index.mjs

# 只应用「新增条目」+ 刷新 generated
node scripts/spt-kb/sync-index.mjs --write
```

- 扫描 `knowledge/spt-kb/` 下 `wiki/` + `wiki-tushonka/` + `curated/` 的 `*.md`
  （`archive/` **不在扫描范围**，因此不为其推导 `source`）。
- **已有条目绝不改写**：`title` / `keywords` / `summary` 是手工资产，且源文件
  没有 `title` 字段（`wiki/` 与 `wiki-tushonka/` 同页标题不同），全量重建会丢数据。
- 新文件生成候选条目：`title` = frontmatter.title → 首个 H1 → 文件名；
  `version` / `domain` / `topic` / `source` 来自 frontmatter；缺省分别为
  `["通用"]` / `both` / `uncategorized`，`source` 按路径前缀推导
  （`curated/`→curated、`wiki*/`→wiki）。
- drift 报告：新增（文件缺条目）/ 孤儿（条目缺文件，**仅报告不删除**）/ 非法条目 / 统计。
  非法条目逐条带 path 前缀（`! <path>: <error>`）以便定位；索引未通过契约校验时
  **省略统计行**（避免对非法数据（如 string `version`）产出乱码统计）。
- `--write` 仅在确有新增时落盘（无新增即 no-op，`generated` 不变，保持幂等）。
- frontmatter 解析为手写 YAML 子集，**刻意只支持** `key: value`（含引号字符串）
  与 `key: [a, b]` 行内 flow 数组；**不支持**引号内含逗号的数组、块序列（多行
  `- item`）、行内注释（`value # comment`）、嵌套映射 / 多行标量——出现时按字面量
  处理或忽略，不会抛错。零依赖。

参数（均可选，支持 `--k v` 与 `--k=v`）：

| 参数 | 说明 | 默认 |
|------|------|------|
| `--write` | 落盘（缺省 dry-run） | 关闭 |
| `--kb` | KB 根目录 | `../../knowledge/spt-kb/`（相对本脚本） |
| `--index` | 索引文件路径 | `<kb>/index.json` |

退出码（dry-run 与 `--write` 语义一致）：

| 码 | 含义 |
|----|------|
| 0 | 无契约问题（dry-run 正常结束；或写盘成功且无非法条目） |
| 1 | 索引存在非法条目（无论是否写盘；有新增时仍先写入，再以 1 提示待修复） |
| 2 | 用法错误，或索引不可解析（坏 JSON / 根非对象 / `entries` 非数组） |

### validate-index —— 契约校验

```powershell
node scripts/spt-kb/validate-index.mjs
node scripts/spt-kb/validate-index.mjs --index D:\Temp\opencode\index.json
```

- 读索引 → 调 dist 的 `validateIndex` → 打印 stats（`bySource` / `byDomain` /
  `byVersion` / `byTopic` / `withKeywords` / `withSummary`）与全部错误。
- 严格规则：`schema_version === 2`；`entries` 数组；`path` 非空且唯一；
  `title`/`topic`/`source` 非空；`version` 为 `string[]`（strict，不归一）；
  `domain ∈ {server, client, both}`；`keywords?: string[]`；`summary?: string`。
- dist 缺失时给出构建提示。bootstrap 检查 `tests/bootstrap/verify-kb-index.ps1` 调用本脚本。
- 退出码：0 = 契约通过；1 = 契约失败 / 索引不可读 / dist 缺失；2 = 用法错误
  （未知参数 / `--index` 缺少取值）。

## fetch-metadata —— 刷新 mod 元数据快照（catalog + 4.1.x 兼容集）

```powershell
node scripts/spt-kb/fetch-metadata.mjs
```

- 抓取两份快照并覆盖写入 `knowledge/spt-kb/archive/forge/api/`：
  - `mods-catalog.json` — 全量 mod 元数据（不带 include；`sort=created_at` 翻页）。
  - `compat-4.1x.json` — SPT 4.1.x 兼容集（`filter[spt_version]=~4.1.0` + `include=versions,source_code_links`）。
- 输出 UTF-8 带 BOM + 4 空格缩进（与归档既有文件风格一致）；按 `id` 去重合并。
- 限速：默认每两个请求间隔 2s（`SP_MOD_RATE_MS` 可覆盖）；每页最多重试 3 次（退避 10s/30s/60s）。**不要并发多进程同时抓取**。
- 退出码：0 = 成功且计数一致；1 = 已写文件但条数 ≠ `meta.total`；2 = 抓取失败（不写文件）。
- 教训（已内建）：节流检测必须先 `JSON.parse`，不要用 `/slow down/i` 扫全文——mod 内容里就可能出现该词（实例："Low Budget Bullet Time" 的 teaser 含 "slow down time"）。
- 注意：清单接口的 `include=versions` **只返回最近若干版本**（官方文档称最近 6 个；2026-10-11 实测最多 10 个），非完整历史；补丁级兼容判定请用 `filter[spt_version]=<补丁>` 的服务端筛选（先例：`.scratch/forge-4.1x-survey/scripts/fetch-patch-sets.mjs`）。

## forge-delta —— 增量窗口分类

```powershell
node scripts/spt-kb/forge-delta.mjs --since 2026-11-01 --until 2026-11-09
node scripts/spt-kb/forge-delta.mjs --analyze-only --out-dir knowledge/spt-kb/archive/forge/api/updates/2026-11-08
```

- `--until` 是**开区间上界**：要含 11-08 全天就写 `11-09`。
- 抓取写入 `<out-dir>/mods-p*.json`，分类结果写 `rows.json` 与 `window-meta.json`。
- 判读口径（2026-11-08 固化的三条）：
  - **真版本变化** = `versions[].published_at` 落在窗口内；**仅元数据** = `updated_at` 在窗口内但所有版本都早于窗口。
  - **best41** = 按 SPT 4.1 约束过滤后的最新版；`latest`（按发布时间取）可能落在 4.0 回填包上 → `pointerOld=true`。
  - 窗口内所有条目都算「自上次检查以来」；与上一窗口重复的 id 只表示该 mod 连续两周都在动。
- 依赖 `curl.exe`，代理走 `SP_MOD_PROXY`（默认 `http://127.0.0.1:7890`）。

## build-hot-index —— 重建 4.1.x 兼容索引

```powershell
node scripts/spt-kb/build-hot-index.mjs
```

- 输入 `<archive>/api/compat-4.1x.json`（4.1.x 兼容集，含 `versions` 与 `source_code_links`）。
- 为每个 mod 选出最新一条 4.1.x 版本（按 `published_at`），写 `best_version` / `best_spt` / `best_link` / `best_size`。
- 输出 `<archive>/hot-index.json`（UTF-8 带 BOM + 4 空格缩进）。
- 语义：2026-10-18 起 `hot-index.json` 表示「全部 4.1.x 兼容 mod」，不再是旧的 94 条 wiki 推荐集。
- 与 `tools/spt-mcp` 的契约：保留 `id` / `name` / `best_spt` 等字段；`spt_forge_search` 的 sptVersion 过滤覆盖全表。

## build-mods-index —— 重建归档 ID 对照表

```powershell
node scripts/spt-kb/build-mods-index.mjs
```

- 扫描 `<archive>/mods/*_source/` 目录名（`<Name>_<id>[_n]_source`），按 id 归并。
- 名称优先取 `api/mods-catalog.json` 的官方名称，缺失时回退目录名。
- 输出 `<archive>/MODS-INDEX.md`（ID / Mod 名称 / 源码目录数）。
- 只读本地目录，不访问网络。

## 三步工作流（Forge 源码归档）

```
fetch  →  clone  →  finalize
抓列表    浅克隆     重写 MANIFEST
```

### 1. fetch —— 抓取 mod 列表

```powershell
node scripts/spt-kb/fetch-mods.mjs `
  --spt-version 4.1.5 `
  --since 2026-08-14 --until 2026-09-14 `
  --out-dir D:\Temp\opencode\fetch-test
```

- 调用 `https://sp-mod.com/api/v0/mods`，参数：
  `per_page=50&page=<N>&filter[spt_version]=<v>&filter[updated_between]=<since>,<until>&include=source_code_links,versions&sort=-updated_at`
- 按响应 `meta.last_page` 翻页，每页写一个 `mods-p<N>.json`（compact JSON，形状与 API 响应一致）。
- 结束时打印 `DONE total=<API total> count=<实际条数> pages=<页数>`。

参数（均可选）：

| 参数 | 说明 | 默认 |
|------|------|------|
| `--spt-version` | SPT 版本过滤，如 `4.1.5` | 不限 |
| `--since` / `--until` | 更新时间窗口 `YYYY-MM-DD` | 不限 |
| `--out-dir` | 输出目录 | `../../knowledge/spt-kb/archive/forge/.incoming/`（相对本脚本） |

### 2. clone —— 批量浅克隆源码

```powershell
# 先看计划（不落盘）
node scripts/spt-kb/clone-sources.mjs --dry-run --input-dir D:\Temp\opencode\fetch-test

# 确认后执行
node scripts/spt-kb/clone-sources.mjs --input-dir D:\Temp\opencode\fetch-test
```

- 从 `--input-dir` 读取全部 `mods-p*.json`（按页码顺序）。
- 对每条 `source_code_links[].url` 规范化后 `git clone --depth 1`。
- 目标目录：`knowledge/spt-kb/archive/forge/mods/<sanitize(name)>_<id>[_<n>]_source`
  - 目录名 sanitize：`<>:"/\|?*` → `-`，空白 → `-`，连续 `-` 合并，首尾 `-` 去除，截断 80 字符。
  - 同一 mod 有多条链接时，第 2、3… 条分别加 `-2`、`-3` 后缀。
  - 按 URL 去重（忽略大小写与结尾 `.git`）：跨 mod 复用同一仓库只克隆一次。
- 目录已存在则跳过（可重复运行、断点续跑）。
- 失败重试 1 次（共 2 次尝试）。
- 结束打印 `DONE total=.. ok=.. skip=.. fail=..`。
- `--dry-run`：只打印每条计划（含规范化后的 clone 命令），不执行、不落盘。

参数：

| 参数 | 说明 | 默认 |
|------|------|------|
| `--input-dir` | `mods-p*.json` 所在目录 | `../../knowledge/spt-kb/archive/forge/.incoming/` |
| `--dry-run` | 只打印计划 | 关闭 |

### 3. finalize —— 以磁盘实际状态重写 MANIFEST

```powershell
# 只读统计
node scripts/spt-kb/finalize-manifest.mjs --dry-run `
  --input-dir D:\Temp\opencode\fetch-test `
  --spt-version 4.1.5 --since 2026-08-14 --until 2026-09-14

# 正式写出
node scripts/spt-kb/finalize-manifest.mjs `
  --input-dir D:\Temp\opencode\fetch-test `
  --spt-version 4.1.5 --since 2026-08-14 --until 2026-09-14
```

- 不信任克隆时的内存结果：重新扫描目标目录，逐条 `git rev-parse HEAD` 取真实 commit。
- 写出 `knowledge/spt-kb/archive/forge/mods/MANIFEST-sp-mod-<YYYY-MM>.md`。
- 缺失目录计为 `missing` 并在末尾列出；`--dry-run` 时不写文件（有 missing 时退出码 2）。

参数：

| 参数 | 说明 | 默认 |
|------|------|------|
| `--input-dir` | `mods-p*.json` 所在目录 | `../../knowledge/spt-kb/archive/forge/.incoming/` |
| `--month` | MANIFEST 文件名里的 `YYYY-MM` | 由 `--date` 推导 |
| `--date` | 抓取日期（写入表头） | 今天 |
| `--spt-version` / `--since` / `--until` | 表头 provenance | 省略则写通用来源行 |
| `--dry-run` | 只打印统计，不写文件 | 关闭 |

## 代理

所有网络操作都走 HTTP 代理，因为 Node 原生 `fetch` 不原生支持 HTTP 代理：

- `fetch-mods.mjs` 通过 `curl.exe -g -sS -m 120 -x <proxy>` 发请求。
- `clone-sources.mjs` 通过 `git -c http.proxy=<proxy> clone ...` 克隆。

代理地址由环境变量 `SP_MOD_PROXY` 提供，默认 `http://127.0.0.1:7890`。

```powershell
$env:SP_MOD_PROXY = "http://127.0.0.1:1080"
```

## [重要] URL 规范化教训

API 的 `source_code_links[].url` 并不总是仓库根 URL，而是**混有 GitHub / Codeberg 网页 URL**：

```
https://github.com/LycorisOni/SiccCaseFix/tree/4.1
https://github.com/<o>/<r>/releases/tag/<tag>
https://github.com/<o>/<r>/releases            (裸 releases 页，无 tag)
https://github.com/<o>/<r>/upload              (upload 页)
https://codeberg.org/<o>/<r>/src/branch/<ref>  (branch 或 tag)
```

直接 `git clone` 这类 URL 会失败。必须先规范化：

```
https://github.com/<o>/<r>/(tree|<releases/tag>)/<ref>
https://codeberg.org/<o>/<r>/src/(branch|tag)/<ref>
   ↓
git clone --depth 1 --branch <ref> https://github.com/<o>/<r>   # 或 codeberg.org/<o>/<r>

https://github.com/<o>/<r>/(releases|upload)[/]
   ↓
git clone --depth 1 https://github.com/<o>/<r>                  # 无 ref，克隆默认分支
```

`clone-sources.mjs` 已内建该规范化（合并自原 `fixup-tree-urls.mjs`）。
去重与目录命名仍以**原始 URL** 为准，因此同仓库的 `/tree/<ref>` 与根 URL 会各占一个目录
（分别带不同 ref / commit），MANIFEST 中保留原始 URL 以便追溯。

## MANIFEST 格式

`MANIFEST-sp-mod-<YYYY-MM>.md`，Markdown：

```
# sp-mod.com 源码归档 MANIFEST（SPT <version>）

- 抓取日期：<YYYY-MM-DD>
- 来源：https://sp-mod.com API v0（filter[spt_version]=... & filter[updated_between]=...,...）
- 克隆方式：git clone --depth 1（经代理 <proxy>；/tree/<branch> 链接以 --branch 补克隆）；目录 = mods/<Name>_<id>_source/
- 统计：total=.. ok=.. missing=..

| 目录 | Mod | id | 仓库 | commit | 状态 |
|------|-----|----|------|--------|------|
| <dir> | <name> | <id> | <原始 URL> | <sha 或 -> | ok / missing |
```

- `total` = 去重后的源码条目数（不是 mod 数：一个 mod 可有多条链接）。
- `ok` = 目录存在；`missing` = 目录不存在。
- `commit` = 该目录 `HEAD` 的完整 SHA。

## 依赖

- **Windows**（脚本在 win32 上验证；`curl.exe` 为 Windows 10+ 自带）。
- **Node.js**（ESM，`.mjs`；开发用 v24）。
- **git**（`--depth 1` 浅克隆、`--branch`、`rev-parse`）。
- **curl.exe**（仅 `fetch-mods.mjs` 需要，用于代理请求）。

## 硬规则

- 不要手改 `knowledge/spt-kb/archive/` 下的归档内容与已生成的 MANIFEST；
  变更一律通过重跑 `fetch → clone → finalize` 产生。
- 目录名与去重规则是归档稳定性的契约，改动会导致与既有归档错位。

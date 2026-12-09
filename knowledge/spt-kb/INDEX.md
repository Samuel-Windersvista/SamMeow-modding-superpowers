# SPT 知识库全局索引

按「我想做什么」检索。最后更新：2026-12-09
> Agent 机读索引：`index.json`（按 version/domain/topic 过滤）

## 写服务端 mod (Server Mod)

| 任务 | 首选资料 | 版本 |
|------|---------|------|
| 入门：mod 类型与结构 | `wiki/Mod_Types.md`、`wiki/modding/Modding_Resources.md` | [通用] |
| 官方示例代码 | `external/spt-archive/server-mod-examples/`（登记见 sources/repositories.md） | [4.x] |
| 4.0→4.1 服务端迁移 | `wiki/SPT_41/Server_40_to_41.md` | [4.1] |
| 4.1 Mod 网页（Mod Web Pages） | `wiki/SPT_41/modding/server/Mod_Web_Pages.md` | [4.1] |
| 服务端 API 笔记（源码提炼） | `curated/api-notes-4.1/`（含 architecture-map.md 架构图） | [4.1] |
| 4.1/5.0 mod 开发规范（Modding Standard） | `curated/modding-standard/`（README 入口；84 条规则 + evidence-index + version-matrix；机读索引 `index.json`） | [4.1][5.0] |
| 4.1.6 服务端完整源码（tag `4.1.6` = `731d7a2a`） | `E:\云文件\GitHub\SamMeow_SP-Tushonka_source_code`（fork，目录 `SPTushonka.*`，命名空间 `SPTarkov.*`） | [4.1] |
| 4.1.5 源码审查报告（bug/优化） | `curated/operations/415-source-review-report.md` | [4.1] |
| 3.11 服务端实现对照 | `E:\云文件\GitHub\SamMeow_SPT3114_source_code`（SPT-AKI 3.11.5-Live-In-Norvinsk-Edition，基线 3.11.x） | [3.11] |
| 3.11 服务端 API 笔记（源码提炼） | `curated/api-notes-3.11/`（DI/路由/mod 加载/config/数据库/存档） | [3.11] |
| 5.0 服务端源码（开发线） | `E:\云文件\GitHub\SamMeow_SP-Tushonka_5xx_source_code`（`5.0x-dev`，SptVersion 5.0.0；上游目标客户端锁定 **1.3.5.1.48982**，12-08/09 无新提交、仍无正式 tag，处于发布前测试期；本地克隆仍是 09-12 快照、落后 167 commits——详见 `curated/operations/5xx-source-verification.md` 的 2026-12-09 节） | [5.0] |
| 5.x 源码核实与进展 | `curated/operations/5xx-source-verification.md`（真伪判定/与 4.1 差异/克隆记录/进展） | [5.0] |
| 5.0 服务端 API 笔记（源码提炼） | `curated/api-notes-5.0/`（DI/路由/mod 加载/能力面 API/config/数据库/存档；**含 UNSTABLE 标记**） | [5.0] |

## 写客户端 mod (Client Mod / BepInEx)

| 任务 | 首选资料 | 版本 |
|------|---------|------|
| 客户端 mod 快速指南 | `wiki/modding/tutorials/Client_Modding_Quick_Guide.md` | [通用] |
| 官方客户端模块源码 | `external/spt-archive/modules/` | [4.1] |
| 4.0→4.1 客户端迁移 | `wiki/SPT_41/Client_40_to_41.md` | [4.1] |
| 4.1 类名映射（混淆对照） | `wiki/SPT_41/modding/client/Class_Name_Mappings.md` | [4.1] |
| EFT 1.1.5 类名清单与 4.1→1.1.5 对照 | `docs/eft-1.1.5-类名映射重建报告.md` + `archive/eft-1.1.5/`（含 UNSTABLE 性质） | [5.0] |
| 4.1 枚举扩展 | `wiki/SPT_41/modding/EnumExtensions.md` | [4.1] |
| 客户端规范速查（Harmony / BepInEx / 配置 / 日志 / 性能） | `curated/modding-standard/05-client.md`、`06-config.md`、`07-logging.md`、`13-perf-security.md` | [4.1][5.0] |
| dnSpy 调试教程 | `wiki/modding/tutorials/debug_dnSpy.md` | [通用] |
| 示例代码 | `external/spt-archive/mod-examples/` | [3.11] |

## 数据参考（写 mod 常查的表）

| 数据 | 位置 |
|------|------|
| 商人 ID 与信息 | `wiki/modding/references/trader-information.md` |
| 任务（quest）数值参考 | `wiki/modding/references/quest-values.md` |
| 地图/场景信息 | `wiki/modding/references/location-information.md`、`map-scenes.md` |
| Bot 类型 | `wiki/modding/references/bot-types.md` |
| 身体部位 | `wiki/modding/references/body-part-reference.md` |
| 技能 ID | `wiki/modding/references/skills-reference.md` |
| 物品 ID 查询 | `E:\云文件\GitHub\F-数据与工具/spt-item-finder\`（工具，外部保留）、`E:\云文件\GitHub\G-网站与维基/db-website\`（外部保留） |
| **live 参考数据（tarkov.dev 提炼，[live-ref]）** | `curated/game-data-ref/`：弹药 `ammo.md`、护甲/头盔 `armor.md`、任务体系 `tasks.md`、地图点位 `maps.md`、易物/制作/藏身处 `barters-crafts-hideout.md`、商人库存 `traders.md`（原始快照 `archive/tarkov-dev/`） |

## 安装与整合包

| 任务 | 首选资料 |
|------|---------|
| 手动安装（4.0） | `wiki/SPT_40/Manual-Installation-Instructions_40.md` |
| 手动安装（3.11） | `wiki/SPT_311/Manual-Installation-Instructions_311.md` |
| 装 mod / 卸 mod | `wiki/Installing_Mods.md`、`wiki/Uninstalling_Mods.md` |
| 推荐 mod 清单 | `wiki/Recommended_Mods_40.md`、`wiki/SPT_311/Recommended_Mods_311.md` |
| 排障 50/50 法 | `wiki/5050-method.md` |
| 已知问题（SPT/mod/EFT） | `wiki/Known_SPT_Issues_40.md` 等三篇 |
| 性能调优 | `wiki/Performance_Tuning.md` |

## 整合包构成档案（curated/packs，离线可查）

| 要什么 | 位置 |
|--------|------|
| 四个包的关系 / 共有底座 / 排序框架 | `curated/packs/README.md`（矩阵页：5.0 / 4.1.6 / 3.11.4×2） |
| 《无法逃离塔科夫》SPT 5.0 包构成 | `curated/packs/inescapable-tarkov.md` |
| 《永远的诺文斯克》SPT 4.1.6 包构成 | `curated/packs/norvinsk-forever.md` |
| 《生活在诺文斯克》SPT 3.11.4 包构成 | `curated/packs/life-in-norvinsk.md` |
| 《独享的塔科夫》SPT 3.11.4 包构成 | `curated/packs/exclusive-tarkov.md` |
| 扫描/渲染工具 | `scripts/packs/scan-pack.mjs`、`scripts/packs/render-pack-tables.mjs` |

## 任务配方与实战复盘（curated，持续填充）

见 `curated/recipes/` — 加商人、改物品、自定义任务等逐步配方（含 `13-trader-chat-pipeline.md`：玩家↔商人文字聊天管线，Messenger + LLM 基线）。
LLM 接入 mod 经验（商人聊天项目复盘）：`curated/operations/llm-mod-integration-lessons.md`。

## 资料溯源与应急（应急预案为 2026-08 历史备案）

- 仓库清单与锁定 commit：`sources/repositories.md`
- 第三方资料与抓取应急预案：`sources/third-party.md`

## Forge 模组站归档

| 要什么 | 位置 |
|--------|------|
| 4.1.x 兼容 mod 总索引（元数据+源码+版本） | `archive/forge/hot-index.json` |
| 近期更新增量（窗口日志 + 数据快照） | `curated/operations/forge-update-log.md`（快照 `archive/forge/api/updates/<日期>/`） |
| 全站 2306 个 mod 目录（2026-12-08 刷新） | `archive/forge/api/mods-catalog.json` |
| 某 mod 详情/全版本历史 | `archive/forge/api/hot-mods/<id>.json`、`<id>.versions.json` |
| 源码 clone | `archive/forge/mods/<id>_source/` |
| 抓取/续跑脚本 | `archive/forge/tools/` |

> 2026-09-02：`mods/<id>_release/` 成品 zip 已清理（94 目录约 398MB）——release 版对知识参照价值低且占空间，源码 clone 保留；hot-index 中 `best_link` 为 Forge 站外 URL 记录不受影响。
>
> 2026-10-18：`hot-index.json` 重建为全部 SPT 4.1.x 兼容 mod（636 条，`scripts/spt-kb/build-hot-index.mjs`）；`MODS-INDEX.md` 重建为归档 ID 对照表（546 个 ID / 631 个源码目录，`scripts/spt-kb/build-mods-index.mjs`）；每日检查器 `archive/forge/tools/check-forge-updates.ps1` 已切换到 `sp-mod.com` + 代理，并修复状态键 bug。
>
> 2026-12-08 刷新：手跑 `forge-delta.mjs` 补窗口 2026-11-08→12-08（910 条，204 新 / 366 真发版 / 544 仅元数据）；全量快照 catalog 2117→**2306**、compat 786→**1004**、hot-index **1004**。计划任务 `ForgeUpdateCheck` 在本机仍不存在，检查器维持手跑；逐 mod 版本状态最后刷新 2026-12-02。详见 `curated/operations/forge-update-log.md`。

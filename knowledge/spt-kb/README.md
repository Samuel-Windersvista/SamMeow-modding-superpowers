# SPT 知识库 (spt-kb)

为 SPT mod 开发与整合包搭建服务的知识库（4.1 稳定基线，现行补丁 4.1.6 + 5.0 发布前测试，双轨；5.0 正式发布预计 2026-12-20 前后）。
建立日期：2026-08-02 | 初始背景：官方组织归档期的资料抢救；该前提 2026-09-14 作废（ADR-0006），本库现作为长期参考资产 + 离线兜底维护。

## 目录导航

| 目录 | 内容 | 何时查阅 |
|------|------|---------|
| [`INDEX.md`](INDEX.md) | 全局主题索引 | 找任何资料的入口 |
| [`VERSIONS.md`](VERSIONS.md) | SPT 版本地图（3.11 / 4.0 / 4.1 / 5.0） | 确认某资料适用哪个版本 |
| [`wiki/`](wiki/) | 官方 wiki 全站 Markdown vendor 副本 | 查官方文档原文 |
| [`curated/`](curated/) | 提炼层：重组指南、API 笔记、任务配方、live 参考数据 | 实际写 mod 时 |
| [`sources/`](sources/) | 资料来源登记册（仓库清单、第三方资料、应急预案〔2026-08 历史备案〕） | 追溯出处、更新资料 |
| [`archive/`](archive/) | Forge 快照、tarkov.dev 数据快照、第三方教程 | 查社区资料 |

## 本地相关资产（本仓库之外）

| 资产 | 路径 |
|------|------|
| SPT 官方仓库归档（20 个全量 clone） | `E:\云文件\GitHub\SPT-archive\` |
| SPT 4.1.6 服务端源码（本地 fork，现行） | `E:\云文件\GitHub\SamMeow_SP-Tushonka_source_code`（tag `4.1.6` = `731d7a2a`；早期克隆 `SamMeow_SPT410_source_code` 至 4.1.5） |
| SPT 3.11.4 服务端源码 | `E:\云文件\GitHub\SamMeow_SPT3114_source_code` |
| SPT 5.x 服务端源码 | `E:\云文件\GitHub\SamMeow_SP-Tushonka_5xx_source_code` |
| SPT 特化版 MO2（源码） | `E:\云文件\GitHub\SamMeow-Tarkov-specific-Mod-Organizer` |
| SPT 特化版 MO2（构建产物） | `E:\build\spt-mo2\prefix\install\bin` |

## 使用原则

1. `wiki/` 是只读原文，修改请写到 `curated/`
2. 所有 curated 文档必须标注版本标签（见 VERSIONS.md）
3. 引用外部资产时使用 `sources/repositories.md` 登记的路径，不凭记忆写路径

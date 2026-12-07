---
version: [4.1]
domain: both
topic: operations
source: curated
title: Forge 更新日志 — sp-mod.com 增量追踪（4.1 线）
keywords: [forge, sp-mod, 更新日志, mod 增量, 4.1.6, 回填, fika, hot-index, 版本回退, 2026-12-08]
summary: 用 sp-mod.com API 的 updated_between 窗口追踪 Forge 增量。最新窗口 2026-11-08→12-08（30 天）共 910 条（204 新 / 706 更新、765 个版本、544 条仅元数据）；全站 2117→2306、4.1 兼容集 786→1004；NF 的 93 个 Forge 编号里 69 个被上游动过（其中 20 条真发版）。16 条「最新」指针落在 4.0/3.11 包上、19 条版本号看着像回退（真回退只有 2 条），说明「最新」≠「4.1 最新」。上一窗口 11-01→11-08 共 166 条。
---
# Forge 更新日志 — sp-mod.com 增量追踪（4.1 线）

> 用途：给整合包运维与 mod 移植决策留「这段时间 Forge 上发生了什么」的一手增量记录。每个窗口一节，最新在上。
> 数据源：`https://sp-mod.com/api/v0`（Forge 现址；`forge.sp-tarkov.com` 已死，HTTP 525）。窗口用 `filter[updated_between]`；2026-11-08 起抓取与分类走 `scripts/spt-kb/forge-delta.mjs`（curl 子进程 + 本地代理，产出 `rows.json`）。
> 口径：「窗口内更新」= `updated_at` 落在窗口里；「新 mod」= `created_at` 也在窗口里；「真版本变化」= 窗口内有新版本发布（`versions[].published_at` 落在窗口内），不以 `updated_at` 或快照版本号判定。
> 判读提醒：① 描述、链接或兼容标注被编辑也会进窗口，但文件没换——**版本号不等于新鲜度**；② 同一 mod 会同时给 4.1 与 4.0 发双包，按发布时间取「最新」会落到旧线的回填包上——**判断某条 SPT 线的最新版必须按约束过滤**（见 11-08 窗口的「回填指针」）。

> **状态注记（2026-12-08）**：本机 `archive/forge/api/updates/` 现有 `2026-10-18-baseline`、`2026-11-01`、`2026-11-08`、`2026-12-08`，其中 12-08 另带 `2026-12-08-baseline/`（刷新前 catalog / compat / hot-index）。11-17 / 11-24 / 11-28 / 12-03 四个窗口是另一台机器补记的（见下方「补记」与 11-28→12-03 节），其 `rows.json` 数据目录不在本机。
> 原计划任务 `ForgeUpdateCheck` 在本机仍不存在（`schtasks /Query /TN "ForgeUpdateCheck"` 报「系统找不到指定的文件」）；`archive/forge/tools/check-forge-updates.ps1`（2026-10-18）只按 `hot-index.json` 里的 id 比对版本，不生成增量窗口。**本窗口是手跑，不是计划任务产出。**
> 逐 mod 版本检查最后一次记录在 `archive/forge/updates-state.json`（868 条，`checkedAt` 最晚 2026-12-02 08:41；出现过的检查日：08-08/09/11、10-27/28、11-03/09/21/30、12-02），这类检查只刷新状态，不产出窗口。
> 恢复/续跑命令不变：`node scripts/spt-kb/forge-delta.mjs --since 2026-12-08 --until <YYYY-MM-DD>`（抓取 + 分类，产出 `rows.json`；只重算已有窗口可加 `--analyze-only --out-dir <窗口目录>`），再在本页顶部按「## 窗口 YYYY-MM-DD → YYYY-MM-DD」追加一节（口径与结构复用 12-08 窗口）。
> 引用提醒：2026-12-08 之后 Forge 上发生了什么，本页尚未覆盖；引用本页结论时以 12-08 为截止。

## 窗口 2026-11-08 → 2026-12-08

> 抓取时间 2026-12-08 00:24–00:25（+08:00；`window-meta.capturedAt` = `2026-12-07T16:25:08Z`）。窗口用 `filter[updated_between]=2026-11-08,2026-12-09` 取，`until` 是开区间上界。
> 数据：`archive/forge/api/updates/2026-12-08/`（`mods-p1..p19.json` + `window-meta.json` + `rows.json` + `nf-crossref.json`）；摘要 `digest.json` 在 `.artifacts/forge-2026-12-08/`。
> 口径：**真版本变化** = `versions[].published_at` 落在窗口内；**仅元数据** = `updated_at` 在窗口内但所有版本都早于窗口（文件没换）；**best41** = 按 SPT 约束过滤后的 4.1 线最新版——直接取 `versions[0]` 会落到 4.0/3.11 回填包上（见「判读要点」②③）。这是 30 天窗口，日均与 11-08 那节的 7 天窗口不可直接比。

### 概况

| 指标 | 数值 |
|------|------|
| 窗口内更新 mod | **910**（30 天，日均 30.3；11-08 那节 7 天 166 条，日均 23.7） |
| 其中新发布 mod | **204**（总下载 192,146，中位数 519） |
| 已有 mod 更新 | **706** |
| 窗口内发布的版本总数 | **765**（新 mod 471 + 已有 mod 294；**366** 个 mod 至少发了一版） |
| 版本未变、仅描述/链接/兼容标注被编辑 | **544**（60%） |
| 与上一窗口重复出现的 mod | **147** |
| 标注 Fika 兼容 | **524 / 910**（58%；新 mod 82 / 204） |
| 4.1.6 精确 / 4.1.x 通用 / 约束停在旧线 / 无 4.1 版 | 345 / 535 / 11 / **19** |
| 窗口内发 ≥5 版的 mod | **28**（其中 8 个正好 10 版） |
| 最新指针落在旧线（4.0 / 3.11） | **16** |
| 版本号比上一发布回退（rollback） | **19**（真回退只有 **2** 条） |
| 全站 mod 数 | **2117 → 2306**（+189） |
| 4.1.x 兼容集 | **786 → 1004**（+218；hot-index 1004 条） |
| NF 的 93 个 Forge 编号被上游动过 | **69**（真发版 20、仅元数据 49） |

分类分布（窗口内，按条数）：Other 182、Overhauls 90、Items 79、Tools 76、Weapons 75、UI 66、Equipment 54、Scripting 50、Bots 47、Traders 40、Hideout 34、Quests 31、Audio 29、Locations 21、Clothing 11、Models 11、null 8、Locales 4、Retextures 2。

### 判读要点

**① 窗口里的「更新」有 87% 是平台批量戳的，不是那两天集体发版。** 910 条的 `updated_at` 有 **794 条**落在 12-02 / 12-03 两个 UTC 日（12-02 280 条、12-03 514 条；其余 116 条散在 11-12 → 12-07），其中 526 条只动元数据、268 条是本月真发过版的 mod 被一并重戳。按 `versions[].published_at` 数，全月每天稳定 **13–37 个版本**，12-02/03 没有尖峰；11-08 起的四天空档也是同一件事的反面——11-08..11-12 发过版的 **71 条**，`updated_at` 后来被重写到了 12-02/03。所以这两天是一次平台侧的批量元数据重写，别读成发布潮。这也是 544 条仅元数据占 60% 的主因。

**② 19 条「回退」里只有 2 条是真回退。** 其余是旧线回填指针与版本串命名差异：

| 类型 | 条数 | 例子 |
|------|------|------|
| 真回退（同线版本号倒退，且发布时间更晚） | 2 | **WTT - Content Backport 2512**：2.0.7（11-13 16:47Z）发布 1 分钟后被 **2.0.6**（16:48Z）覆盖，是作者撤回重发；**Tactical Selector 3511**：1.2.1（12-01 05:00Z）→ **1.2.0**（同日 19:25Z），首发日降号重发 |
| 旧线回填指针（最新指针落到 4.0 / 3.11 包） | 13 | Realistic Insurance 0.2.3→**0.0.95（4.0.13）**、Cabinet Looter 1.0.4→**0.5.4（4.0）**、bluehead's AIO Trader 5.3.1→**5.2.4（4.0）**、Black Exfil Revision 1.1.0→**1.0.0+spt3.9（3.11）**、FIR Fence Purchases 1.1.0→**1.0.0+spt3.9（3.11）** |
| 版本串命名差异（实际是同线前进） | 4 | Borkel's NVG `3.0.3+spt3.11`→3.0.4、PityLoot `1.0.0+4.0`→1.0.0、KeepLockedCases `1.0.1+spt4.0`→1.0.1、Miyako Carry Service `1.1.3+1`→1.1.4 |

**③ 16 条 pointerOld：`versions[0]` 指向旧线，4.1 最新必须看 best41。** 13 条与上表回填指针重叠，另外 3 条只在 pointerOld 里：Batteries Recharged（latest 1.1.1+4.0 → best41 1.1.1）、Rediscovered Loot Fix（1.0.0+spt4.0 → 1.0.0）、ASBP（latest 1.0.1 `~4.0` → best41 1.0.0 `>=4.0.0 <4.2`）。最干净的例子是 One Click Raid Loot Sorting：4.1 包是 1.2.2（11-22 18:59Z），4.0 包 1.0.4 晚 1 分钟发布，指针就落到了 1.0.4 上。

**④ 19 条窗口内条目根本没有 4.1 版本**（3.7 / 3.8 / 4.0 线，如 Bootlegger 2.0.4、Guiding Light 1.1.3、Insurance Plus 1.3.0）——进窗口只是元数据被动过，不该放进 4.1 视野。

### 值得跟进的已有 mod 更新

按下载量 × 对整合包的实际影响排序；要点按版本说明忠实摘录。

| Mod | ID | 版本 | SPT | 下载 | 要点 |
|-----|----|------|-----|------|------|
| Dynamic Maps | 1431 | 1.3.0 → **1.3.1** | ~4.1 | 866k | 圆形小地图（默认仍方形）+ 描边；Ctrl+Shift+Z 拖动小地图位置（编辑时不能移动/射击，ADS 会保存并取消）；Freecam/Fika 观战相机标记随相机更新；新增容器标记（愿望单物品在容器还是散落）；掉落物/背包/容器改静态标记 |
| Looting Bots | 812 | 1.8.0 → **1.8.1** | ~4.1.3 | 768k | bot 没空间时会用更好的战利品替换；允许 bot 嵌套背包与背心（可配置）；按技能与等级限制可拾取重量。修可用弹匣被估价、以物易物物品无条件被捡、狗牌识别、多口径弹匣识别、合并物品价值未计入、换直装武器后无用弹药不丢 |
| WTT - Content Backport | 2512 | 2.0.7 → **2.0.6** | ~4.1.6 | 662k | 最新内容（新近战武器、物品/服装/自定义）、PvE prestige 内容（锁在 commando 码后）、物品过滤器大量重平衡、修几个导致服务端刷屏的背心。2.0.7 已被撤，见判读 ② |
| WTT - CommonLib | 2310 | 3.0.7 → **3.0.8** | 4.1.3 | 510k | 只一件事：修 Fika 生成静态物（statics）的同步；Fika 用户只需从 3.0.7 升 |
| Fontaine's FOV Fix | 701 | 5.0.0 → **5.0.1** | 4.1.x | 371k | **现在硬依赖 Realism Common Lib ≥0.1.0**；修手枪/步枪全局相机速度只在用瞄具时生效；修与 Stance Overhaul 同用时平滑不生效 |
| Painter | 1025 | 2.0.0 → **3.0.1** | ~4.1.0 | 324k | 本窗口 changelog 只一条：修「Moscovium」任务把存档搞坏。3.0.0 的大版本改动不在本窗口记录里，升级前读 3.0.0 说明 |
| Epic's All in One | 1263 | 5.0.3 → **5.0.4** | ~4.1.6 | 303k | 集成 project refresh（着色器替换），让自制 shader 物品与基础游戏的光照风格统一 |
| Lots of Loot Redux | 1619 | 4.2.2 → **4.2.3** | ~4.1.2 | 272k | 修有 ref room / marked room 的地图在别的 mod 加保底战利品时开局失败；新增 `KeepFullScavRaidLoot`（阻止 SPT 削减中途加入的 scav 战局战利品）；把某物品概率设 0 现在真的不在散落容器/背包/marked room 生成；任务物品不再进散落容器与背包 |
| MANIMAL'S ICEBREAKER BACKPORT | 2866 | 1.2.4 → **1.2.5** | ~4.1.6 | 104k | 新增 Ragman 的可选「sudak tudak」套件任务：进破冰船可以照旧付 50 万船票，也可以带 kit |
| ORBIT 3.0 | 2706 | 3.4.0 → **3.5.0** | ~4.1.6 | 93k | 全清式搜刮（每个搜刮目标 20% 概率变全扫、不限时、过滤器仍生效）；开锁后进房搜（Voron 藏身处、Shoreline 小屋含独立保险箱）；最近尸体优先；识别非小队击杀的尸体。**从 3.1.X 升级且用 Fika，要先删 `Orbit.Fika.dll`** |
| Keys In Loot (KIL) | 1248 | 2.1.0 → **2.2.0** | ~4.1.0 | 78k | 两个可选钥匙助手：进行中任务的坏运气保护（连续 3 局空手后每局 +0.5x，最高 5.0x）、游戏内愿望单钥匙聚焦；默认 `Balanced`（2x2 夹克），要 1.7.0 的 3x3 手感得设 `"preset": "Maniac"`；纯服务端、wipe 中途可加、仅 Fika 主机 |
| ISB Aishi | 2478 | 2.0.6 → **2.0.7** | 4.1.6 | 76k | 重排外观变体生成：同一迷彩下的换色按「一个」算，避免 bot 生成概率被稀释；修 21 个 ComTac VII 迷彩变体克隆了 ComTac VI 属性 |
| All Quests Checkmarks | 2025 | 1.4.1 → **1.4.2** | ~4.1 | 75k | 新增德语（社区贡献）；改进仓库物品计数性能（社区贡献） |
| Manimal's 1.0 Interchange Expansion Backport | 3025 | 1.0.9 → **1.0.10** | ~4.1.6 | 64k | 修 1.0.9 导致服务端拒绝启动的问题，无代码改动 |
| Audio Accessibility Indicators | 1760 | 2.1.0 → **2.2.0** | ~4.1 | 62k | 整个 mod 推倒重写；配置项大幅增加；拔雷/拉环/投掷/落地都有指示；每类指示带距离徽章、按 bot 共享以免刷屏；枪声/移动/语音指示重做；队友指示不再全有全无。作者注明 Fika 可能仍可用但未测，**别装 headless** |
| Raid Review | 1479 | 1.10.0 → **1.11.0** | ~4.1.6 | 62k | 跟随 COMET 交火（谁守角、谁绕后、谁对队友死亡有反应，被放弃的机动也标出来）；追踪掉落的弹匣；在地图与参与者列表里识别 PBT 作弊者（含人格与作弊分配，导出时带走）；毒气死亡加爆炸图标；战局间自动重连、计划清理保护录制中的战局 |
| Make Shotguns Great Again! | 1453 | 1.20.0 → **1.21.0** | ~4.1.6 | 62k | 五把 20ga 霰弹枪（Remington 870、Mossberg 590、MTs-255-20、Saiga-20K、MP-155）；新 Dracarys GEN-12 枪管、M-LOK 护木与 Shorty 配置；本 mod 弹药加 `ammoStackSizes`；修枪托与第二个枪托同时装 |
| PIT Fireteam | 2676 | 1.1.3 → **1.1.4** | ~4.1.0 | 47k | PMC karma：更高的 karma 把招募友方 PMC 的概率最多提 20 个百分点（Tiered Pickup 或 Allegiance 模式）；修装 Interface11Backport 时队友档案控制项重叠；友方遭遇战里中立 AI 在被反击前最多对跟随者造成 10 点总伤害 |

**仅元数据、文件没换的大牌**（别当成发布）：Server Value Modifier [SVM] 236（137.5 万，2.2.3）、SAIN 791（137.2 万，4.5.1）、UI Fixes 1342（49 万，6.0.4）、Questing Bots 1109（45.5 万，1.2.0）、Kaeno-TraderScrolling 1089、WTT- Artem 1023、WTT- Armory 2246、ACCURATE CIRCULAR RADAR 1100、Tactical Gear Component 1125、UnityToolkit 1426、Borkel's Realistic NVG 954、APBS 1594、WTT - Pack 'n' Strap 1278、MergeConsumables 1657。这类本窗口 **544 条，占 60%**。

### 新 mod 精选

下载 ≥1000 的共 65 条；下表 14 条按下载量与对整合包的影响取。

| Mod | ID | 版本 | SPT | 类别 | 下载 | 一句话 |
|-----|----|------|-----|------|------|--------|
| Shinni's 1.0 QuestsBackport | 3340 | 0.4.6 | ~4.1.0 | Quests | 6831 | 把 SPT 4.1 的任务补到 1.0 PvE：32 个新任务、411 个更新；纯服务端，兼容 Fika 与 RefFriendlyQuests |
| Total Optimization | 3372 | 1.8.0 | 4.1.6 | Other | 6225 | 说明只有一句「Get rid of lags!」，纯性能向 |
| COMET | 3443 | 1.3.0 | ~4.1.6 | Bots | 6220 | 给 SAIN 的战斗 AI 层，让 PMC 打得像真人玩家 |
| Scope Handjob | 3427 | 1.4.0 | 4.1.6 | Weapons | 5131 | 开镜/切换倍率时手真的在操作瞄具，不再是遥控镜 |
| Gravity | 3360 | 1.2.0 | 4.1.6 | Bots | 5114 | 把刷新（spawns）与配装（loadouts）放进同一处 |
| The Bot Loading Freeze Fix | 3370 | 1.1.0 | 4.1.6 | Bots | 4502 | 4.1.6 客户端/headless：修战局约两分钟时一次性生成备用 bot 档案造成的 ~1 秒卡死 |
| GamePanelHUD | 3358 | 4.0.2 | 4.1.6 | UI | 3865 | 4.1.6 全能 HUD：罗盘（含撤离/空投/任务标记）、弹量、血条、受击方向、击杀提示、手雷计数；捆绑 KmyTarkovApi 2.0.0 |
| Fums' 1.3 Customs Backport | 3434 | 1.0.7 | >=4.1.6 | Locations | 3798 | 把 1.3 的海关搬到 4.1，Reshala 的营房可以进去搜了 |
| SOCOM Armory — Unofficial SPT 4.1.6 Port | 3375 | 3.0.5 | =4.1.6 | Traders | 3556 | MT_Militia 的 SOCOM Armory 非官方 4.1.6 移植：自定义商人、任务线、装备、武器预设 |
| Juggernaut From TushonkaGroup | 3452 | 1.1.3 | 4.1.6 | Equipment | 3194 | 超重型动力外骨骼：全 6 级甲、带热成像描边的头盔、巨大力量、每 5 分钟换电池；Labs 有个穿同款的 boss 拿无限榴弹发射器 |
| SPT Speedups | 3525 | 1.1.0 | ~4.1.0 | UI | 3176 | 战局后回菜单更快、进战局加载更快、交任务卡顿更少——纯性能向 |
| Engine Fixes | 3544 | 0.21.4 | 4.1.6 | Other | 3079 | 兼容、安全、验证过的引擎性能优化与 Mip Streaming 改造：更高帧、更少卡顿、更低显存，无画质损失；本版加 FIKA 与 headless 支持 |
| Hideout Interiors | 3326 | 1.2.0 | ~4.1.0 | Hideout | 2824 | 藏身处里一件一件摆：挑出、移动、旋转、隐藏、归类任意道具，还能复制藏身处已有的东西当装饰 |
| Prestige Perks | 3332 | 0.1.11 | 4.1.6 | Overhauls | 2803 | 声望大修：降低要求 + 新 perk 系统 |

### 其余新 mod

剩 **190 条**（204 减上表 14）。长尾按类别铺开：UI 32、Weapons 32、Other 25、Overhauls 15、Equipment 13、Scripting 12、Tools 10、Hideout 9、Bots 8、Items 8、Audio 8、Traders 5、Clothing 5、Quests 3、Locations 2、Models 2、Retextures 1。204 条新 mod 里下载 ≥1000 的有 65 条、<100 的 16 条、<50 的 5 条——尾部很薄。有意思的几条：Satellite 3373（浏览器里的实时战局地图 + 战局回放，2751）、Real Sound Simulation (BETA) 3367（逐面墙/门/房间实时追踪 3D 声音，2217）、WHERES MY BODY? 3426（第一人称渲染全身，2140）、StripperClips 3409（莫辛/SKS/SVT-40/AVT-40 桥夹装填，1884）、Winter Outbreak 3392（体素雪、低温、结冰湖面、暴风雪，1709）。

### 主题观察

1. **新 mod 前五里三条是 AI 与手感层**：QuestsBackport 6831、Total Optimization 6225、COMET 6220、Scope Handjob 5131、Gravity 5114。COMET 给 SAIN 加战斗行为、Gravity 把刷新与配装收拢、Scope Handjob 让手去操作瞄具——4.1 上卖得动的是「AI 像人、操作有反馈、卡顿变少」，不是新装备。
2. **1.x 内容回填从「整包」变成「逐块」**：本窗口同时有 QuestsBackport（32 新任务/411 更新）、Fums' 1.3 Customs、Interchange Expansion 1.0.10、Icebreaker 1.2.5（Ragman 可选任务换船票）、Manimal's Halloween 2026 Backport、Labs Office / Lighthouse Rework。没有官方 1.0/1.3 → 4.1 移植路径的迹象，社区在按地图和系统拆件搬。
3. **优化/引擎修复成批出现，并且开始碰 headless**：Total Optimization 6.2k、The Bot Loading Freeze Fix 4.5k（战局约 2 分钟时一次性生成备用 bot 档案造成 ~1 秒卡死）、SPT Speedups 3.2k、Engine Fixes 3.1k。Engine Fixes 作者实测 headless 客户端内部快约 30%，但明说只测过 SAIN+ORBIT——这类 mod 直接决定 Fika 主机能扛多少人。
4. **Fika 已是默认项，4.1.6 是默认目标**：524/910（58%）标注 Fika 兼容，新 mod 82/204（40%）；4.1.6 精确 345 条，无 4.1 版只剩 19 条。成熟 mod 也在追 4.1.6 的节奏：K9 Companion（上一窗口首发）本窗口又发 10 版，ORBIT 与 ECOTI 各 6 版。
5. **迭代频率比上一窗口快一档，但六成「更新」是元数据**：28 个 mod 窗口内 ≥5 版，8 个正好 10 版（Zero Menu Time、TCF Mod Manager、K9 Companion、Phoenix DRX、Scope Handjob、Gravity、QuestsBackport、Escape From Borderlands）；上一窗口的天花板是 7 版。同期 544 条（60%）只改描述/兼容标注，SVM（137.5 万）、SAIN（137.2 万）、UI Fixes（49 万）、Questing Bots（45.5 万）全在这一类——按 `updated_at` 排序的日报会把它们顶到最前。

### 对《永远的诺文斯克》的影响

NF 的 93 个 Forge 编号里，本窗口被上游动过 **69 条**，其中 **20 条真有新版本**、49 条只是元数据。下表按下载量取 18 条，包内版本来自 `nf-crossref.json` 的 `packVersion`，4.1 线最新取 `best41`：

| Mod | 包内 | 4.1 线最新 | 判断 |
|-----|------|-----------|------|
| Dynamic Maps | 1.2.1 | **1.3.1** | 低风险，建议跟：小地图可拖位置、容器标记 |
| Looting Bots | 1.8.0.0 | **1.8.1** | 低风险：替换更好战利品、嵌套背包、按技能限重 |
| WTT - Content Backport | 2.0.5.0 | **2.0.6** | 内容红利（新近战/服装/PvE prestige）；注意 2.0.7 已被作者撤回 |
| WTT - CommonLib | 3.0.6 | **3.0.8** | Fika 静态物同步修复；只有 Fika 需要，且从 3.0.7 起才必要 |
| Fontaine's FOV Fix | 4.1.0 | **5.0.1** | 硬依赖 Realism Common Lib ≥0.1.0；与 Stance Overhaul 三件同批 |
| Painter | 3.0.0 | **3.0.1** | 只修「Moscovium」任务坏档；跨 3.0 大版本，升前读 3.0.0 说明 |
| Epic's All in One | 5.0.1 | **5.0.4** | project refresh 着色器，视觉一致性；ECOT 2.0.2 现硬依赖它 |
| ORBIT 3.0 | 2.1.1.0 | **3.5.0** | 大版本（跨 3.x，窗口内 6 版）；Fika 用户删 `Orbit.Fika.dll`，留回滚点 |
| Audio Accessibility Indicators | 2.1.0 | **2.2.0** | 推倒重写、配置项大增；不能装 headless |
| PIT Fireteam | 0.10.3 | **1.1.4** | 跨 1.0 正式版，改动面大；PMC karma 与友方误伤规则变了 |
| ECOT - Eukyre's Consortium of Things | 2.0.1 | **2.0.2** | 硬依赖 Epic's AIO；.40 武器重平衡 |
| CloudSix - Volumetric Clouds | 4.0.0 | **4.0.4** | 眼适应按直射光、云影更准；画质套装一起动才一致 |
| Eco's Attachment Emporium | 3.0.0 | **3.1.0** | **升级要删旧目录**；新增 NOBUHIRO/AXON 压力垫与线缆 |
| Russian Special Forces Pack | 2.0.1 | **2.0.2** | **升级要删旧目录**；新增 AK15(2021)、Zenitco AKM 无托套件、ORSIS 12.7 |
| SPT Realism Common Lib | 0.0.2 | **0.1.0** | 修装备/玩家/武器状态事件时序与腰射精度；依赖方（FOV Fix / Stance）要一起升 |
| SPT Stance Overhaul | 0.0.2 | **0.1.1** | 要求 Common Lib 0.1.0；修新局 NRE、状态切换导致的动画卡顿与耐力叠加 |
| Tushonka Territories | d2026.10.13.0 | **3.0.0** | **必须完全卸载旧版再装**；阵营选择、魅力修正、回归模式 |
| ReflectSix | 1.0.0 | **1.0.3** | 与基础天空/云、TraceSix 的反射联动修复 |

> 升级顺序：先上独立低风险的 Dynamic Maps / Looting Bots / Painter；再上 **FOV Fix 5.0.1 + Realism Common Lib 0.1.0 + Stance Overhaul 0.1.1** 三件同批（FOV Fix 与 Stance 都要求 Common Lib 0.1.0）；ORBIT 3.5.0、PIT 1.1.4、WTT Content Backport 2.0.6 各自单独一批并留回滚点——ORBIT 跨大版本、PIT 跨 1.0、Content Backport 刚被作者撤回重发过。
>
> Eco's、Russian SF、Tushonka Territories 三个版本说明都写着「先删旧目录 / 完全卸载」，别覆盖安装。另外 49 条只是元数据（SAIN 4.5.1、UI Fixes 6.0.4、WTT Artem / Armory、Tactical Gear Component、UnityToolkit、APBS、Pack 'n' Strap……），不算本窗口的升级项；MoreBotsAPI 包内 2.1.1 对 best41 2.1.2 也还差一版，但 2.1.2 发布于 11-06、早于本窗口，记在上一窗口账上。

### 数据产物

- 窗口原始与派生：`archive/forge/api/updates/2026-12-08/{mods-p1..p19.json, window-meta.json, rows.json, nf-crossref.json}`（19 页分页；`rows.json` 910 条，含 `newMods` / `updatedMods` / `all` 三个数组）。
- 全量快照已刷新：`api/mods-catalog.json` 2117 → **2306**、`api/compat-4.1x.json` 786 → **1004**、`hot-index.json` **1004** 条。
- 刷新前基线：`api/updates/2026-12-08-baseline/{mods-catalog, compat-4.1x, hot-index}.json`（2117 / 786 / 786）。

## 补记：2026-11-09 → 2026-11-28 三个窗口（此前只落盘未入日志）

> 这三个窗口的 rows.json 当时已生成，只是没写进本日志。数字直接取自各自窗口目录，口径与正式窗口一致。
> 三窗回填指针合计 2 例、版本回退 2 例，都出现在「已有大 mod」里，装包时按 best41 取。

### 窗口 2026-11-17（2026-11-09 → 2026-11-17，2026-12-02 补记）

| 指标 | 数值 |
|------|------|
| 窗口内更新 mod | 162 |
| 新发布 mod | 51 |
| 已有 mod 更新 | 111 |
| 窗口内版本数 | 212 |
| 真版本变化 / 仅元数据 | 127 / 35 |
| 标注 Fika | 75 |
| best41 标 4.1.6 | 87 |
| 回填指针 / 版本回退 | 0 / 1 |

| 新 mod | ID | 版本 | SPT | 下载 |
|---|---|---|---|---|
| The Bot Loading Freeze Fix | 3370 | 1.1.0 | 4.1.6 | 1,947 |
| Total Optimization | 3372 | 1.8.0 | 4.1.6 | 1,749 |
| Shinni's 1.0 QuestsBackport | 3340 | 0.3.2 | ~4.1.0 | 1,573 |
| Sage's Advanced Movement [SAM] | 3348 | 1.0.1 | 4.1.* | 1,135 |
| Manimal's Halloween 2026 Backport | 3369 | 1.0.0 | ~4.1.6 | 1,024 |
| Real Sound Simulation (BETA) | 3367 | 0.9.3 | 4.1.6 | 953 |

窗口内发 ≥3 版：TSD Technologies 7 版、Hideout Last Stand 6 版、Escape From Borderlands 6 版、Gravity 5 版、Anarchy Flea 5 版、TCF Mod Manager 5 版、Zero Menu Time 4 版、Real Sound Simulation (BETA) 4 版、UH60 - Fast Rope Insertion 4 版、Shinni's 1.0 QuestsBackport 4 版、US Army Ranks 4 版、T∗∗∗∗∗ Override [SP CHEAT] 3 版、World Mail Alerts - History & Money Graph -> Add 16 Translations 3 版、Sound Engine Backport 3 版、Dr K's SPZombies 3 版、Fika Hub 3 版、K9 Companion 3 版。

| Mod | ID | 版本 | SPT | 下载 |
|---|---|---|---|---|
| Looting Bots | 812 | 1.8.0 → **1.8.1** | ~4.1.3 | 761k |
| WTT - Content Backport | 2512 | 2.0.7 → **2.0.6** | ~4.1.6 | 620k |
| WTT - CommonLib | 2310 | 3.0.7 → **3.0.8** | 4.1.3 | 483k |
| MANIMAL'S ICEBREAKER BACKPORT | 2866 | 1.1.3 → **1.2.4** | ~4.1.6 | 87.7k |
| ORBIT 3.0 | 2706 | 3.1.0 → **3.1.1** | ~4.1.6 | 76.4k |
| All Quests Checkmarks | 2025 | 1.4.0 → **1.4.1** | ~4.1 | 70.3k |
| Camo And Stickers | 2658 | 1.20.0 → **1.21.0** | 4.1.* | 57.2k |
| Manimal's 1.0 Interchange Expansion Backport  | 3025 | 1.0.9 → **1.0.10** | ~4.1.6 | 53.1k |

### 窗口 2026-11-24（2026-11-16 → 2026-11-24，2026-12-02 补记）

| 指标 | 数值 |
|------|------|
| 窗口内更新 mod | 171 |
| 新发布 mod | 55 |
| 已有 mod 更新 | 116 |
| 窗口内版本数 | 203 |
| 真版本变化 / 仅元数据 | 139 / 32 |
| 标注 Fika | 100 |
| best41 标 4.1.6 | 84 |
| 回填指针 / 版本回退 | 1 / 1 |

| 新 mod | ID | 版本 | SPT | 下载 |
|---|---|---|---|---|
| Scope Handjob | 3427 | 1.0.3 | 4.1.6 | 1,255 |
| StripperClips | 3409 | 1.1.0 | ~4.1.6 | 1,039 |
| WHERES MY BODY? | 3426 | 1.0.1 | ~4.1 | 1,034 |
| Devil - Cultist Operator | 3408 | 1.1.0 | 4.1.6 | 1,023 |
| Winter Outbreak | 3392 | 1.0.1 | ~4.1.6 | 999 |
| Better Expanded Arena & Quality Overhaul | 3406 | 1.0.0 | ~4.1 | 987 |

窗口内发 ≥3 版：Zero Menu Time 10 版、Gravity 5 版、Scope Handjob 4 版、Fums' 1.3 Customs Backport 4 版、ECOTI - Enhanced Clip-On Thermal Imager 4 版、TCF Mod Manager 4 版、Aftermath (BETA) 3 版、ORBIT 3.0 3 版、One Click Sell Nested Loot 3 版、Satellite 3 版。

| Mod | ID | 版本 | SPT | 下载 |
|---|---|---|---|---|
| Dynamic Maps | 1431 | 1.2.1 → **1.3.0** | ~4.1.0 | 849k |
| Fontaine's FOV Fix | 701 | 5.0.0 → **5.0.1** | 4.1.x | 367k |
| Painter | 1025 | 2.0.0 → **3.0.1** | ~4.1.0 | 321k |
| ORBIT 3.0 | 2706 | 3.2.1 → **3.3.0** | ~4.1.6 | 81.6k |
| Raid Review | 1479 | 1.10.0 → **1.11.0** | ~4.1.6 | 61.3k |
| Camo And Stickers | 2658 | 1.20.0 → **1.21.0** | 4.1.* | 59.2k |
| Manimal's CS Gas | 2864 | 2.0.1 → **2.1.0** | ~4.1.6 | 56.0k |
| Gambler Trader | 1456 | 2.0.0 → **2.0.1** | ~4.1.0 | 50.8k |

### 窗口 2026-11-28（2026-11-24 → 2026-11-28，2026-12-02 补记）

| 指标 | 数值 |
|------|------|
| 窗口内更新 mod | 55 |
| 新发布 mod | 17 |
| 已有 mod 更新 | 38 |
| 窗口内版本数 | 71 |
| 真版本变化 / 仅元数据 | 45 / 10 |
| 标注 Fika | 33 |
| best41 标 4.1.6 | 34 |
| 回填指针 / 版本回退 | 1 / 0 |

| 新 mod | ID | 版本 | SPT | 下载 |
|---|---|---|---|---|
| Hawks's Ballistic Shields | 3459 | 0.5.0 | 4.1.6 | 841 |
| Better tactical devices handling | 3464 | 1.1.0 | ~4.1.6 | 800 |
| Tushonka: Most Wanted | 3455 | 1.0.0 | 4.1.6 | 707 |
| BetterFlashbang | 3463 | 1.0.0 | 4.1.6 | 555 |
| Welcome Gifts | 3461 | 4.3.3 | 4.1.6 | 551 |
| L115 | 3469 | 0.0.3 | 4.1.6 | 500 |

窗口内发 ≥3 版：Convoy 4 版、Phoenix DRX 4 版、Shinni's 1.0 QuestsBackport 4 版、Welcome Gifts 3 版、Skeleton Key  3 版、Escape With Pulchra 3 版。

| Mod | ID | 版本 | SPT | 下载 |
|---|---|---|---|---|
| Epic's All in One | 1263 | 5.0.3 → **5.0.4** | ~4.1.6 | 298k |
| Late to the Party | 814 | 3.1.1 → **3.1.2** | ~4.1.0 | 48.6k |
| Skill Distribution | 2144 | 1.3.0 → **1.4.0** | ~4.1 | 45.3k |

## 窗口 2026-11-28 → 2026-12-03

> 抓取时间 2026-12-02（+08:00）；窗口开区间。SPT 4.1.6 已发布，新 mod 多数直接标 4.1.6。
> 数据：archive/forge/api/updates/2026-12-02/（mods-p1..p3 + window-meta + rows）。

### 概况

| 指标 | 数值 |
|------|------|
| 窗口内更新 mod | **108** |
| 其中新发布 mod | **29** |
| 已有 mod 更新 | **79** |
| 窗口内发布的版本总数 | **112** |
| 真版本变化 / 仅元数据 | **85 / 23** |
| 标注 Fika 兼容 | **62 / 108** |
| best41 标 4.1.6 | **54** |
| 回填指针 / 版本回退 | **0 / 1** |

分类分布：Other 20、Overhauls 17、Weapons 15、Bots 8、UI 7、Tools 7、Traders 5、Hideout 5、Scripting 4、Items 4、Equipment 4、Quests 4、Audio 2、Locations 2、null 1、Retextures 1、Models 1、Clothing 1。

### 新 mod（按下载）

| 新 mod | ID | 版本 | SPT | 下载 |
|---|---|---|---|---|
| Textures How I Want | 3480 | 2.0.0-alpha.1 | 4.1.6 | 799 |
| Hawks's Alexandre Arms .50 Beowulf | 3486 | 0.1.0 | 4.1.6 | 752 |
| DSR-Precision DSR-1 (.338 Lapua Magnum) | 3498 | 1.0.0 | ~4.1.0 | 652 |
| Awesome Case Resizer | 3481 | 1.0.0 | 4.1.6 | 512 |
| Sankese Arms | 3499 | 1.0.0 | ~4.1 | 431 |
| Vini's M1873 'Trapdoor' | 3487 | 1.0.0 | ~4.1.6 | 428 |
| Move My Pockets | 3482 | 1.0.0 | 4.1.6 | 428 |
| Steyr TMP & SPP | 3493 | 1.0.0 | 4.1.6 | 414 |
| Force restock trader | 3485 | 1.0.0 | 4.1.6 | 303 |
| Tauken's Recoil Tweaker | 3491 | 2.0.1 | ~4.1 | 234 |

窗口内发 ≥3 版：Professional 5 版、Escape From Tushonka — Live-style Launcher 5 版、Shmees Survival Mod 4 版、FleshEater - Devour Corpses to Survive [SPT 4.1.x] 3 版、Hawks's Ballistic Shields 3 版、Scope Handjob 3 版、Gravity 3 版、Tauken's Recoil Tweaker 3 版。

### 值得跟进的已有 mod 更新（下载 ≥5k）

| Mod | ID | 版本 | SPT | 下载 |
|---|---|---|---|---|
| Dynamic Maps | 1431 | 1.3.0 → **1.3.1** | ~4.1 | 859k |
| ORBIT 3.0 | 2706 | 3.3.0 → **3.4.0** | ~4.1.6 | 88.7k |
| Audio Accessibility Indicators | 1760 | 2.1.0 → **2.2.0** | ~4.1 | 62.0k |
| Camo And Stickers | 2658 | 1.21.0 → **1.22.0+preview.4** | 4.1.* | 61.1k |
| Make Shotguns Great Again! | 1453 | 1.20.0 → **1.21.0** | ~4.1.6 | 61.0k |
| Softcore (Proper Singleplayer Experience for SPT) | 742 | 3.2.1 → **4.0.0-beta.1** | 4.1.6 | 52.5k |
| Geko's Better Progression | 2088 | 2.0.1 → **2.2.0** | ~4.1.0 | 22.5k |
| Bring Back Concussion | 2550 | 1.2.2 → **1.3.0** | ~4.1 | 16.8k |
| Unlock All Hideout Customization | 2053 | 1.1.1 → **2.1.0** | ~4.1 | 14.2k |
| TCF Mod Manager | 2945 | 1.32.0-beta → **1.33.0-beta** | >=4.0.13 | 14.1k |
| BackpackGunSlot | 3141 | 1.1.3 → **1.1.4** | 4.1.6 | 13.6k |
| Temporary Fixes | 1525 | 4.0.1 → **4.1.0** | ~4.1 | 11.7k |
| Better BepInEx | 3207 | 1.0.5 → **1.0.6** | ~4.1.0 | 11.0k |
| Ombarella | 2315 | 0.5.1 → **3.0.1** | ~4.1 | 8.8k |
| Little Addons | 1197 | 2.0.0 → **3.0.0** | ~4.1.6 | 8.0k |
| Better Flea | 3177 | 2.6.2 → **2.7.0** | ~4.1 | 7.7k |
| Underbarrels Buffed | 2654 | 1.0.0 → **1.0.1** | 4.1.6 | 6.3k |
| Shinni's 1.0 QuestsBackport | 3340 | 0.4.5 → **0.4.6** | ~4.1.0 | 6.2k |
| K9 Companion | 3256 | 1.5.1 → **1.5.2** | ~4.1.0 | 5.8k |
| Factory Classic | 3041 | 1.3.2 → **1.3.3** | ~4.1.3 | 5.1k |

### 判读

- **4.1.6 落地**：best41 标 4.1.6 的有 54 条；新 mod 的兼容标注基本全部指向 4.1.6。整包要升 4.1.6 的话，这轮是最安全的一批。
- **回填指针本轮为 0**：没有出现「最新指针落在旧 SPT 线包上」的情况。
- **版本回退 1 例**：Tactical Selector（3511）1.2.1 → 1.2.0，装包按回退后的 1.2.0 取。
- **Softcore 跳到 4.0.0-beta.1**（742，52.5k 下载）：beta 不进整合包，等正式版。
- 新 mod 集中在武器、贴图与 UI 工具，加装前先看是否新增资产/框架依赖。

## 窗口 2026-11-01 → 2026-11-08

> 抓取时间 2026-11-08 14:00（+08:00）；`updated_at` 实际覆盖 `2026-11-01T00:42Z` → `2026-11-08T05:27Z`，无重叠、无缺口。
> 数据：`archive/forge/api/updates/2026-11-08/`（mods-p1..p4 + window-meta + rows + nf-crossref）。

### 概况

| 指标 | 数值 |
|------|------|
| 窗口内更新 mod | **166** |
| 其中新发布 mod | **69**（总下载 26,994，中位数 244） |
| 已有 mod 更新 | **97** |
| 窗口内发布的版本总数 | **200**（118 个 mod 至少发了一版） |
| 版本未变、仅描述/链接被编辑（文件未换） | **48** |
| 与上一窗口重复出现的 mod（连续两窗都在改） | **53** |
| 4.1.6 精确约束 / 4.1.x 通用 / 无 4.1 版 | 76 / 86 / 2 |
| 标注 Fika 兼容 | **89 / 166**（54%；新 mod 里 22 / 69） |
| 一周内发 ≥3 版的 mod | **18**（PPES 7 版、Escape From Borderlands 7 版、Shopping List 6 版、TrueView 6 版、Price Index 5 版） |
| 全站 mod 数 | **2044 → 2117**（+73） |
| 4.1.x 兼容集 | **702 → 786**（+84；其中 204 条带 4.1.6 版本） |

分类分布（窗口内）：Overhauls 21、UI 19、Other 16、Clothing 15、Items 12、Weapons 11、Bots 11、Equipment 9、Tools 9、Scripting 8、Quests 8、Hideout 7、Locations 6、Audio 5、Traders 5。

### 判读口径的两处更正

**① 「版本变化」不再用快照版本号比。** 上一窗口的口径是「与本地 compat 快照的最新版本号不同」，会把「同一版本重新发布 / 元数据编辑」和「版本号回退」混在一起。本窗口改用可自证的口径：某 mod 在窗口内有版本发布（`versions[].published_at` 落在窗口内）→ 真版本变化；否则 → 仅元数据。两者都能从窗口数据本身判出来，不依赖快照。

**② 「按发布时间取最新版本」会取到旧 SPT 线的回填包。** 本窗口抓到 3 个反例，都是同一 mod 同时维护 4.1 与 4.0 双包、最新指针落在 4.0 包上：

| Mod | ID | 发布时间上的「最新」 | 4.1 线实际最新 |
|-----|----|----------------------|----------------|
| Russian Special Forces Pack | 3035 | 1.0.1（4.0.13） | **2.0.1（4.1.6）** |
| Cabinet Looter | 3103 | 0.5.4（~4.0.0） | **1.0.4（~4.1.0）** |
| Realistic Insurance | 2949 | 0.0.95（~4.0.13） | **0.2.3（~4.1）** |

> 所以判断「某条 SPT 线的最新版」必须按约束过滤后再取发布时间；直接取 `versions[0]` 或「updated_at 最新」都会看错。反过来，版本号也不是 SPT 线：Fontaine's FOV Fix 这周从 4.1.0 跳到 **5.0.0**，约束仍是 `4.1.x`——版本号跨大版本不等于换线。

### 值得跟进的已有 mod 更新

按下载量 × 对整合包的实际影响排序；要点按版本说明忠实摘录。

| Mod | ID | 版本 | SPT | 下载 | 要点 |
|-----|----|------|-----|------|------|
| Fontaine's FOV Fix | 701 | 4.1.0 → **5.0.0** | 4.1.x | 361k | **现在硬依赖 Realism Common Lib ≥0.0.3**；与 Stance Overhaul 联动（左侧肩/替代瞄准的相机交互修复）；瞄准镜相机速度改为在手枪/步枪倍率之上再乘一个系数 |
| MoreBotsAPI | 2426 | 2.1.1 → 2.1.2 | ~4.1.5 | 146k | 移除强制 SAIN 依赖；修未注册 bot 的 NRE；修与 spawn 类 mod 的注册顺序问题——PIT / SWAG 这类上层 mod 会直接受益 |
| Bot Callsigns - Reloaded | 1873 | 2.0.5 → 2.0.6 | ~4.1 | 74k | 新增约 200–300 个 bot 名字 |
| ISB Aishi | 2478 | 2.0.5 → 2.0.6 | 4.1.6 | 60k | 热修：White Tusks 插板对齐原版血量、两把改装 Glock 降到 LL2/$650、BlackRock/ANA 贴图与声音修复、任务标识符冲突 |
| SPT Mod Manager | 2851 | 0.7.0 → **0.8.0** | 4.1.x | 41k | 新增 MO2 式 mod profiles（solo / Fika 各一套）、存档自动切换、配置导出/导入（带版本与目录 ID）、更新检查重做 |
| PIT Fireteam | 2676 | 1.1.0 → 1.1.1 | ~4.1.0 | 41k | 1.0 正式版（10-24）后的两连修：治疗/换弹/战斗移动/命令处理、SAIN 目标同步、名册头像与熟练度弹窗布局、战局装备准备 |
| Repair Max Durability | 1305 | 2.2.0 → 2.2.1 | ~4.1 | 40k | 修坏掉的配置项 |
| ISB Special Forces | 2485 | 2.0.2 → 2.0.3 | 4.1.6 | 22k | Black Division 预设改用 live 最新配装；ISB 可刷 PackNStrap 腰包（内有弹匣/药）；小队集结与共享目标修复 |
| Task Automation | 2238 | 1.3.1 → 1.4.0 | 4.1.6 | 20k | 移植到 4.1.6，无新选项（作者注明由 Claude 辅助、Kaan 实测、KnotScripts 复核） |
| ECOTI | 2930 | 3.4.4 → 3.5.0 | ~4.1.3 | 19k | 热成像描边可选颜色（按设备类型、全 RGB、彩虹动画） |
| Multiply Weight Limits | 2398 | 1.0.1 → 1.1.0 | ~4.1.6 | 17k | 适配 4.1.6 |
| Map Variants | 3040 | 1.0.3 → 1.1.0 | ~4.1.3 | 16k | 一张图可声明 2 个以上版本；地图界面/过境提示/加载标签/F12 默认项统一列出，≥3 时网格选择 |
| VisitAPI Framework | 2788 | 1.3.6 → 1.3.7 | ~4.1 | 15k | 一批新能力：不可回头窗口、跨脚本跳转、任务完成锁商人、掉落分组、AI 队友护送与指令、限时区域 |
| zezinho's PPES | 3232 | 1.7.6 → 1.7.7 | ~4.1.6 | 5.8k | 窗口内 7 连发（1.7.1→1.7.7），事件选择器的快速迭代期 |

**仅元数据、文件没换的大牌**（别当成发布）：Amands's Graphics 592（88 万下载，文件仍是 8-02 的 1.8.0）、Lotus 1232（19.5 万）、MergeConsumables 1657（9.3 万）、ORBIT 3.0 2706（7.1 万，3.1.0 发布于 10-31）、Content Backport - Prestiges 2540（6.7 万）、Raid Review 1479（6.0 万）。这类「假更新」本窗口 48 条，占 29%。

### 新 mod 精选

| Mod | ID | 版本 | SPT | 类别 | 下载 | 一句话 |
|-----|----|------|-----|------|------|--------|
| Sound Engine Backport | 3314 | 1.0.3 | ~4.1.0 | Audio | 3647 | 把 1.0 的整套声音引擎（含按每张地图重算的声学数据）回填到 4.1；两天 4 版 |
| K9 Companion | 3256 | 1.1.2 | ~4.1.0 | Overhauls | 1936 | 带进战局的 K9：跟随、咬人、嗅战利品、背装备；自带商人/犬舍升级/五段任务线，Fika 全员同步 |
| TrueView Overhaul | 3250 | 1.3.0 | 4.1.6 | Overhauls | 1135 | 执法记录仪式镜头、死区/惯性/移动重做、Euphoria 踉跄、体积血效；6 连发 |
| Escape From Borderlands | 3255 | 0.31.8 | 4.1.6 | Items | 1108 | 1500+ 件「传奇」物品；7 连发 |
| SWAG + Donuts | 3306 | 4.0.4 | ~4.1 | Bots | 1073 | 任意点位刷 bot（D2、海关破屋、撤离点），4 连发 |
| Tactical Reload - Benelli M3 S90 | 3268 | 1.0.0 | 4.1.* | Weapons | 964 | 恢复双管/四管装填动画 |
| LiveRaid | 3253 | 1.2.4 | 4.1.6 | Bots | 929 | 叠在 QuestingBots/SAIN/LootingBots 之上的行为层：谁在打谁、什么时候撤 |
| PBT - Progressive Bot Profiles | 3261 | 1.0.0 | ~4.1.6 | Bots | 908 | bot 会「进战局、配装、排队、成长」，进度型档案 |
| K.M.A. - Fika | 3269 | 1.1.0 | 4.1.x | Overhauls | 894 | 倒地不死：自救，或队友拖拽/打针/除颤救回；拆成 Fika / Solo 两个插件 |
| Hideout Extensions | 3257 | 1.2.0 | ~4.1.0 | Overhauls | 788 | 给藏身处加房间、移动区域 |
| K.M.A. - BodyDrag | 3308 | 1.0.1 | 4.1.x | Overhauls | 725 | 拖尸体（单人/合作）；1.0.1 修 Fika-only 类型污染 wtt-commonlib |
| Re-Classic | 3292 | 1.1.1 | 4.1.6 | Overhauls | 693 | 把 Tushonka 砍掉/没做完的多个特性补回来 |

其余 57 条下载 <700，长尾集中在 UI（13 条：CLASSIFIED、Tactical Supply Drops、Hideout We Deserve 等）、Other 8、Equipment 7、Weapons/Bots/Items 各 5。另有 11 条新 mod 下载 <50，属于刚上架或极小众工具。

### 主题观察

1. **Backport 从「内容回填」扩到「引擎回填」**：Sound Engine Backport 一周冲到新 mod 榜首（3.6k 下载、两天 4 版），修的是「VisitAPI 商人拜访场景无声」并通过 Battle Ambience 2.4.0；同批还有 Hideout Backport、Quest Backport、Content Backport - Prestiges、Interface 1.1（上一窗口）、Map Variants、Factory Classic、Transit Ram Cleaner。1.0/1.1 的系统正在被拆件搬回 4.1。
2. **Realism 在 4.1 是「拆件重写」，不是本体移植**：Fontaine 的 SPT Realism Common Lib 0.0.3 + SPT Stance Overhaul 0.1.0 同一天发布，FOV Fix 5.0.0 转为硬依赖；Stance Overhaul 明说「必须删旧配置」。但 **SPT Realism Mod 本体（416）仍停在 ~3.11.0**——最后一次实质版本 2025-11，2026-10-11 只是元数据。任何「Realism 已上 4.1」的说法都不成立；能移植的是组件（姿态、FOV、通用库），不是整套。
3. **Fika 合作层成型**：K.M.A. 三件套（Fika / Solo / BodyDrag）、PIT Fireteam 1.x、LiveRaid、SWAG + Donuts、PvP Spawner、Coop Quest Tracker 同窗出现。Fika 兼容已从「加分项」变成默认：89/166（54%），新 mod 22/69。
4. **Bot/AI 栈开始分层**：MoreBotsAPI 是 API，PBT 是进度档案，LiveRaid 是行为层，SWAG + Donuts 是生成层，Bot Traversal 补导航。NF 现有 MoreBotsAPI / PIT / ORBIT / SAIN / LootingBots，缺 PBT 与 LiveRaid——这两件是「AI 像活人」这一层目前最便宜的增量。
5. **小步快跑 + 长尾化**：18 个 mod 一周 ≥3 版；新版里德语命名的 4.1.6 小工具成批出现（Bigger Backpacks、Weightless Secure Container、Lock Doors、Accept All…），多是单人 QoL；说明 4.1.6 已是默认目标（76/166 精确 4.1.6，另 86 条 4.1.x 通用）。

### 对《永远的诺文斯克》的影响

NF 的 93 个 Forge 编号里，本窗口被上游动过的有 **13 条**；包内版本与 4.1 线最新版对照如下（`.artifacts/packs/norvinsk-forever/scan.json`，快照 2026-11-01）：

| Mod | 包内 | 4.1 线最新 | 判断 |
|-----|------|-----------|------|
| Fontaine's FOV Fix | 4.1.0 | **5.0.0** | 升级需同时上 Common Lib ≥0.0.3；与 Stance Overhaul 三件联动 |
| SPT Realism Common Lib | 0.0.2 | **0.0.3** | 新增模块注册服务、左倾/架设事件；其他依赖方要跟着升 |
| SPT Stance Overhaul | 0.0.2 | **0.1.0** | 动画抖动大修；**必须删旧配置**（BepInEx/config/com.fontaine.spt-stance-overhaul） |
| MoreBotsAPI | 2.1.1 | **2.1.2** | 低风险，建议跟 |
| PIT Fireteam | 0.10.3 | **1.1.1** | 跨 1.0 正式版，改动面大；升级前读 1.0/1.1 说明并留回滚点 |
| ORBIT 3.0 | 2.1.1 | **3.1.0** | 3.x 自 10-26 起；本窗口只是元数据。含预设预览/营地找掩体/撤离修复，属大版本 |
| Hj's Improved Customization UI | 1.1.1 | 1.1.2 | 仅元数据，文件未换 |
| MergeConsumables | 1.6.3 | 1.6.3 | 仅元数据 |
| Eco's Attachment Emporium | 3.0.0 | 3.0.0 | 仅元数据 |
| Russian Special Forces Pack | 2.0.1 | 2.0.1 | 仅元数据；注意「最新」指针在 1.0.1/4.0 回填包上 |
| RCTA - Metal Gear / Synaptic Rig | 1.0.4 / 1.0.8 | 同左 | 仅元数据 |
| Tushonka Territories | d2026.10.13.0 | 2.0.3 | 仅元数据 |

> 建议的升级顺序：MoreBotsAPI（独立、低风险）→ FOV Fix + Common Lib + Stance Overhaul（必须同批）→ PIT / ORBIT（大版本，单独一批并留回滚点）。13 条里 7 条只是元数据，不必动。

### 数据产物

- 窗口原始与派生：`archive/forge/api/updates/2026-11-08/{mods-p1..p4.json, window-meta.json, rows.json, nf-crossref.json, raw-all.json}`
- 全量快照已刷新：`api/mods-catalog.json`（2044 → 2117）、`api/compat-4.1x.json`（702 → 786）、`hot-index.json`（786 条）；`api/mod-categories.json` 补上平台新增的 **id 18 = UI**（此前本地快照缺该分类）。

## 窗口 2026-10-18 → 2026-11-01

### 概况

| 指标 | 数值 |
|------|------|
| 窗口内更新 mod | **187** |
| 其中新发布 mod | **71** |
| 已有 mod 更新 | **116** |
| 版本号发生变化 | **60** |
| 版本未变、仅描述被编辑（文件未换） | **45** |
| 本地 compat 快照查无此 id | **11** |
| SPT 约束分布 | 4.1.x 通用 100 / 含 4.1.6 **80** / 4.0.x 5 / 3.11.x 2 |
| 标注 Fika 兼容 | **107 / 187**（57%） |
| 本地 `archive/forge/mods/` 已有源码快照 | **94 / 187** |
| 在 `hot-index.json` 里（窗口内比对用 10-18 版本 636 条） | 105 / 187（11-01 重建后 **185 / 187**） |

> 全站 mod 数同时从 **2001**（本地 2026-10-18 快照）涨到 **2044**；4.1.x 兼容集从 **637** 涨到 **702**。平台新开分类 **id 18 = UI**（本地 9-17 的 `mod-categories.json` 还没有这个分类，本窗口 19 条落在 UI 下）。

### 值得跟进的已有 mod 更新

按下载量 × 对整合包的实际影响排序；要点为 changelog 的忠实中文摘录。

| Mod | ID | 版本 | SPT | 下载 | 要点 |
|-----|----|------|-----|------|------|
| UI Fixes | 1342 | 6.0.4（描述被编辑） | ~4.1 | 470k | 版本与文件都没动（9-29 发布），10-22 只改了 mod 描述 → 报告里的「更新」是假象；Edit Build 修复是 6.0.4 自带内容 |
| Questing Bots | 1109 | 1.1.0 → 1.2.0 | ~4.1.0 | 444k | Fika 增强：bot 生成状态在**所有客户端**显示（原本只在主机）；bot 调试 gizmo 全客户端可开 |
| Classic Movement | 1860 | 1.1.3（描述被编辑） | ~4.1.0 | 144k | 10-21 只编辑描述（作者在里面调侃同名作者），文件仍是 8-21 的 1.1.3 |
| Less Restricting Headwear | 922 | 4.0.0（描述被编辑） | ~4.1.0 | 138k | 内部重写发生在 10-15 发布 4.0.0 时；10-19 只补描述（按 4.1.6 构建、与任意内容包兼容） |
| MergeConsumables | 1657 | 1.6.3（描述被编辑） | >=4.1.3 | 91k | Fika 同步修复写在 9-21 发布的 1.6.3 描述里；10-31 只编辑描述，文件未换 |
| More Energy Drinks | 1688 | 1.3.1 → 1.3.2 | ~4.1 | 78k | 藏身处「名人堂」陈列修复；移除能量饮料触发心脏骤停的概率 |
| ORBIT 3.0 | 2706 | 2.1.1 → 3.1.0 | ~4.1.6 | 66k | 3.x 大版本：应用预设前可预览改动、自定义营地会找掩体/隐蔽位、撤离逻辑修复 |
| Raid Review | 1479 | 1.8.0 → 1.10.0 | ~4.1.6 | 59k | Fika 修复：复活后追踪、战利品、出生装备、撤离；修掉空 raid 列表与服务端报错 |
| Make Shotguns Great Again! | 1453 | 1.18.1 → 1.20.0 | ~4.1.6 | 55k | 新增 ATI Omni Hybrid Maxx .410 与三款 .410/65 弹、Iver Johnson Champion；屏蔽万圣节 Zryachiy 的强制哑火 |
| ISB Aishi | 2478 | 2.0.3 → 2.0.5 | 4.1.6 | 53k | Labs 小扩展：四个新小地点（钥匙卡 / 密码 / 机械钥匙 / 燃油维护区） |
| [SAIN] Twitch Players | 1895 | 3.1.1 → 3.1.2 | ~4.1 | 37k | 修正性格参数错位：Normal 曾比 GigaChad 瞄得更快；Goons 与 PMC 最大瞄准时间提到 0.8 |
| PIT Fireteam | 2676 | 0.10.3 → 1.0.0 | ~4.1.0 | 38k | 1.0 正式版：Guns for Hire / Allegiance 名册、友方 PMC 与 Scav 遭遇、招募与背叛后果 |
| ISB Special Forces | 2485 | 2.0.0 → 2.0.2 | 4.1.6 | 18k | 新增 Chaos Insurgency 入侵事件（承接 Labs 的 Black Division 破口剧情） |
| ECOTI | 2930 | 2.1.0 → 3.4.4 | ~4.1.3 | 18k | 窗口内连推 5 版：与 PiP-Disabler 组合时瞄准镜里透出草地（透明裁剪顺序问题）等修复 |
| CloudSix / AOSix / POMSix / FogSix / ReflectSix | 2567 / 2569 / 3100 / 3110 / 3099 | 4.0.0→4.0.2、2.0.0→2.0.1、1.0.1→1.0.2、1.0.0→1.0.1、1.0.0→1.0.1 | 4.1.6 | 22k / 11k / 2.9k / 2.1k / 2.4k | 画质套件集体更新：AOSix 新增极轻量 SSGI 与 TraceSix 联动；FogSix 修地图切换后玻璃材质残留；SSRSix 更名 ReflectSix（**需先删旧插件目录**） |
| TCF Mod Manager | 2945 | 1.24.0-beta → 1.26.1-beta | >=4.0.13 | 9.4k | 窗口内三个 beta：浏览/已安装页新增 Fika 过滤（不兼容 / 兼容性未知） |
| SPTChecker | 2921 | 3.4.6 → 3.5.0 | ~4.1 | 3.2k | **作者声明这是最后一个版本**，接受接手——工具类 mod 的维护风险信号 |
| Ultrawide Stash | 3053 | 1.1.1 → 1.1.4 | ~4.1.0 | 1.3k | Fika 下队友被套用主机 stash 宽度的问题；升级前需备份 `user/profiles` |
| Direct Reload & Painless Meds | 3074 | 1.3.0 → 1.4.1 | 4.1.6 | 1.6k | 食物/饮料提速一直无效的根因：服务端只缩放 `medUseTime`，食物走的是 `foodUseTime` |
| Configurable End Raid Status | 1978 | 1.0.0 → 1.0.1 | ~4.1 | 2.4k | 为通过版本检查重编译；此前约束是 `~4.0` 被 hot-index 跳过，本窗口因换约束回到 4.1 集合 |
| Black Exfil Revision / FIR Fence Purchases | 2380 / 2371 | 1.1.0 → 1.0.0+spt3.9 | ~3.11.0 | 17k / 12k | 为 SPT 3.11 发 backport，把「最新版本」指针指回 3.11 包——**版本号看起来是回退**，别当成降级事故 |

### 新 mod 精选（下载 ≥ 1000）

| Mod | ID | 版本 | SPT | 类别 | 下载 | 一句话 |
|-----|----|------|-----|------|------|--------|
| Interface 1.1 Backport | 3179 | 1.0.4 | ~4.1.6 | Other | 3789 | 把《逃离塔科夫》1.0–1.2 的新界面（菜单/设置/商人/角色/战局）回填到 SPT 4.1 |
| SCOURGE | 3196 | 1.0.3 | ~4.1.6 | Bots | 3766 | 把 Tushonka「Incursion」事件的 Scourge boss 引进 4.1 |
| Better BepInEx | 3207 | 1.0.3 | ~4.1.0 | UI | 2950 | 重做的 F12 配置菜单（窗口内连推三版，含 WASD 锁定热修） |
| Better Flea | 3177 | 2.4.1 | ~4.1 | Traders | 2490 | 复刻 live 跳蚤市场的挂单与价格行为 |
| Pause Continued | 3170 | 1.5.0 | ~4.1.0 | Other | 2406 | 一键暂停：玩家、bot、时间、音频、raid 计时全部冻结 |
| PPES (Past & Present Event Selector) | 3232 | 1.6.0 | ~4.1.6 | Overhauls | 2236 | 自选服务端跑哪些季节性/历史事件，带可编辑的战局预览与预设 |
| Arena Mode | 3175 | 0.4.1 | ~4.1.0 | Overhauls | 1627 | 竞技场玩法：二段跳、无装备焦虑 |
| Realistic Suppressors | 3171 | 1.0.0 | ~4.1.6 | Equipment | 1466 | 消音器按真实消声数据重做 |
| Gear Enhance | 3217 | 1.4.3 | 4.1.6 | Other | 1459 | 装备属性增强型改造 |
| Shorter Magazines | 3186 | 1.1.0 | ~4.1.0 | Equipment | 1443 | 3x1 弹匣改 2x1，腾格子 |
| TraceSix | 3221 | 1.0.1 | 4.1.6 | Other | 1419 | 体素 GI + 可选全光线追踪（RTGI / 反射 / AO） |
| Skill Effects Extended | 3180 | 1.1.0 | ~4.1.0 | Overhauls | 1328 | 技能等级附带更多实际效果 |
| Infil | 3202 | 2.1.0 | ~4.1.6 | Other | 1303 | 出战前规划 raid 入口点 |
| Transit Ram Cleaner | 3209 | 1.0.0 | 4.1.6 | Other | 1215 | 过境时释放刚离开地图的内存，避免多图常驻 |
| Kirisame Med Timing | 3219 | 1.1.5 | ~4.1.0 | Other | 1199 | 手术/医疗动画时长与真实治疗时间同步，修随机错位 |
| Lawnmower | 3231 | 1.1.0 | ~4.1 | Scripting | 1065 | 剃草（公告板式玩笑，效果是硬核的） |

### 其余新 mod（55 条，下载 < 1000）

| Mod | ID | 版本 | SPT | 类别 | 下载 | 一句话 |
|-----|----|------|-----|------|------|--------|
| Bring Back Artillery Strikes | 3182 | 1.1.0 | ~4.1.6 | Overhauls | 999 | Brings back artillery into your game. With sprinkles on top. |
| Unlock Extractions | 3192 | 1.0.1 | ~4.1.0 | Locations | 995 | Unlocks all extractions on all raids and makes coop extracts usable alone like a |
| All Weapons Flea | 3200 | 1.0.1 | 4.1.6 | Weapons | 967 | Unlock restricted weapons on the flea market while preserving SPT pricing and no |
| Killcam | 3174 | 1.0.1 | ~4.1.0 | Tools | 917 | Replays your last moments before death. |
| Wrist Accessories (WIP) | 3230 | 1.3.0 | 4.1.6 | Clothing | 905 | more customization :) |
| No FiR (Found in Raid) Hideout Upgrades | 3197 | 4.1.6 | 4.1.6 | Hideout | 879 | Removes FiR requirement for all hideout upgrades |
| Halloween Background Backport | 3235 | 1.2.0 | 4.1.x | UI | 839 | Backports the Halloween background from Live into SPT. |
| Make Magnifier Great Again | 3216 | 0.7.2 | ~4.1.6 | Weapons | 808 | Make Magnifier Great Again lets you pair standalone G33 magnifiers and the Skeet |
| LateJoin - Anytime Join for SPT Fika (PM | 3183 | 0.1.0 | 4.1.6 | Scripting | 781 | Connect to active Fika raids at any time as PMC or Scav |
| Price Index | 3228 | 1.1.0 | ~4.1 | UI | 778 | Flea and trader prices made easily viewable in the UI. Made for Better Flea. |
| Redeploy | 3173 | 1.1.1 | ~4.1.0 | Tools | 776 | Let's you actually respawn. |
| Pack A Punch Hideout Module | 3223 | 2.1.0 | 4.1.6 | Hideout | 744 | Bring the weapon-enhancing machine to your hideout! |
| Return Of Thunderstorms | 3236 | 1.2.4 | 4.1.6 | Overhauls | 701 | Bring thunderstorms back into SPT weather |
| Flogger | 3227 | 1.1.1 | ~4.1 | Items | 675 | One-click quick sell to the flea or the best trader, whichever pays more. Made f |
| OpenBarters | 3194 | 1.0.1 | 4.1.x | Overhauls | 648 | Pay for trader barters with any items the trader is willing to buy, as long as t |
| Breath FX | 3203 | 1.0.1 | ~4.1.6 | Overhauls | 627 | Brings back hidden oxygen mechanic and makes it worth. |
| BiC - Bind in Container | 3190 | 1.0.1 | ~4.1.0 | Equipment | 614 | Bind items in your secure container that you can normally bind in just your rig  |
| Euphoria-style ragdolls (WIP) | 3237 | 0.17.4 | 4.1.6 | Overhauls | 610 | Attempts to recreate Euphoria style Physics/Ragdolls in SPT. |
| Plate Durability | 3234 | 1.0.0 | ~4.1.0 | UI | 605 | Durability at a glance. |
| Item Upgrader | 3176 | 1.0.0 | ~4.1.6 | Items | 595 | Turn junk into loot, or lose it trying. Upgrade any stash item into a pricier on |
| Tushonka-800: Combat Augmentation System | 3169 | 1.0.1 | 4.1.6 | Scripting | 594 | Turn your PMC into an experimental combat machine with enemy scanning, a bullet- |
| Left hand rework | 3185 | 1.0.0 | 4.1.6 | Other | 577 | Let`s you peak by left hand without any troubles. |
| eXPonential! A Simple Global XP Multipli | 3201 | 2.0.0 | 4.1.6 | Overhauls | 552 | Multiply your XP gain! Default is 2x, but the sky (or the floor) is the limit! |
| Rippers Casino | 3212 | 1.0.1 | 4.1.6 | Other | 536 | Six casino games for your SPT hideout, featuring NPC opponents, a persistent dig |
| Found to FIR | 3198 | 1.0.1 | ~4.1.0 | Items | 532 | Makes any non FIR item in your inventory FIR after successfully extracting |
| Interface Beautification Hidden | 3184 | 1.0.0 | 4.1.X | Other | 515 | Now you can hidden those ugly things |
| Category Search Shortcut | 3172 | 1.2.0 | ~4.1.0 | UI | 504 | Like who actually uses categories? Now they open search window with selected cat |
| Tushonka Mapping SDK | 3193 | 1.9.3 | 4.1.6 | Locations | 486 | Adds a complete mapping SDK with support for almost everything normal Tushonka m |
| Loadout Manager | 3181 | 1.0.1 | 4.1.6 | Other | 486 | Save the gear you are wearing. Put it back on with one click. Loadouts for SPT,  |
| Server Room Backport | 3211 | 1.0.0 | 4.1.6 | UI | 452 | Backports the server room background from Live into SPT. |
| ebz7-TheStalker | 3213 | 1.0.43 | ~4.1.1 | Bots | 439 | A knife-only boss who stalks you in the dark. The lights die as he comes, he lau |
| Insurance Fraud | 3222 | 1.1.0 | ~4.1.0 | Scripting | 368 | Ditch it anywhere, Prapor knows where to look! This mod ensures that every insur |
| zezinho's Train Timer | 3238 | 1.0.1 | ~4.1.6 | UI | 330 | Shows when the armored train arrives and when it leaves, right in the extraction |
| Quest Glow | 3214 | 1.0.0 | ~4.1 | UI | 319 | Glowing outlines on your Kappa, Lightkeeper and lock-out quests, right in the qu |
| No Insurance Screen | 3206 | 2.0.0 | 4.1.6 | UI | 311 | Skips the insurance screen when queuing for a raid as a PMC. |
| transMOGGED | 3243 | 1.0.0 | ~4.1 | Clothing | 288 | Mog EVERYONE with your new transmogged gear. Or your pal, because it works with  |
| Forecaster | 3241 | 1.0.0 | ~4.1.0 | UI | 275 | Nobody asked for this! But I made it anyways. |
| ZM_Raygun | 3229 | 1.1.1 | 4.1.6 | Weapons | 263 | Do you like my glowing green balls? - Richtofen |
| DailyGunsmith | 3188 | 0.1.1 | 4.1.6 | Quests | 252 | Gunlovin` content for you everyday |
| ZM_Thundergun | 3226 | 1.1.0 | 4.1.6 | Weapons | 246 | Really.. in this game..? |
| Rescue NoClip | 3225 | 1.0.1 | ~4.1.6 | Tools | 222 | Got spawned out of bounds? Got stuck inbetween stuff? This mod will help you |
| FOV unlock | 3239 | 1.0.0 | 4.1.6 | Other | 198 | Unlock FOV settings, up to 150. No configuration, no additional content |
| SPT Barterizer | 3195 | 0.1.3 | ~4.1.6 | Traders | 196 | Turns cash trader offers into item barters while preserving existing barters. Op |
| Coop Quest Tracker | 3210 | 1.0.0 | ~4.1.6 | UI | 191 | Shows a window comparing your accepted tasks and your teammates |
| I'm Not Festive | 3244 | 1.0.0 | ~4.1 | Other | 181 | Disables all special seasonal events. Thats it. |
| PvP Spawner - Addon for Fika | 3205 | 1.1.0 | 4.1.x | Scripting | 166 | Did you want some real PvP with your friends? Well, here you go! |
| zezinho's Shopping List | 3242 | 1.1.3 | ~4.1.6 | Hideout | 163 | Buys what your hideout upgrades still need in one click, plus the ingredients fo |
| Custom Wishlist Categories | 3215 | 1.0.0 | ~4.1.0 | UI | 134 | Why use only 5 wishlist categories when you can have more? |
| Painkiller Duration Stacking | 3240 | 1.0.0 | ~4.1.0 | Overhauls | 130 | Stack painkiller durations. Multiple formulas available so you can tweak it to y |
| Gym Rat | 3247 | 1.0.0 | ~4.1.0 | Hideout | 91 | New options to fasten or reset gym cooldown: crafts, in-raid achievements |
| RailTime | 3246 | 1.0.0 | 4.1.6 | UI | 82 | Lightweight client-side plugin displaying the armored train countdown in SPT, wi |
| Hardcore Progression | 3208 | 2.0.0 | ~4.1.6 | Quests | 65 | Quest recovery barters unlocked through PMC raids, with persistent progress and  |
| DuckCam | 3245 | 1.0.0 | ~4.1 | Tools | 58 | All-in-One Photo Mode: Pose Editor, Bot Spawner, 16K Photos, Camera Paths etc |
| Botmon Trend | 3233 | 1.4.2 | 4.1.6 | UI | 47 | Trends and Bearing arrows on the stock BOTMON overlay |
| LookyLoot | 3191 | 1.1.1 | ~4.1.6 | Other | 20 | Look outside the box: Free-look around the in-raid inventory or container/corpse |

> 共 55 条（下载 < 1000 或已在精选表内）。完整 71 条见 `.artifacts/forge-update-2026-11-01/rows.json`。

### 其余版本变化（除上表之外）

| Mod | ID | 版本 | SPT | 下载 | changelog（原文首句） |
|-----|----|------|-----|------|------------------------|
| Picture in Picture Disabler | 2667 | 2.0.0 → 2.1.0 | ~4.1 | 30812 | Stance overhaul compat fix. |
| Compatibility Highlighter | 2859 | 1.3.0 → 1.3.2 | 4.1.x | 16574 | Fixed bug allowing highlight on unsearched/examined items. |
| DynamicMaps Extended | 3097 | 2.5.0 → 2.5.2 | >=4.1.6 | 15082 | DynamicMaps Extended 2.5.2 Labyrinth Satellite alignment fix |
| Smoothie | 3132 | 1.0.8 → 1.1.0 | 4.1.6 | 13816 | Smoothie 1.1.0: more objects culled, less pop-in, less work for your graphics card - Big buildings like the Cu |
| Cabinet Looter | 3103 | 0.5.2 → 0.5.3 | ~4.0.0 | 13793 | For SPT 4.0.x. |
| Map Variants | 3040 | 1.0.2 → 1.0.3 | ~4.1.3 | 13234 | Fixed airdrops when selecting vanilla raids |
| Bring Back Concussion | 2550 | 1.2.0 → 1.2.1 | ~4.1 | 13035 | Added - Verbose Logging option. |
| Repair Skill Extension | 2556 | 1.4.0 → 1.4.1 | 4.1.6 | 9787 | Fixed Max Durability Repairing. |
| Repeatable Quest Config | 1362 | 2.1.0 → 2.1.1 | ~4.1.4 | 9249 | This version will only work for SPT 4.1.4+ New Features - Config toggle to remove cost requirements to replace |
| female pmc voice (U***) | 2710 | 1.0.5 → 1.0.6 | 4.1.6 | 8324 | fixes - Bots now call out when they spot you again, not only on first contact. |
| Rook | 3055 | 1.2.1 → 1.2.2 | 4.1.6 | 6413 | Rook 1.2.2 Update -Major price changes over many of Rook's items (Weapon presets and a few weapon parts didnt  |
| Auto IFF | 2784 | 2.1.0 → 2.1.1 | ~4.1.0 | 6085 | - Fixed target identification staying blank for a whole raid after you had died in the previous coop raid (Fik |
| Craft Queue | 2860 | 2.4.1 → 2.4.2 | ~4.1.0 | 6014 | - Fixed: with some quest mods installed, the server log showed "Failed to prepare the crafting recipe cache at |
| Hj's Improved Customization UI | 3069 | 1.1.1 → 1.1.2 | ~4.1 | 5628 | 4.1x Version 1.1.2 --- Fixed - Customization tab no longer disappears with [Tushonka Territories](https://sp-m |
| Quest Codex | 3054 | 1.9.0 → 1.11.0 | 4.1.6 | 5360 | QuestCodex v1.11.0 Briefing Badges Update! |
| BackpackGunSlot | 3141 | 1.0.1 → 1.1.0 | 4.1.6 | 5210 | - Nested backpacks: a backpack opened in its own window (inside another backpack, in the stash, on the ground) |
| UnlockAllBackgrounds | 2978 | 1.0.0 → 1.0.3 | ~4.1.0 | 4999 | Fixes - No more "1 plugin failed to load" next to Server Room Backport. |
| Munitions Expert - Reloaded | 3006 | 3.0.0 → 3.1.0 | ~4.1.6 | 4549 | - Restore feature : ammo background coloration based on penetration, by popular demand. |
| RealTargets | 3165 | 1.0.0 → 1.2.0 | 4.1.6 | 4502 | Blood rework, Fika support and translatable text. |
| HideoutBackport | 3163 | 1.0.0 → 1.0.5 | ~4.1.6 | 3051 | - Crafted ammo packs (like 7N40 120 to 4x30) now come with their rounds instead of empty. |
| Usable Crafting | 3149 | 1.0.0 → 1.2.1 | ~4.1 | 2987 | Changes - Prevented the UI from suddenly shifting position when changing the selected craft or filter. |
| Sage's Incendiary Grenade | 3113 | 1.0.2 → 1.1.0 | 4.1.* | 2981 | v1.1.0 --- Added - SAGA-6 can now be planted as a tripwire with the Tripwire Installation Kit, like the other  |
| Music Extender | 2962 | 1.1.1 → 1.2.0 | ~4.1 | 2938 | 1.2.0 🎃 Added - Official support for custom music packs. |
| Deploy Screen Overhaul | 3047 | 1.0.0 → 1.1.0 | ~4.1.0 | 2808 | Your PMC looks more like he's standing in the map, not in front of a greenscreen. |
| GF2 Skin Pack | 3156 | 1.0.0 → 1.1.3 | 4.1.6 | 2681 | Improvements - Improved first-person hand models for Voymastina Erwin and Alva Antje. |
| Hj's Mod Source | 3083 | 0.9.0 → 1.1.0 | ~4.1 | 2535 | 4.1x Version 1.1.0 --- Added - Mod Filter Dropdown to The Handbook |
| Briefing | 3158 | 1.0.0 → 1.0.2 | 4.1.6 | 2335 | Briefing v1.0.2 Kappa & Lightkeeper Badges Update! |
| Armor Expert | 3106 | 3.0.0 → 3.1.0 | ~4.1.6 | 2193 | - Add BepinEx (F12) settings screen with toggles for all the item attributes the mod adds. |
| Realistic Insurance | 2949 | 0.0.93 → 0.0.94 | ~4.0.0 | 2169 | This is the SPT 4.0.x build. |
| Gunwright | 3128 | 1.0.1 → 1.0.2 | ~4.1.6 | 1768 | - BUG Fixes for Consistent Offer ID |
| Factory Classic | 3041 | 1.0.2 → 1.1.0 | ~4.1.3 | 1710 | Halloween Factory - Classic Factory now has a chance to be the Halloween version from EFT's 1.3.0 event: the s |
| HUD Breakout | 3148 | 1.1.1 → 1.4.0 | 4.1.6 | 1695 | - Effect View - Time Remaining of Effect will be visible where is applicable - Fix HUD elements position when  |
| Tarkova-cola | 3088 | 2.0.0 → 3.0.1 | 4.1.6 | 1299 | Hotfixes - APEX Core : dragging it in the inventory right after picking it up broke the UI. |
| Hideout Uncensored | 3167 | 1.2.3 → 1.3.0 | ~4.1 | 1259 | Changelog - New: "Wear your gear while holstered" (on by default). |
| ebz7-BlackoutAddons | 3096 | 1.26.6 → 1.27.10 | ~4.1.1 | 1240 | - The Stalker's dark presence now also kills the facility's own tube and panel lights (most of Labs at full po |
| Name Plate | 3131 | 1.0.0 → 1.1.0 | ~4.1.0 | 824 | New - Name Plate sharing (Fika). |
| Custom Loot Pool | 3161 | 1.3.1 → 1.5.2 | ~4.1.6 | 508 | Fixes - Loot quality: changing only the loot quality settings now enables Save. |
| Trader Level Requirements Editor | 3005 | 1.0.0 → 1.1.0 | ~4.1 | 141 | additions - added the ability to modify a trader's stock refresh timer note A wee-bit beyond the original scop |

> 共 38 条；changelog 保留英文原文，完整摘要见 `rows.json`。

### 版本未动、只有描述被编辑（45 条「假更新」）

这 45 条的 `mod.updated_at` 落在窗口里，但 `published_at` 与版本记录的 `updated_at` 都没变——**文件没换，玩家不需要重新下载**，作者只是编辑了 mod 描述 / 兼容标注 / 链接 / 分类。

判据（可复用）：拉 `versions` 时同时看 `mod.updated_at` 与 `versions[0].updated_at`。两者不一致 = 只改了描述；两者一致 = 真的重传了同版本号的包。本窗口 45 条**全部属于前者**（抽检 1342 / 1860 / 922 / 1657 / 566 的 `versions[0].updated_at` 均等于其 `published_at`）。

典型批量案例：**jbs4bmx 的 7 个 mod**（ArmBandCore 566、Holtzman Shield 319、Medical Attention 147、Remove The Dead 1551、Remove The Irremovables 2406、Special Slots 555、Olympus 505）在 **10-22 12:08–12:10 两分钟内**被逐一编辑——一次批量改描述，不是七次发版。

> 意义：这类变化会稀释每日更新报告的信噪比。读到 `prevVersion === newVersion` 的记录，先按上面的判据分类，再决定要不要关心。

以下是这些 mod 及其描述里写的内容（按下载量）：

| Mod | ID | 版本 | 更新日 | 观察 |
|-----|----|------|--------|------|
| UI Fixes | 1342 | 6.0.4 | 10-22 | Edit Build 修复，470k 下载的大 mod 也这么发 |
| Classic Movement | 1860 | 1.1.3 | 10-21 | 只有描述在动 |
| Less Restricting Headwear | 922 | 4.0.0 | 10-19 | 4.0.0 这个版本号下做了内部重写 |
| MergeConsumables | 1657 | 1.6.3 | 10-31 | Fika 同步热修 |
| Brighter Interiors | 2613 | 1.1.1 | 10-28 | 微优化 |
| Bot Callsigns - Reloaded | 1873 | 2.0.5 | 10-25 | 补 4.1 适配 |
| Camo And Stickers | 2658 | 1.19.0 | 10-27 | 材质编辑器支持海报正面与 UV 旋转 |
| Lacy's PvE Tweaks | 2395 | 1.3.2 | 10-18 | 只移除第一个过境目标、其余未清的 bug |
| Make Meds Great Again! | 1818 | 1.3.1 | 10-19 | 跳蚤挂单里医疗包显示原版 HP 的 bug |
| Discarder | 1745 | 5.0.0 | 10-31 | 标注「已适配 SPT 4.1」 |

| Mod | ID | 版本 | 更新日 | changelog（原文首句） |
|-----|----|------|--------|------------------------|
| Dynamic Item Weights | 2344 | 1.2.1 | 10-27 | Fixed log spam when an item has no tare weight entry (Thanks [@Liquidwarp](https://sp-mod.com/user/120411/liqu |
| NARCONet - Mod Sync | 2441 | 1.9.2 | 10-30 | Fix issues with the game GUI when updating a non-restart file or dismissing the sync dialog |
| Make PL-15 Great Again! | 1171 | 1.5.0 | 10-19 | Updated for SPT 4.1.6 . |
| Make VPO-101 Great Again! | 1175 | 1.5.0 | 10-19 | Updated for SPT 4.1.6 . |
| ImpactCue-UI-MOD | 3029 | 2.0.3 | 10-23 | Version 2.0.3 This update focuses on ammunition tracking, HUD customization, new customization options, and im |
| Weekend Drops Continued | 2747 | 1.0.9 | 10-24 | Russian Translation Update - Improved Russian grammar, plural forms, and Tarkov terminology. |
| Remove The Dead | 1551 | 4.1.3 | 10-22 | 🚧 24 August, 2026 - 4.1.3 (For SPT 4.1.3) Overview Version update. |
| Quest Backport | 3026 | 1.0.9 | 10-25 | v1.0.9 Fixes - Collector objective text : the 11 newer Collector items from live (Dunduk floppy disk, DesmondP |
| Quick Sell | 2955 | 4.3.0 | 10-18 | QuickSell v4.3.0 Changes from v4.2.0 : - Flea listing price range expanded - F12 slider now supports 25% to 20 |
| Special Slots | 555 | 4.1.3 | 10-22 | 🚧 24 August, 2026 - 4.1.3 (For SPT 4.1.3) Overview Version update. |
| Mag Retention Reload | 2589 | 1.3.0 | 10-27 | Automatically suppresses UI Fixes' magazine retention reload feature Added a notification when you lose a maga |
| Medical Attention | 147 | 4.1.3 | 10-22 | 🚧 24 August, 2026 - 4.1.3 (For SPT 4.1.3) Overview Version update. |
| Chamber Ammo Info | 2553 | 1.1.0 | 10-27 | Compatibility update for SPT 4.1 Show "Empty" for chamberless weapons with an empty magazine |
| Change Version Label | 2641 | 1.1.0 | 10-22 | - Ported to SPT 4.1. |
| MeleeMultiplier | 2763 | 0.0.4 | 10-18 | 4.1.0 |
| More Mannequin Pose | 2108 | 2.0.0 | 10-27 | Rework More Mannequin Poses has been reworked. |
| Hj's Task Item Indicator | 3082 | 1.0.1 | 10-28 | 4.1x Version 1.0.1 ------------- Added - Added "Point at standalone quest items" (no task needed, such as [Tut |
| Tushonka Territories | 2942 | 2.0.3 | 10-20 | Added strength values to location info screen. |
| SPT Stance Overhaul | 3136 | 0.0.2 | 10-20 | Very early alpha release, expect lots of issues and missing features and a lack of polish. |
| Ashley Schaeffers Gear and Clothing | 2889 | 4.0.2 | 10-31 | 4.1.5 update. |
| Realistic PMC Names | 3064 | 1.1.0 | 10-19 | Version 1.1.0 A major expansion of Realistic PMC Names, with a much larger PMC population and a new dedicated  |
| Holtzman Shield | 319 | 4.1.3 | 10-22 | 🚧 23 August, 2026 - 4.1.3 (For SPT 4.1.3) Overview Version update. |
| GFLVoices | 2738 | 2.5.1 | 10-22 | Removed some unused triggers, bleed and broken triggers are removed as all characters now use On being hit. |
| Remove The Irremovables | 2406 | 4.1.3 | 10-22 | 🚧 24 August, 2026 - 4.1.3 (For SPT 4.1.3) Overview Version update. |
| Strange Curios | 3059 | 1.1.0 | 10-21 | Added Fika support (Get addon for this to work). |
| ArmBandCore | 566 | 4.1.3 | 10-22 | 🚧 23 August, 2026 - 4.1.3 (For SPT 4.1.3) Overview Version update. |
| BodyCamera | 3075 | 0.3.0 | 10-26 | Аdded Recoil - Shot Kick Strength — Controls the overall intensity of the additional camera recoil effect when |
| Fair Equipment Restoration | 2575 | 1.1.0 | 10-31 | Update for SPT 4.1.5. |
| Effects Manager Framework | 3123 | 1.1.0 | 10-23 | Added - Many Helpers! |
| Roulette SPT | 3089 | 1.0.0 | 10-19 | Initial release |
| Hj's Custom UI Fonts | 2837 | 1.2.0 | 10-28 | 4.1x Version Added - Font Size Scaler New Fonts Atkinson Hyperlegible Atkinson Hyperlegible Next Black Ops 1 F |
| Olympus | 505 | 4.1.3 | 10-22 | 🚧 13 September, 2026 - 4.1.3.10 Changes: Add: Support for WTT firearms. |
| SPT Scaffold | 2633 | 0.3.0 | 10-19 | Features & Improvements - SPT 4.1.x Support : Updated the scaffold for stable SPT 4.1 releases starting with 4 |
| Plop Pro | 3168 | 1.0.0 | 10-19 | Plop Pro v1.0.0 Initial release. |
| Trader Only Part Markers | 3162 | 1.0.0 | 10-19 | Install as usual |

> 其余 35 条同样只是描述被编辑（文件未换），完整清单见 `rows.json` 中 `prev.version === latest.version` 的子集。

### 结构性观察

1. **4.1.6 已是硬门槛的一半**：187 条里 80 条约束含 4.1.6、100 条是 4.1.x 通用；只剩 5 条 4.0.x 与 2 条 3.11.x。整合包锁 4.1.6 的做法与生态一致。
2. **Fika 从加分项变成默认项**：107/187 标注兼容，还出现了专职 Fika 的新 mod（PvP Spawner 3205、LateJoin 3183、Coop Quest Tracker 3210），以及把 Fika 共享当卖点的（Name Plate 1.1.0 共享名牌、Ultrawide Stash 1.1.4 修 stash 串号）。
3. **「回填（Backport）」是这一波的主旋律**：Interface 1.1 Backport、Server Room Backport、Halloween Background Backport、HideoutBackport、Quest Backport、Tushonka-800、Tushonka Mapping SDK——SPT 5.0 / Tushonka 1.x 的内容在往 4.1 反向搬运。对整合包是内容红利，对移植是「上游已经有人做了」的信号。
4. **版本号不等于新鲜度，`updated_at` 也不等于**：45 条是「假更新」（`mod.updated_at` 变、`versions[0].updated_at` 不变，文件没换）；2 条 3.11 backport 把「最新版本」指针指回旧包（版本号回退）；1 条（1978）靠换 SPT 约束重新进入 4.1 集合。任何「比版本号」或「看 updated_at」的自动判断都要把 `versions[0].updated_at` 与约束一起看。
5. **画质/性能套件互相联动**：CloudSix / AOSix / POMSix / FogSix / ReflectSix（原 SSRSix）在窗口内全部动过，AOSix 会读 TraceSix 自动调 GI，ReflectSix 改名要求先删旧目录——这类「套装内互相感知」的更新最容易在整合包里踩雷。
6. **弃坑信号要记账**：SPTChecker 3.5.0 是作者最后一个版本并公开找接手人。

### 与本地档案的关系（本窗口已做的刷新）

- **94 / 187 的 mod 在 `archive/forge/mods/<id>_source/` 有源码快照**，可以直接对照源码判断变更影响，不必重抓。
- **元数据快照已全量刷新（2026-11-01）**：`api/mods-catalog.json` 2001 → **2044**、`api/compat-4.1x.json` 637 → **702**；`hot-index.json` 由 `build-hot-index.mjs` 重建 636 → **702**，窗口 187 条覆盖 **185**（71 个新 mod 全部纳入；未纳入的只有 2913、2875 两条 4.0 线）。
- **1978（Configurable End Raid Status）** 因约束从 `~4.0` 改为 `~4.1`，重建后已进入 hot-index（`best=1.0.1`）。
- 刷新前的三份基线留在 `api/updates/2026-10-18-baseline/`（catalog / compat / hot-index 各一份）；本页的「版本变化」判定就是用那份 compat 快照做的对比。
- 每日检查器 `archive/forge/tools/check-forge-updates.ps1`（计划任务 `ForgeUpdateCheck`，08:20）只盯 hot-index 里的 id：本次重建后新 mod 才进入视野；3.11 backport 的版本回退会在报告里显示成「1.1.0 → 1.0.0+spt3.9」，读报告时仍要按这两点过滤。

### 复现

```powershell
# 抓窗口增量（curl 走代理；-x 覆盖用 SP_MOD_PROXY）
node scripts/spt-kb/fetch-mods.mjs --since 2026-10-18 --until 2026-11-01 \
  --out-dir <输出目录>

# 过滤 4.1.x 兼容（可选，收紧到 spt_version 约束）
node scripts/spt-kb/fetch-mods.mjs --spt-version "~4.1.0" --since 2026-10-18 --until 2026-11-01
```

- 本窗口原始响应：4 页（`mods-p1..p4.json`，187 条），落盘在 `.artifacts/forge-update-2026-11-01/`（gitignored）。
- 分析中间产物：`rows.json`（每条含最新版本、前一版本、窗口内版本列表、changelog 摘要）。
- 与本地快照对比的基线：`archive/forge/api/updates/2026-10-18-baseline/compat-4.1x.json`（637 条，2026-10-18；现役就地文件已在 11-01 刷新为 702 条）。

<!-- 下一个窗口：在下面追加「## 窗口 YYYY-MM-DD → YYYY-MM-DD」，口径与结构复用本节。 -->

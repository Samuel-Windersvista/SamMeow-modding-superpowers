---
version: [5.0]
domain: server
topic: operations
source: curated
---
# SPT 5.x 源码核实与进展（5.0x-dev）

> 状态：**已核实（远程 API + 本地克隆取证 2026-09-13）** | 版本：[5.0]
> 源码位置：`E:\云文件\GitHub\SamMeow_SP-Tushonka_5xx_source_code`
> 远程：`https://github.com/SP-Tushonka/server-csharp` 分支 `5.0x-dev`，克隆时 HEAD `ff0bf3281`（2026-09-12，"Add BP exchanging"）

## 一、真伪判定：确认是真正的 SPT 5.x 源码

| 证据 | 4.1.x（`main` / `4.1x-dev`） | `5.0x-dev` |
|------|------|------|
| `Build.props` → `SptVersion` | `4.1.5` | **`5.0.0`** |
| `core.json` → `compatibleTarkovVersion` | `0.16.9.40743`（EFT 0.16.9） | **`1.1.5.0.47242`**（EFT 1.1.5.0 build 47242） |
| 预发布标签 | `4.1.5`（+ 4.1.0~4.1.5 全系） | **`5.0.0-BEM-20260909` / `5.0.0-BEM-20260910` / `5.0.0-BEM-20260914`**（BEM = BLEEDINGEDGEMODS） |
| `TargetFramework` | `net10.0` | `net10.0`（相同，未升框架） |
| 仓库描述 | "A C# rewrite of the SPT server project" | 同 |

结论：**确认是真 SPT 5.0.0 开发线**，不是 4.1.x 的马甲分支。分支活跃（最后提交 2026-09-12），且已有 5.0.0 的 bleeding-edge 构建标签。

## 二、与 SPT 4.1.x 的差异

**分支关系**（克隆时）：
- `main` = `SptVersion 4.1.5`（发布线，最后提交 2026-09-11）
- `4.1x-dev` = `4.1.5` 开发线
- `5.0x-dev` = `5.0.0`，**领先 `4.1x-dev` 53 个 commit**（最早 2026-06-13 "update build.props" → 2026-09-12）

**代码规模**：`Libraries/` 内 239 个文件变更（+10792 / −3351 行）；当前 994 个 `.cs`（32 控制器 / 60 服务 / 53 路由 / 36 回调）。

**新增核心系统（5.x 独有，`.cs` 新增文件）**：

| 系统 | 代表文件 | 说明 |
|------|---------|------|
| 战斗通行证 BattlePass | `Controllers/BattlePassController`、`Callbacks/BattlePassCallbacks`、`Routers/ItemEvents/BattlePassItemEventRouter`、`Services/Commerce/BattlePassDocumentLimitService`、`Helpers/Traders/BattlePassAssortHelper` | 通行证解锁/兑换（BP exchanging） |
| 赛季与专精 Seasons/Perks | `Models/Spt/Tables/SeasonTable`、`Models/Eft/Seasons/*`、`ProfileSeasonalProgress`、`SeasonalPerkEffectParameters` | 赛季进度与 perk 效果 |
| 商店 Tarcoin | `Services/Commerce/TarcoinStoreService`（349 行）、`Routers/Dynamic/ShopDynamicRouter`、`Models/Spt/Tables/ShopTable`、`Models/Eft/Game/Shop*` | 氪金/代币商店（tarcoin） |
| 结局系统 Endings | `Controllers/EndingController`、`Callbacks/EndingCallbacks`、`Routers/Static/EndingStaticRouter`、`EndingsResponse`/`EndingRequest` | 对应 EFT 1.0「门票/The Ticket」多结局 |
| 剧情任务 Story Quests | `Helpers/Quest/QuestVariableHelper`、`Models/Eft/Quests/MainQuestsList`、`QuestChainsResponse`、`SubtitleGroupData`、`VariableGroupData` | 主线章节、任务链、任务变量 |
| 扩展包 Expansions | `Models/Eft/Game/ExpansionsAccessData`、`Servers/Ws/SessionRequestWebSocketHandler`、`Models/Eft/Ws/WsExpansions*` | 版本升级/扩展包余额（WebSocket 新通道） |
| 教程 Tutorial | `Models/Eft/Profile/TutorGame*`、`Models/Spt/Tables/Globals/TutorialGlobals` | 新手教程系统 |
| 其它 | `RagfairLevelService`、`SessionTokenService`、`Utils/RequestEncryptionUtil`（188 行）、`Utils/PooledBufferStream`、新枚举 `ComponentType`/`FaceCoverMask`/`WeaponTarget` | 跳蚤等级、会话令牌、请求加密、缓冲池 |

**新增游戏数据（`SPT_Data/database/`）**：
- 新地图：`icebreaker`（破冰船）、`terminal` / `terminal_ui`、`sandbox_start`、`laboratory_dark`、`lighthouse2`
- 新 bot 类型：`blackdivision` / `bossbullyblackdiv` / `pmcbotblackdiv` / `followerbullyblackdiv`（Black Division 系）、`bosswedge` / `bosswedgelab` / `followerwedgelab`（Wedge 系）、`followertagilla`、`vsrf` / `vsrfsniper`、`sentry`、`civilian`、`exusecfree`、`assaulttutorial`
- 新模板：`endings.json`、`mainQuestNotes.json`、`questChains.json`、`questVariables.json`、`subtitleTracks.json`、`tapes.json`、`tutorialLoadout.json`、`variableGroups.json`
- 新赛季数据：`season/active.json`、`battlePass.json`、`battlePassAssort.json`、`perks.json`
- 新商店：`shop/content.json`
- 新语言：`in`（印尼）、`th`（泰）、`vi`（越）、`ro`（罗马尼亚）
- 新商人：4 个新 trader id（`67f7af56…`、`688246518…`、`688246958…`、`68fe1591…`、`68fe1599…`、`69e0d6cc…`）
- `battle-pass` 图标资源一批（`SPT_Data/files/battle-pass/*.png`）

**工程结构变化**：
- `Tools/` 工具链并入 server 仓库（`LootDumpProcessor`、`QuestGenerator`、`QuestVariableGenerator`、`MongoIdTplGenerator`）
- 新解决方案格式 `server-csharp.slnx`（替代 `.sln`）
- 大数据用 Git LFS（18 文件 / 约 257 MB：各图 `looseLoot.json`、`templates/items.json`、`background.mp4`）

**未变**：目录结构 `Libraries/` 六件套（`SPTushonka.Common` / `.DI` / `.Reflection` / `.Server.Assets` / `.Server.Core` / `.Server.Web`）与 4.1 一致；`net10.0` 框架未变。

## 三、克隆记录

- 目标：`E:\云文件\GitHub\SamMeow_SP-Tushonka_5xx_source_code`
- 分支：`5.0x-dev`（本地已创建并跟踪 `origin/5.0x-dev`），工作树干净
- LFS：已 `git lfs pull` 实体化，`git lfs fsck` OK
- 总占用：约 1.5 GB（含 `.git` 全部分支 + LFS 对象）

**踩坑（复现要点）**：
1. 直连 GitHub git 传输被重置（`Recv failure: Connection was reset`），需走本地代理 `http://127.0.0.1:7890`：
   `git -c http.proxy=http://127.0.0.1:7890 clone https://github.com/SP-Tushonka/server-csharp.git <target>`
2. 克隆时设 `GIT_LFS_SKIP_SMUDGE=1` 避免 checkout 阶段卡在 LFS；数据随后用
   `$env:HTTPS_PROXY=http://127.0.0.1:7890; git lfs pull` 拉取。
3. 中断的 checkout 会残留 `.git/index.lock`，需手动删除后再继续。

## 四、SPT 5 目前进展（截至 2026-09-13）

- **状态（2026-09-13 核实）**：当时为活跃开发中的预发布线，尚无 `5.0.0` 正式 tag；已有 `5.0.0-BEM-20260909/0910` 两个 bleeding-edge 构建标签。**2026-09-14 更新：SPT 5.0 已正式发布（ADR-0006），本文结论需按正式 release tag 复核。**（**2026-12-09 修正**：该「已正式发布」判断有误——截至 12-09 仍为 BE 发布前测试，正式发布预计 2026-12-20 前后；见下文 12-09 节） **2026-09-14 再同步：新增 `5.0.0-BEM-20260914`（server 侧 21 commits：BP/任务系统/数据重生成；客户端 modules 与 0910 同 commit；EFT `1.1.5.0.47242` 未变）。**
- **目标客户端：EFT `1.1.5.0.47242`**（4.1.x 为 `0.16.9.40743`）——跨了一个大版本线，对齐 EFT 1.0+ 的新内容。
- **开发节奏**：`5.0x-dev` 由 2026-06-13 起 53 commits（vs 4.1x-dev），2026-09 进入高频提交（近一周几乎每日多次，含多次从 `4.1x-dev` 合并的维护修复）。
- **内容主题**：围绕 EFT 1.0 的新系统做服务端本地化——战斗通行证/赛季、tarcoin 商店、多结局（门票）、主线剧情任务链与任务变量、扩展包/版本升级、教程、新地图（破冰船/终端等）与新派系 bot（Black Division/Wedge）。
- **兼容性影响（待专项评估）**：`compatibleTarkovVersion` 跳变意味着客户端 mod（Assembly-CSharp 类名）与 server mod（EFT 模型表结构）都可能需要新一轮迁移；4.1 时代的 mod API 是否沿用尚未核实。

## 2026-12-08 上游复核

复核方式：两个 fork 各执行一次**只 fetch** 的命令（`git -c http.proxy=http://127.0.0.1:7890 -C <repo> fetch --all --tags`，均 exit=0），未 checkout / merge / reset；下列 hash 全部摘自 `git for-each-ref` / `git tag -l` / `git rev-list` 的实际输出，原始输出存档见 `E:\云文件\GitHub\home\.dsh\artifacts\source-verify\`。

**4.1 fork —— `E:\云文件\GitHub\SamMeow_SP-Tushonka_source_code`**

| 引用 | 复核后 tip | 提交日期 | 2026-11-25 时 |
|------|-----------|---------|--------------|
| `upstream/4.1x-dev` | `96fe5cfc3097b4923d8be63dba048ca508383250`（Stop packing the server assets） | 2026-12-06 | `137b29eb` |
| `upstream/5.0x-dev` | `c8853294ab9e10d014e13cdadb0e8d7373ec990c`（Extend the season when it nears its end） | 2026-12-07 | `54a626ae` |
| `upstream/legacy/4.0` | `a675d34dd0e1b6b08d742a3eb067eef1cc771d3a` | 2026-11-06 | 未变 |

- 增量：`137b29eb..96fe5cfc` = 17 commits；`54a626ae..c8853294` = 57 commits。
- 仍是快进关系：`96fe5cfc` 是 `upstream/5.0x-dev` 的祖先（5.0x-dev 持续 merge 4.1x-dev）。
- `5.0.0-BEM-*` 标签共 **12 个**：20260909(09-09)、20260910(09-10)、20260914(09-14)、20261008(10-08)、20261009(10-09)、20261010(10-10)、20261106(11-06)、20261107(11-06 建标签)、20261128(11-28)、20261129(11-29)、20261201(12-01)、**20261203（最新，peeled commit `0208cf7f`，2026-12-03）**。
- 仍**没有** `5.0.0` 正式 tag：`git tag -l "5.0*"` 只返回上述 12 个 BEM 标签，`git tag -l "v5*"` 为空。

**5xx fork —— `E:\云文件\GitHub\SamMeow_SP-Tushonka_5xx_source_code`**

| 引用 | commit | 日期 | 说明 |
|------|--------|------|------|
| `origin/5.0x-dev` | `c8853294ab9e10d014e13cdadb0e8d7373ec990c` | 2026-12-07 | 与 4.1 fork 的 `upstream/5.0x-dev` 同一 commit；fetch 前为 `a756c53e8`（2026-09-14） |
| `origin/4.1x-dev` | `96fe5cfc3097b4923d8be63dba048ca508383250` | 2026-12-06 | 与 4.1 fork 的 `upstream/4.1x-dev` 同一 commit |
| 本地 `5.0x-dev` | `248156811532effbcbf2c044cdf36c421be2092c` | 2026-11-26 | "chore: untrack build artifacts after cleanup (home-repo P3)" |

- `git rev-list --left-right --count 5.0x-dev...origin/5.0x-dev` = **`1 167`**：本地领先 1（上面那条 chore），落后 **167**。
- `git merge-base` = `ff0bf328152e1f34fe1df1f6406a5c98e1be2872`（2026-09-12，"Add BP exchanging"，即本文克隆时的 HEAD）。本地 `5.0x-dev` 的历史停在 2026-09-12 加 1 个本地 chore commit；11-26 只是那条 chore 的提交时间，**不代表源码是 11 月的**。
- 167 个 commit = 25 个 merge + 142 个普通提交，主题归类（完整列表见 `E:\云文件\GitHub\home\.dsh\artifacts\source-verify\evidence-2026-12-08.txt`）：
  - 数据重生成：`Update database from 12-05 dumps`、`Regenerate bots and loot from new dumps`、`Regenerate bot spare magazines and loose ammo`、`Update profiles` / `Update templates` / `Update globals` / `Update quest data`
  - 赛季与事件：`Extend the season when it nears its end`、`Generate event roles that have no base role mapping (#170)`、`Hide event quests after their event ends`、`Keep battle pass progress through prestige`
  - 任务与内容：`Roll the Terminal rail station boss`、`Spawn the Unheard documents in A.P.'s apartment (#166)`、`Add Ragman's Sudak daily`、`Pay the Kruglov case in small euro stacks`、`Add Ticket armored case rewards`
  - 经济与跳蚤：`Count armor inserts in flea prices with handbook pricing (#161)`、`Fix ammo pack flea prices with handbook pricing (#162)`、`Replace flea base prices instead of adding to them (#135)`、`Charge flea extensions like the client's renew window (#139)`、`Return expired player flea offers every update (#139)`
  - 弹药与弹匣：`Fill magazines only with cartridges they accept`、`Learn loose ammo stacks for bots`、`Count every compatible spare magazine in the bot generator`、`Fix gaps in magazine cartridge positions`
  - 工程：`Pin C# 14`、`Use new C# language features`、`Fix compiler issue where compiler took 5x longer`、`Stop packing the server assets`、`Cut more server allocations`
  - 入口与网络：`Add launcher eft-version route`、`Send hideLauncherProfiles to the launcher`、`Page the mail dialog list (#158)`、`Move Shop images to LFS`

**结论**

- 本地 5xx 源码停在 2026-09-12（`ff0bf3281`）+1 chore，落后 `origin/5.0x-dev` **167 个 commit**（约三个月）；4.1 fork 侧 tracking ref 已到 12-06/12-07，且可快进，无分叉。
- **不改变**本文的定性结论：5.x 是真 SPT 5.0 开发线；目录仍是 `Libraries/` 六件套；`net10.0` 未变；`SptVersion` 仍是 `5.0.0`（`git show c8853294:Build.props` 复核）。
- **需要按新值读的三处数字**（正文历史段落是 09-12 / 09-14 时点记录，保留不改）：
  1. `5.0.0-BEM-*` 标签从 3 个变成 **12 个**（到 20261203）；第一节那三个标签只对 09-14 时点成立。
  2. 目标客户端从 `1.1.5.0.47242` 变成 **`1.3.5.1.48982`**（`git show c8853294:Libraries/SPTushonka.Server.Assets/SPT_Data/configs/core.json`）。
  3. "5.0x-dev 领先 4.1x-dev 53 个 commit"是 09-12 口径；现在 5.0x-dev 已**包含** 4.1x-dev 全部提交（合并关系），不再是单纯领先。
- 对 mod 迁移判断的影响：`compatibleTarkovVersion` 三个月内从 EFT 1.1.5 走到 1.3.5，5.0 线仍在追客户端版本；用本地 09-12 源码做 5.0 兼容性测试会与现行服务端差一截，取样前应先 fetch 再重取代码。

## 2026-12-09 复核（发布前状态）

- **源码侧没有新进展**：两个 fork 各 `fetch --tags` 后，`origin/5.0x-dev` 与 `upstream/5.0x-dev` 均仍为 `c8853294`（2026-12-07，`Extend the season when it nears its end`）；`git rev-list --count --since=2026-12-08 origin/5.0x-dev` = **0**。`4.1x-dev` 仍 `96fe5cfc`（2026-12-06）。`5.0.0-BEM-*` 标签仍 12 个，最新 `5.0.0-BEM-20261203`，**仍无 `5.0.0` 正式 tag**。
- **目标客户端锁定 `1.3.5.1.48982`**：tip 的 `core.json` `compatibleTarkovVersion` 为该值。社区公告截图（QQ 群，2026-12-07）写明「SPT 5.0 客户端锁定至客户端版本 `1.3.5.48982`」，并称「如果测试顺利，SPT 5 计划在 13 天后发布」——按 12-07 推算约 **2026-12-20**。口径：这是社区公告，不是官方 release note；正式发布时间与 tag 以官方发布页/仓库 tag 为准。
- **本地落差未变**：`SamMeow_SP-Tushonka_5xx_source_code` 本地 `5.0x-dev` 仍 `24815681`（09-12 `ff0bf3281` + 1 chore），落后 `origin/5.0x-dev` **167** 个 commit；本机 `SPT_5xx` 运行时仍是 `048e0aa.20261106`（目标 `1.3.0.1.48558`），与发布目标 `1.3.5.1.48982` 差一个客户端小版本线。
- **结论**：源码自 12-07 起冻结，当前是发布前测试期；进展信号是「客户端锁定 + 测试招募 + 预计发布窗口」，不是新提交。若 5.0 正式发布后要跟进，需要重新 fetch 源码、取正式安装包，并把客户端同步到 `1.3.5.1.48982`。

## 五、注意事项

- **目标版本策略需复核**：`VERSIONS.md` 原定「最终目标 SPT 4.1，永久停更」。SPT 5.x 出现后该策略待 Overseer 决策（是否迁移/观望），本记录不擅自改策略。（2026-09-14 已复核：见 ADR-0006——4.1.5 稳定开发基线 + 5.0 已发布新主线双轨，「永久停更」表述作废。**2026-12-09 修正**：5.0 尚未正式发布，仍是发布前测试，预计 2026-12-20 前后；双轨策略不变。）
- `main` 分支虽为 4.1.5，但近期 `template-update` PR 已加入 `2-bug-report-5-0.yml` 模板，说明上游在为 5.0 做配套准备。
- 本记录为远程/源码取证，未在本机构建运行 5.0 服务端；运行时验证另行进行。

## 已核实位置

- 远程：`SP-Tushonka/server-csharp` `5.0x-dev`（`Build.props`、`Libraries/SPTushonka.Server.Assets/SPT_Data/configs/core.json`）
- 本地：`E:\云文件\GitHub\SamMeow_SP-Tushonka_5xx_source_code`（branch `5.0x-dev`）

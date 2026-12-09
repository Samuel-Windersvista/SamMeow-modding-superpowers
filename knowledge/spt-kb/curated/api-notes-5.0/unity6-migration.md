---
version: [5.0]
domain: client
topic: engine
source: curated
---

# Unity 6 迁移状态：工具链底座先行，客户端仍在 2022.3 [5.0]

> 状态：已核（2026-12-02 直接读上游各仓提交列表；本机镜像未同步，见文末）
> 适用：[5.0] | 对照：[4.1] 现装 4.1.6

## 结论先行

上游（SPT 团队）正在把 **mod 工具链的引擎底座**提前迁到 Unity 6（6000.5.7），但**当前 BE 测试的 5.0 客户端仍是 Unity 2022.3**（2026-12-09：5.0 尚未正式发布，目标客户端锁定 `1.3.5.1.48982`）。两件事不是一回事：客户端没换引擎，换的是 IL2CPP 引用底座、interop 与 PlayerPrefs 重定向，为将来 EFT 换引擎时省一轮从零适配。

## 本机实测（引擎版本）

| 本体 | EFT | UnityPlayer.dll |
|---|---|---|
| `D:\EFT_Offline\SPT_41x` | 0.16.9 | 2022.3.43f1 |
| `D:\EFT_Offline\SPT_5xx` | 1.1.5.47242 | 2022.3.43f2 |

5.0 与 4.1 客户端仍是同一条 2022.3 线。**别看到 5.0 就以为引擎换了。** 本表是 2026-12-02 本机实测；上游目标客户端 2026-12-09 已到 `1.3.5.1.48982`，本机 SPT_5xx 尚未升级。

## 上游提交（2026-11-27 ～ 12-01，5.0x-dev 线）

| 仓 | 提交 | 时间(UTC) | 标题 |
|---|---|---|---|
| bento | `15404463` | 11-29 16:37 | Ship Unity 6000.5.7 base libraries |
| bento | `a40c4784` | 11-29 17:02 | Update BepInXDX |
| modules | `7021898f` | 11-28 13:53 | Port PlayerPrefs redirect to Unity 6 icalls |
| modules | `26d95b0d` | 11-28 17:22 | Pass full bundle paths to Unity |
| modules | `4658f23d` / `ff084084` | 11-28 19:07 | Remove the managed export restorer / Fix PlayerPrefs persistence |
| BepInXDX | `72d8ddc4` | 11-29 | Rebuild interop when the base library source changes |
| Il2CppInterop | `14e8b44d` | 11-28 | （interop 配套更新） |
| build | `18055ac0` | 11-28 | Check the loader build profile for the client version |

bento 那笔实证：`assets/il2cpp/BepInEx/unity-libs/2022.3.43.zip` 被删掉，换成 `6000.5.7.zip`，`BepInEx.cfg` 同时改了一行。底座、interop、icalls 三块一起动，是一次统一迁移而不是零散修补。

## 对做 mod 的含义

- 引用底座从 2022.3.43 换到 6000.5.7 之后，**依赖 Unity 程序集版本的反编译/注入产物要跟着重建**（BepInXDX 自己就是为此加的「底座换了就重建 interop」）。
- 目标是 5.0 线：在 5.0 未正式发布前跟 bleeding edge，等于替官方先承担一轮风险；4.1 线的 mod 不受影响。
- EFT 具体哪个版本换 Unity 6，上游仓库没写，**不要替官方补日期**。

## 版本现状与本地镜像

- 正式 release 最新仍是 **4.1.6（2026-09-18）**；5.0 没有正式版，只有 bleeding edge（本机另有 `SPT-BLEEDINGEDGEMODS-5.0.0-48558-048e0aa-20261107.7z`）。
- 本机源码镜像 `D:\GitHub\SamMeow_SP-Tushonka_5xx_source_code` 基线 `ff0bf328`（2026-09-12，分支 5.0x-dev），2026-12-02 对比：server-csharp 差 130 个提交、modules 差 34 个提交 —— **镜像没跟上**。是否拉更新，owner 尚未拍板。

## 怎么复核

`git ls-remote` / GitHub API `repos/<org>/<repo>/commits` 拉各仓 5.0x-dev 近 30 条；bento 侧直接看 `assets/il2cpp/BepInEx/unity-libs/` 下 zip 的版本号。

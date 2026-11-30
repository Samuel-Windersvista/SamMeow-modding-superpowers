# Skills — canonical source

这 15 个技能是仓库的唯一正本。DSH 的项目级技能发现根是 `<repo>/.agents/skills`，**不扫仓库根的 `skills/`**，
所以本目录通过一个目录 junction 暴露给会话：

```powershell
cmd /c mklink /J .agents\skills skills
```

- junction 是本地运行时接线，`.agents/skills/` 已 gitignore；换机器或重新 clone 后重建一次即可。
- 验证：在本仓库根起会话，技能列表里应出现 `project-agents` 来源的 15 项，含
  `maintaining-spt-modding-environment`（维护 / 更新知识库）与 `using-spt-modding-superpowers`（总路由）。
- 更新技能只改本目录，junction 自动跟随；**不要**再复制一份到别处。
- QQ-Alice 项目也接了同一套：15 个技能是 **junction** 指回本目录（单一正本，更新即时生效），
  另有一个本工作区专属的 `knowledge-base` 检索路由技能。重建命令见 QQ-Alice 的
  `.agents\skills\README.md`。
- 维护 / 更新知识库的入口是 `maintaining-spt-modding-environment`：8 库索引、Forge 增量窗口、
  整合包档案、books-kb 索引与环境自检都在那一页。

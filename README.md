# Boom — 2D 爆破模式射击游戏

技术栈：**TypeScript + Phaser 3**（前期浏览器验证；APK 打包后续再启用）。

## 运行

```bash
npm run dev          # http://localhost:5173，横屏观看
```

须通过上述 dev 服务打开，**不要**直接双击 `index.html`（会空白）。

若页面空白：看顶部红色错误框；或终端重新 `npm run dev` 后 **强制刷新** 浏览器。

依赖安装见 [docs/DEV_WORKFLOW.md](./docs/DEV_WORKFLOW.md)。

---

## Git 本地操作（按场景）

仓库地址：`https://github.com/jk9988610/Boom`

**协作节奏**：Cursor Agent 提交到 `cursor/<功能名>-e86d` 分支 → 你本地 **先测分支** → 满意后在 GitHub **合并 PR** → 本地 **拉取 main**。

> `git pull` 只更新 **当前所在分支**，不会自动把其他分支的代码拉下来。

### 首次获取仓库

```bash
git clone https://github.com/jk9988610/Boom.git
cd Boom
```

### 拉取 main（测已合并的稳定版）

Agent 已在 GitHub 合并 PR 后，在本地执行：

```bash
cd Boom
git checkout main
git fetch origin
git pull origin main
```

### 测试功能分支（合并前快速验证）

Agent 推送了分支但 **尚未合并** 时，用分支名替换下面的 `cursor/功能名-e86d`：

```bash
cd Boom
git fetch origin
git branch -r
git checkout cursor/功能名-e86d
git pull origin cursor/功能名-e86d
```

查看远程分支列表示例：

```bash
git fetch origin
git branch -r
```

### 已在某分支上，拉该分支最新提交

```bash
cd Boom
git fetch origin
git pull origin cursor/功能名-e86d
```

### 确认当前状态（是否最新、在哪条分支）

```bash
git branch
git status
git log -1 --oneline
```

`git branch` 中带 `*` 的为当前分支；`git log -1` 的短 hash 应与 GitHub 上该分支最新提交一致。

检查是否落后远程：

```bash
git fetch origin
git status
```

若提示 `behind 'origin/...' by N commits`，对该分支执行 `git pull origin <分支名>`。

### 测完分支，切回 main 并更新

```bash
cd Boom
git checkout main
git fetch origin
git pull origin main
```

### 手动把分支合并进本地 main（一般不必，PR 合并后 pull main 即可）

仅在 GitHub 未合并、你想本地先试合并时：

```bash
cd Boom
git checkout main
git fetch origin
git merge origin/main
git merge origin/cursor/功能名-e86d
```

### 本地 main 提示 ahead of 'origin/main'（比远程多 N 个提交）

常见于：曾在本地 `git merge` 过功能分支，而 GitHub 上 PR 也已合并，**同一份改动被合并了两次**，本地多出合并提交。

先看清多出来的是什么：

```bash
git fetch origin
git checkout main
git log origin/main..main --oneline
```

若这些提交只是重复合并、没有你自己写的代码，**让本地 main 与 GitHub 完全一致**：

```bash
git fetch origin
git checkout main
git reset --hard origin/main
```

> `reset --hard` 会丢弃本地 main 上未推送的提交；若有自己要保留的修改，先 `git stash` 或另建分支备份。

之后应显示：

```bash
git status
# On branch main
# Your branch is up to date with 'origin/main'.
```

**以后建议**：功能分支只在分支上 `checkout` + `pull` 测试；合并只在 GitHub 点 Merge PR，然后本地 `git pull origin main`，**不要在本地 main 上再 `git merge` 功能分支**。

### 本地有未提交修改，pull 失败时

```bash
git stash
git pull origin main
git stash pop
```

---

## 项目结构

```
src/
  config/       # 地图尺寸、回合时长、炸弹点、残局
  scenes/       # 菜单、对局（观战）
  systems/      # AI、胜利判定、炸弹
  types/
docs/
  DEV_WORKFLOW.md   # 环境与日常开发
  GAME_DESIGN.md    # 玩法规则
```

## 当前玩法要点

- **玩家**：观战（指挥体系后续）
- **地图**：固定单图 1280×720 横屏；匪家 / 警家出生点
- **默认残局**：1 匪徒抢 A 点 + 2 警方回防（基础 AI）
- **炸弹爆炸**：全图范围，双方全灭，匪徒判胜
- **歼灭**：双向成立

详见 [docs/GAME_DESIGN.md](./docs/GAME_DESIGN.md)。

## 路线图

- [x] 技术选型与工程骨架
- [x] 观战模式 + 胜利条件
- [x] 出生点、残局、基础 AI（移动 / 装弹 / 拆弹）
- [ ] AI 射击与战斗
- [ ] 地图碰撞
- [ ] 指挥体系（远期）
- [ ] APK 打包（远期）

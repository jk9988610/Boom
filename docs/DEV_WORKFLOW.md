# 前期开发工作流程

> 当前阶段：**浏览器本地运行**，git 拉取 + 本地命令，**不做 APK、不用 GitHub Pages**。

## 1. 环境（一次性）

| 工具 | 版本建议 | 检查命令 |
|------|----------|----------|
| Git | 任意 | `git --version` |
| Node.js | 18+ | `node -v` |
| npm | 随 Node | `npm -v` |

### 克隆仓库

```bash
git clone https://github.com/jk9988610/Boom.git
cd Boom
npm install
```

Termux 上同样适用：`pkg install git nodejs-lts` 后执行上述命令。

## 2. 每次开发

```bash
cd Boom
git pull origin main
npm run dev
```

终端会显示本地地址，一般为：

```
  ➜  Local:   http://localhost:5173/
```

### 浏览器

- 用 **横屏** 查看（平板可旋转屏幕）
- 逻辑分辨率为 **1280×720**，画面会按窗口等比缩放（`Phaser.Scale.FIT`）
- 开发时保持 `npm run dev` 运行，改代码后页面 **自动热更新**

### Termux 平板访问本机 dev 服务（可选）

若 dev 跑在电脑上、想在平板浏览器看：

1. 电脑 `npm run dev -- --host` 暴露局域网
2. 平板浏览器打开 `http://<电脑局域网IP>:5173`

若 dev 直接跑在 Termux 里，用平板浏览器打开 `http://localhost:5173` 或 Termux 提示的地址。

## 3. 在 Cursor 上改代码

1. 打开 GitHub 仓库 `jk9988610/Boom`
2. 用 Cursor Cloud Agent 或网页编辑 `src/` 下文件
3. Agent 会 push 到分支并开 PR，或你直接 commit 到 `main`
4. 本地 `git pull` 后 dev 服务自动刷新

### 推荐分支策略（前期）

| 方式 | 适用 |
|------|------|
| 直接改 `main` | 个人项目、改动小 |
| `cursor/*` 分支 + PR | Agent 协作、想先 review |

合并后本地务必：

```bash
git checkout main
git pull origin main
```

## 4. 拉取更新并合并到本地 main

在 **Termux / 电脑** 上，若你一直在 `main` 分支开发：

```bash
cd Boom
git checkout main
git fetch origin
git pull origin main
```

若 Cursor Agent 推送到其他分支（如 `cursor/xxx-e86d`），合并进本地 `main`：

```bash
cd Boom
git checkout main
git fetch origin
git merge origin/main          # 先同步远程 main
git merge origin/cursor/xxx-e86d   # 合并功能分支（替换为实际分支名）
# 若已在 GitHub 合并 PR，只需 git pull origin main
```

合并后重新运行：

```bash
npm install    # 仅当 package.json 有变更
npm run dev
```

**推荐**：GitHub 上 PR 合并后，本地只执行 `git pull origin main` 即可。

## 5. 常用命令

| 命令 | 作用 |
|------|------|
| `npm run dev` | 开发服务器（**日常用这个**） |
| `npm run build` | 生产构建到 `dist/`（测打包结果时用） |
| `npm run preview` | 预览 `dist/`（模拟构建后效果） |

**暂不需要**：`npm run cap:sync`、`gradlew`（留到做 APK 时）。

## 5. 验证规则原型

进入对局后，底部有 **调试按钮**（仅开发用）：

| 按钮 | 验证内容 |
|------|----------|
| T 安装炸弹 | 进入 30s 倒计时 |
| 炸弹爆炸 | 双方全灭 + 匪徒胜 |
| CT 拆弹 | 警方胜 |
| 歼灭警方 / 匪徒 | 双向歼灭 |

正式 AI 上线后可隐藏或移除调试按钮。

## 6. 改配置

全局数值在 `src/config/gameConfig.ts`：

- `mapWidth` / `mapHeight`：固定地图尺寸
- `roundDurationSec`：回合时长
- `plantDurationSec` / `bombTimerSec` / `defuseDurationSec`
- `bombSites`：A/B 点坐标

改完保存，dev 服务会自动重载。

## 7. 故障排查

| 现象 | 处理 |
|------|------|
| `git pull` 冲突 | 先 `git stash`，pull 后 `git stash pop`，或手动合并 |
| 端口占用 | `npm run dev -- --port 5174` |
| 白屏 | 看浏览器控制台；终端是否有 TS 报错 |
| 画面比例怪 | 确认横屏；窗口不要太窄 |
| `npm install` 慢 | 配置 npm 镜像或换网络 |

## 8. 后续阶段（暂不执行）

当浏览器玩法稳定后再做：

1. `npm run cap:sync` + Termux `gradlew assembleDebug` 打 APK
2. （可选）GitHub Pages 热更新

届时参考 `docs/TERMUX_BUILD.md`。

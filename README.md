# Boom — 2D 爆破模式射击游戏

技术栈：**TypeScript + Phaser 3**（前期浏览器验证；APK 打包后续再启用）。

## 前期工作流程

完整步骤见 **[docs/DEV_WORKFLOW.md](./docs/DEV_WORKFLOW.md)**。

### 三步速览

```bash
git pull origin main
npm install          # 仅首次或依赖变更后
npm run dev          # http://localhost:5173
```

在浏览器中 **横屏** 打开（建议 1280×720 逻辑分辨率，自动缩放适配屏幕）。

### 日常循环

1. **Cursor / GitHub** 修改 `src/` 下代码并 push
2. **本地** `git pull` 拉取
3. **`npm run dev`** 浏览器看效果（Vite 热更新，改代码自动刷新）
4. 满意后合并到 `main`

当前阶段 **不做 APK**，不部署 Pages。

## 项目结构

```
src/
  config/       # 地图尺寸、回合时长、炸弹点
  scenes/       # 菜单、对局（观战）
  systems/      # 胜利判定、炸弹爆炸
  types/
docs/
  DEV_WORKFLOW.md   # 前期开发流程
  GAME_DESIGN.md    # 玩法规则
```

## 当前玩法要点

- **玩家**：观战（指挥体系后续再做）
- **地图**：固定单图，1280×720 横屏
- **炸弹爆炸**：安装后倒计时结束或触发爆炸 → **双方全灭**，匪徒判胜
- **歼灭**：双向成立（警方/匪徒全灭各有一种胜条件）

详见 [docs/GAME_DESIGN.md](./docs/GAME_DESIGN.md)。

## 路线图

- [x] 技术选型与工程骨架
- [x] 观战模式 + 胜利条件原型
- [ ] AI 移动、射击、装弹/拆弹
- [ ] 地图碰撞与战斗
- [ ] 指挥体系（远期）
- [ ] APK 打包（远期）

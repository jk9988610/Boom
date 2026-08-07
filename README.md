# Boom — 2D 爆破模式射击游戏

技术栈：**TypeScript + Phaser 3 + Capacitor**，在 Termux 中通过 Gradle 打包 APK。

## 快速开始

### 环境要求

- Node.js 18+
- Java 17+
- Android SDK（`ANDROID_HOME` 已配置）
- Termux 或任意 Linux/macOS 开发机

### 本地 / Termux 开发

```bash
git clone <你的仓库>
cd boom
npm install
npm run dev          # 浏览器调试 http://localhost:5173
npm run build        # 产出 dist/
```

### 打包 APK（Termux）

```bash
npm run cap:sync     # build + 同步到 android/
cd android
./gradlew assembleDebug
# APK: android/app/build/outputs/apk/debug/app-debug.apk
```

Release 包需配置签名，见 [Capacitor Android 文档](https://capacitorjs.com/docs/android)。

## GitHub Pages 热更新

1. 将 `npm run build` 的 `dist/` 部署到 GitHub Pages（如 `gh-pages` 分支或 Actions）。
2. 在 `capacitor.config.ts` 中配置 `server.url` 指向 Pages 地址。
3. 重新 `npm run cap:sync` 并打包 APK。

此后更新游戏逻辑只需推送 Web 资源到 Pages，**无需重新安装 APK**（需网络）。

## 项目结构

```
src/
  config/       # 回合时长、炸弹点等常量
  scenes/       # Phaser 场景（菜单、对局）
  systems/      # 胜利判定等纯逻辑
  types/        # 类型定义
docs/
  GAME_DESIGN.md  # 玩法与待定规则
```

## 胜利条件（摘要）

| 匪徒胜 | 警方胜 |
|--------|--------|
| 炸弹爆炸 | 成功拆弹 |
| 歼灭所有警方 | 歼灭所有匪徒（炸弹未装时立即胜） |
| | 时间耗尽且炸弹未装好 |

**双向歼灭**已纳入 `VictorySystem`；炸弹已装后匪徒全灭的规则见 `docs/GAME_DESIGN.md` 待讨论项。

## 路线图

- [x] 技术选型与工程骨架
- [x] 胜利条件原型与调试按钮
- [ ] 地图与碰撞
- [ ] 单位移动、射击、伤害
- [ ] AI：寻路、交战、装弹/拆弹
- [ ] 回合流程与 UI
- [ ] 音效与美术资源

详细设计见 [docs/GAME_DESIGN.md](./docs/GAME_DESIGN.md)。

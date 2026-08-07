# Termux 打包说明

在 Android 平板 Termux 中从零构建 debug APK 的参考流程。

## 1. 依赖

```bash
pkg update
pkg install git nodejs-lts openjdk-17

# Android SDK（若尚未安装）
# 可参考 termux-setup-storage 与 sdk 安装脚本，设置：
export ANDROID_HOME=$HOME/android-sdk
export PATH=$PATH:$ANDROID_HOME/platform-tools:$ANDROID_HOME/cmdline-tools/latest/bin
```

## 2. 克隆与构建

```bash
git clone https://github.com/<user>/boom.git
cd boom
npm install
npm run cap:sync
```

首次需添加 Android 平台（若仓库未包含 `android/`）：

```bash
npx cap add android
npm run cap:sync
```

## 3. 编译 APK

```bash
cd android
./gradlew assembleDebug
```

输出路径：

```
android/app/build/outputs/apk/debug/app-debug.apk
```

## 4. GitHub Pages 热更新

1. 构建 Web：`npm run build`
2. 将 `dist/` 部署到 `https://<user>.github.io/<repo>/`
3. 编辑 `capacitor.config.ts`：

```ts
server: {
  url: 'https://<user>.github.io/<repo>/',
  cleartext: false,
},
```

4. `npm run cap:sync` 后重新 `assembleDebug` 一次
5. 之后仅更新 Pages 即可推送游戏逻辑，无需重装 APK

## 5. 常见问题

| 问题 | 处理 |
|------|------|
| `gradlew` 权限 | `chmod +x android/gradlew` |
| SDK 版本不匹配 | 在 `android/variables.gradle` 调整 `compileSdk` |
| 内存不足 | `export GRADLE_OPTS="-Xmx2048m"` |
| 国内网络 | 配置 npm / gradle 镜像 |

import type { CapacitorConfig } from '@capacitor/cli';

/**
 * 热更新：将 server.url 指向 GitHub Pages 部署地址后重新打包 APK。
 * 本地开发时保持注释，使用 dist 内嵌资源。
 *
 * 示例：
 * server: {
 *   url: 'https://your-user.github.io/boom/',
 *   cleartext: false,
 * }
 */
const config: CapacitorConfig = {
  appId: 'com.boom.game',
  appName: 'Boom',
  webDir: 'dist',
  android: {
    allowMixedContent: true,
  },
};

export default config;

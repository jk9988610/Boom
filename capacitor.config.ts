import type { CapacitorConfig } from '@capacitor/cli';

/**
 * Capacitor 配置 — 当前阶段不做 APK，保留供后续打包使用。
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

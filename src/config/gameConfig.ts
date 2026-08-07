/** 固定横屏逻辑分辨率（与 Phaser 画布一致，单张固定地图） */
export const GAME_CONFIG = {
  mapWidth: 1280,
  mapHeight: 720,

  /** 每方人数 */
  teamSize: 5,

  /** 一局总时长（秒）：匪徒需在此时间内完成安装 */
  roundDurationSec: 120,

  /** 安装炸弹所需时间（秒） */
  plantDurationSec: 5,

  /** 安装完成后爆炸倒计时（秒） */
  bombTimerSec: 30,

  /** 拆除炸弹所需时间（秒） */
  defuseDurationSec: 5,

  /** 炸弹点 A / B（固定地图坐标） */
  bombSites: {
    A: { x: 320, y: 360, label: 'A' },
    B: { x: 960, y: 360, label: 'B' },
  } as const,
} as const;

export type BombSiteId = keyof typeof GAME_CONFIG.bombSites;

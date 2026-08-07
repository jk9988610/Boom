/** 回合与地图相关常量 */
export const GAME_CONFIG = {
  /** 地图逻辑尺寸（像素） */
  mapWidth: 1600,
  mapHeight: 1200,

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

  /** 炸弹点 A / B 坐标（逻辑坐标，后续地图编辑器可替换） */
  bombSites: {
    A: { x: 400, y: 600, label: 'A' },
    B: { x: 1200, y: 600, label: 'B' },
  } as const,
} as const;

export type BombSiteId = keyof typeof GAME_CONFIG.bombSites;

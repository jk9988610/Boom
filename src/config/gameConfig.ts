/** 固定横屏逻辑分辨率（与 Phaser 画布一致，单张固定地图） */
export const GAME_CONFIG = {
  mapWidth: 1280,
  mapHeight: 720,

  /** 每方人数（满局） */
  teamSize: 5,

  /** 一局总时长（秒） */
  roundDurationSec: 120,

  /** 安装炸弹所需时间（秒） */
  plantDurationSec: 5,

  /** 安装完成后爆炸倒计时（秒） */
  bombTimerSec: 30,

  /** 拆除炸弹所需时间（秒） */
  defuseDurationSec: 5,

  /** 单位默认移动速度（像素/秒） */
  unitSpeed: 110,

  /** 出生点（匪家 / 警家） */
  spawnPoints: {
    terrorist: { x: 100, y: 360, label: '匪家', radius: 72 },
    counterTerrorist: { x: 1180, y: 360, label: '警家', radius: 72 },
  } as const,

  /** 炸弹点 A / B */
  bombSites: {
    A: { x: 320, y: 360, label: 'A' },
    B: { x: 960, y: 360, label: 'B' },
  } as const,

  /** 炸弹点可视圆 / 安装与拆弹有效范围（像素，须一致） */
  bombSiteRadius: 56,

  /** 比赛：5 局 3 胜 */
  matchMaxRounds: 5,
  matchWinsRequired: 3,

  /** 炸弹相关 */
  bomb: {
    /** 爆炸范围：true = 全图（消灭地图内所有单位） */
    explosionFullMap: true,
    /** 非全图时的爆炸半径（像素）；全图时忽略 */
    explosionRadius: 0,
  } as const,
} as const;

export type BombSiteId = keyof typeof GAME_CONFIG.bombSites;

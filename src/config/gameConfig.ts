import {
  CLOCK_ANGLES,
  MAP_RING,
  pointOnRing,
} from '@/config/mapRing';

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

  /** 出生点：圆环上 9 点（T）/ 3 点（CT）扇形区域 */
  spawnPoints: {
    terrorist: {
      ...pointOnRing(CLOCK_ANGLES.tHome),
      label: '匪家',
      clockDeg: CLOCK_ANGLES.tHome,
    },
    counterTerrorist: {
      ...pointOnRing(CLOCK_ANGLES.ctHome),
      label: '警家',
      clockDeg: CLOCK_ANGLES.ctHome,
    },
  },

  /** 炸弹点：12 点 A / 6 点 B */
  bombSites: {
    A: { ...pointOnRing(CLOCK_ANGLES.bombA), label: 'A' },
    B: { ...pointOnRing(CLOCK_ANGLES.bombB), label: 'B' },
  },

  /** 炸弹点可视圆 / 安装与拆弹有效范围（像素，须一致） */
  bombSiteRadius: 56,

  /** 比赛：5 局 3 胜 */
  matchMaxRounds: 5,
  matchWinsRequired: 3,

  /** 圆环通道（与 mapRing.ts 一致，供文档引用） */
  ring: MAP_RING,

  /** 炸弹相关 */
  bomb: {
    explosionFullMap: true,
    explosionRadius: 0,
  },
} as const;

export type BombSiteId = keyof typeof GAME_CONFIG.bombSites;

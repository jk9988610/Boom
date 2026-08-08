import {
  CLOCK_ANGLES,
  getBombSiteAnchor,
  MAP_RING,
  pointOnRing,
} from '@/config/mapRing';
import type { BombSiteId } from '@/types/game';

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

  /** 炸弹点：12 点 A / 6 点 B（锚点，实际炸弹落在装弹者脚下） */
  bombSites: {
    A: { ...getBombSiteAnchor('A'), label: 'A' },
    B: { ...getBombSiteAnchor('B'), label: 'B' },
  },

  /** 拆弹须靠近炸弹落点的距离（像素，须几乎贴身） */
  bombDefuseRadius: 22,

  /** 已安装炸弹在地图上的标记半径 */
  bombMarkerRadius: 6,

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

export type { BombSiteId };

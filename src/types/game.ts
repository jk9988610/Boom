/** 炸弹点标识 */
export type BombSiteId = 'A' | 'B';

/** 阵营 */
export enum Team {
  Terrorist = 'terrorist',
  CounterTerrorist = 'counter_terrorist',
}

/** 回合结束原因 */
export enum RoundEndReason {
  BombExploded = 'bomb_exploded',
  BombDefused = 'bomb_defused',
  TerroristsEliminated = 'terrorists_eliminated',
  CounterTerroristsEliminated = 'counter_terrorists_eliminated',
  TimeExpiredNoPlant = 'time_expired_no_plant',
}

/** 炸弹状态 */
export enum BombState {
  Idle = 'idle',
  Planting = 'planting',
  Planted = 'planted',
  Defusing = 'defusing',
  Exploded = 'exploded',
  Defused = 'defused',
}

/** AI 行为（残局 / 满局共用，逐步扩展） */
export enum AIBehavior {
  Idle = 'idle',
  MoveToBombSite = 'move_to_bomb_site',
  PlantBomb = 'plant_bomb',
  DefuseBomb = 'defuse_bomb',
}

/** 单个单位运行时状态 */
export interface UnitState {
  id: string;
  team: Team;
  x: number;
  y: number;
  alive: boolean;
  speed: number;
  behavior: AIBehavior;
  /** 匪徒单位：是否携带炸弹（每局随机一名） */
  hasBomb: boolean;
}

/** 回合运行时快照 */
export interface RoundSnapshot {
  roundTimeRemainingSec: number;
  terrorists: UnitState[];
  counterTerrorists: UnitState[];
  bombState: BombState;
  bombSite: 'A' | 'B' | null;
  bombX: number;
  bombY: number;
  plantProgressSec: number;
  defuseProgressSec: number;
  bombCountdownSec: number;
}

/** 回合结果 */
export interface RoundResult {
  winner: Team | null;
  reason: RoundEndReason | null;
  message: string;
}

/** AI 每帧上下文 */
export interface AIContext {
  targetBombSite: 'A' | 'B';
  bombState: BombState;
  bombSite: 'A' | 'B' | null;
  moveX: number;
  moveY: number;
  bombX: number;
  bombY: number;
  bombIsPlanted: boolean;
  defuseRadius: number;
}

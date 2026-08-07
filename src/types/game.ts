/** 阵营 */
export enum Team {
  Terrorist = 'terrorist',
  CounterTerrorist = 'counter_terrorist',
}

/** 回合结束原因 */
export enum RoundEndReason {
  /** 炸弹爆炸 */
  BombExploded = 'bomb_exploded',
  /** 警方成功拆弹 */
  BombDefused = 'bomb_defused',
  /** 匪徒被全歼 */
  TerroristsEliminated = 'terrorists_eliminated',
  /** 警方被全歼 */
  CounterTerroristsEliminated = 'counter_terrorists_eliminated',
  /** 时间耗尽且炸弹未安装完成 */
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

/** 单个单位运行时状态（AI / 玩家共用） */
export interface UnitState {
  id: string;
  team: Team;
  x: number;
  y: number;
  alive: boolean;
}

/** 回合运行时快照 — 胜利判定系统的输入 */
export interface RoundSnapshot {
  roundTimeRemainingSec: number;
  terrorists: UnitState[];
  counterTerrorists: UnitState[];
  bombState: BombState;
  bombSite: 'A' | 'B' | null;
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

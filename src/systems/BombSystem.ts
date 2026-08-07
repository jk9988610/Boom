import { UnitState } from '@/types/game';

/** 炸弹爆炸：消灭双方全部单位（匪徒仍因爆炸判胜） */
export function killAllUnits(
  terrorists: UnitState[],
  counterTerrorists: UnitState[],
): void {
  for (const u of terrorists) u.alive = false;
  for (const u of counterTerrorists) u.alive = false;
}

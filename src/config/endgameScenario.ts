import { CLOCK_ANGLES, pointOnRing } from '@/config/mapRing';
import { AIBehavior, Team, UnitState } from '@/types/game';

/** 残局：圆环上 9 点 T 抢 12 点 A，3 点 CT 回防 */
export const ENDGAME_PLANT_RUSH = {
  id: 'plant_rush',
  description: '残局：9 点匪徒抢 12 点 A，3 点警方回防',
  roundTimeRemainingSec: 60,
  targetBombSite: 'A' as const,
  terrorists: [
    {
      id: 't-0',
      team: Team.Terrorist,
      ...pointOnRing(CLOCK_ANGLES.tHome - 6),
      alive: true,
      speed: 105,
      behavior: AIBehavior.MoveToBombSite,
      hasBomb: true,
    },
  ],
  counterTerrorists: [
    {
      id: 'ct-0',
      team: Team.CounterTerrorist,
      ...pointOnRing(CLOCK_ANGLES.ctHome - 8),
      alive: true,
      speed: 115,
      behavior: AIBehavior.MoveToBombSite,
      hasBomb: false,
    },
    {
      id: 'ct-1',
      team: Team.CounterTerrorist,
      ...pointOnRing(CLOCK_ANGLES.ctHome + 8),
      alive: true,
      speed: 115,
      behavior: AIBehavior.MoveToBombSite,
      hasBomb: false,
    },
  ],
};

export type EndgameScenario = typeof ENDGAME_PLANT_RUSH;

export function cloneUnits(units: UnitState[]): UnitState[] {
  return units.map((u) => ({ ...u }));
}

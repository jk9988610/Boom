import { GAME_CONFIG } from '@/config/gameConfig';
import { UnitState } from '@/types/game';

/** 匪徒 AI：选择距己方最近的炸弹点（匪家靠左，通常更近 A） */
export function pickBombSiteForTerrorists(
  terrorists: UnitState[],
): 'A' | 'B' {
  const alive = terrorists.filter((u) => u.alive);
  if (alive.length === 0) return 'A';

  let sumX = 0;
  let sumY = 0;
  for (const u of alive) {
    sumX += u.x;
    sumY += u.y;
  }
  const avgX = sumX / alive.length;
  const avgY = sumY / alive.length;

  const siteA = GAME_CONFIG.bombSites.A;
  const siteB = GAME_CONFIG.bombSites.B;
  const dxA = avgX - siteA.x;
  const dyA = avgY - siteA.y;
  const dxB = avgX - siteB.x;
  const dyB = avgY - siteB.y;

  const distA = dxA * dxA + dyA * dyA;
  const distB = dxB * dxB + dyB * dyB;

  return distA <= distB ? 'A' : 'B';
}

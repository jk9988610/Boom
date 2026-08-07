import { GAME_CONFIG } from '@/config/gameConfig';
import { UnitState } from '@/types/game';

/** 炸弹爆炸：按范围消灭单位（全图范围 = 双方全部） */
export function applyBombExplosionDamage(
  terrorists: UnitState[],
  counterTerrorists: UnitState[],
  bombX: number,
  bombY: number,
): void {
  const all = [...terrorists, ...counterTerrorists];

  if (GAME_CONFIG.bomb.explosionFullMap) {
    for (const u of all) u.alive = false;
    return;
  }

  const radius = GAME_CONFIG.bomb.explosionRadius;
  for (const u of all) {
    if (!u.alive) continue;
    const dx = u.x - bombX;
    const dy = u.y - bombY;
    if (dx * dx + dy * dy <= radius * radius) {
      u.alive = false;
    }
  }
}

/** @deprecated 使用 applyBombExplosionDamage */
export function killAllUnits(
  terrorists: UnitState[],
  counterTerrorists: UnitState[],
): void {
  applyBombExplosionDamage(
    terrorists,
    counterTerrorists,
    GAME_CONFIG.mapWidth / 2,
    GAME_CONFIG.mapHeight / 2,
  );
}

export function getBombExplosionCenter(
  bombSite: 'A' | 'B' | null,
): { x: number; y: number } {
  if (bombSite === 'A') return { ...GAME_CONFIG.bombSites.A };
  if (bombSite === 'B') return { ...GAME_CONFIG.bombSites.B };
  return { x: GAME_CONFIG.mapWidth / 2, y: GAME_CONFIG.mapHeight / 2 };
}

import { GAME_CONFIG } from '@/config/gameConfig';
import { getBombSiteAnchor } from '@/config/mapRing';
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

export function getBombPositionOrAnchor(
  bombSite: 'A' | 'B' | null,
  bombX: number,
  bombY: number,
  isPlanted: boolean,
): { x: number; y: number } {
  if (isPlanted && bombX !== 0 && bombY !== 0) {
    return { x: bombX, y: bombY };
  }
  if (bombSite === 'A' || bombSite === 'B') {
    return getBombSiteAnchor(bombSite);
  }
  return { x: GAME_CONFIG.mapWidth / 2, y: GAME_CONFIG.mapHeight / 2 };
}

import { GAME_CONFIG } from '@/config/gameConfig';
import {
  AIBehavior,
  AIContext,
  BombState,
  Team,
  UnitState,
} from '@/types/game';

function distance(x1: number, y1: number, x2: number, y2: number): number {
  const dx = x2 - x1;
  const dy = y2 - y1;
  return Math.sqrt(dx * dx + dy * dy);
}

function moveToward(
  unit: UnitState,
  targetX: number,
  targetY: number,
  dt: number,
): void {
  const dx = targetX - unit.x;
  const dy = targetY - unit.y;
  const len = Math.sqrt(dx * dx + dy * dy);
  if (len < 2) return;
  const step = unit.speed * dt;
  if (step >= len) {
    unit.x = targetX;
    unit.y = targetY;
    return;
  }
  unit.x += (dx / len) * step;
  unit.y += (dy / len) * step;
}

/**
 * 残局 AI — 匪徒抢点安装，警方回防 / 拆弹
 * 返回本帧是否正在读条（装弹 / 拆弹）
 */
export function updateUnitAI(
  unit: UnitState,
  ctx: AIContext,
  dt: number,
): { planting: boolean; defusing: boolean } {
  if (!unit.alive) {
    return { planting: false, defusing: false };
  }

  const distToBomb = distance(unit.x, unit.y, ctx.bombX, ctx.bombY);

  if (unit.team === Team.Terrorist) {
    if (
      ctx.bombState === BombState.Idle ||
      ctx.bombState === BombState.Planting
    ) {
      if (distToBomb <= ctx.interactRadius) {
        unit.behavior = AIBehavior.PlantBomb;
        return { planting: true, defusing: false };
      }
      unit.behavior = AIBehavior.MoveToBombSite;
      moveToward(unit, ctx.bombX, ctx.bombY, dt);
      return { planting: false, defusing: false };
    }
    return { planting: false, defusing: false };
  }

  // 警方
  if (ctx.bombState === BombState.Planted) {
    if (distToBomb <= ctx.interactRadius) {
      unit.behavior = AIBehavior.DefuseBomb;
      return { planting: false, defusing: true };
    }
    unit.behavior = AIBehavior.MoveToBombSite;
    moveToward(unit, ctx.bombX, ctx.bombY, dt);
    return { planting: false, defusing: false };
  }

  unit.behavior = AIBehavior.MoveToBombSite;
  moveToward(unit, ctx.bombX, ctx.bombY, dt);
  return { planting: false, defusing: false };
}

export function createSpawnedUnit(
  team: Team,
  index: number,
  spawnX: number,
  spawnY: number,
): UnitState {
  const offsetY = (index % 2 === 0 ? -1 : 1) * (Math.floor(index / 2) + 1) * 28;
  const offsetX = index * 22;
  return {
    id: team === Team.Terrorist ? `t-${index}` : `ct-${index}`,
    team,
    x: spawnX + offsetX,
    y: spawnY + offsetY,
    alive: true,
    speed: GAME_CONFIG.unitSpeed,
    behavior: AIBehavior.MoveToBombSite,
  };
}

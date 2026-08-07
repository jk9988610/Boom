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

/** 单位在炸弹点绿色圆圈范围内 */
function isInsideBombSite(
  unit: UnitState,
  ctx: AIContext,
): boolean {
  return distance(unit.x, unit.y, ctx.bombX, ctx.bombY) <= ctx.siteRadius;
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
 * 安装与拆弹均须在炸弹点圆圈范围内
 */
export function updateUnitAI(
  unit: UnitState,
  ctx: AIContext,
  dt: number,
): { planting: boolean; defusing: boolean } {
  if (!unit.alive) {
    return { planting: false, defusing: false };
  }

  const insideSite = isInsideBombSite(unit, ctx);

  if (unit.team === Team.Terrorist) {
    if (
      ctx.bombState === BombState.Idle ||
      ctx.bombState === BombState.Planting
    ) {
      if (insideSite) {
        unit.behavior = AIBehavior.PlantBomb;
        return { planting: true, defusing: false };
      }
      unit.behavior = AIBehavior.MoveToBombSite;
      moveToward(unit, ctx.bombX, ctx.bombY, dt);
      return { planting: false, defusing: false };
    }
    return { planting: false, defusing: false };
  }

  // 警方：炸弹已装或正在拆弹时，进入圆圈范围内拆弹
  if (
    ctx.bombState === BombState.Planted ||
    ctx.bombState === BombState.Defusing
  ) {
    if (insideSite) {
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

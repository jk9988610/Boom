import { GAME_CONFIG } from '@/config/gameConfig';
import {
  CLOCK_ANGLES,
  isInBombSiteWedge,
  spawnPointInHomeWedge,
} from '@/config/mapRing';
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

export function updateUnitAI(
  unit: UnitState,
  ctx: AIContext,
  dt: number,
): { planting: boolean; defusing: boolean } {
  if (!unit.alive) {
    return { planting: false, defusing: false };
  }

  if (unit.team === Team.Terrorist) {
    if (
      ctx.bombState === BombState.Idle ||
      ctx.bombState === BombState.Planting
    ) {
      if (
        unit.hasBomb &&
        isInBombSiteWedge(unit.x, unit.y, ctx.targetBombSite)
      ) {
        unit.behavior = AIBehavior.PlantBomb;
        return { planting: true, defusing: false };
      }
      unit.behavior = AIBehavior.MoveToBombSite;
      moveToward(unit, ctx.moveX, ctx.moveY, dt);
      return { planting: false, defusing: false };
    }
    return { planting: false, defusing: false };
  }

  if (
    ctx.bombState === BombState.Planted ||
    ctx.bombState === BombState.Defusing
  ) {
    const site = ctx.bombSite ?? ctx.targetBombSite;
    const nearBomb =
      distance(unit.x, unit.y, ctx.bombX, ctx.bombY) <= ctx.defuseRadius;
    if (isInBombSiteWedge(unit.x, unit.y, site) && nearBomb) {
      unit.behavior = AIBehavior.DefuseBomb;
      return { planting: false, defusing: true };
    }
    unit.behavior = AIBehavior.MoveToBombSite;
    moveToward(unit, ctx.moveX, ctx.moveY, dt);
    return { planting: false, defusing: false };
  }

  unit.behavior = AIBehavior.MoveToBombSite;
  moveToward(unit, ctx.moveX, ctx.moveY, dt);
  return { planting: false, defusing: false };
}

export function createSpawnedUnit(team: Team, index: number): UnitState {
  const homeClock =
    team === Team.Terrorist ? CLOCK_ANGLES.tHome : CLOCK_ANGLES.ctHome;
  const { x, y } = spawnPointInHomeWedge(
    homeClock,
    index,
    GAME_CONFIG.teamSize,
  );
  return {
    id: team === Team.Terrorist ? `t-${index}` : `ct-${index}`,
    team,
    x,
    y,
    alive: true,
    speed: GAME_CONFIG.unitSpeed,
    behavior: AIBehavior.MoveToBombSite,
    hasBomb: false,
  };
}

/** 随机指定一名存活匪徒携带炸弹 */
export function assignRandomBombCarrier(terrorists: UnitState[]): UnitState | null {
  for (const u of terrorists) u.hasBomb = false;
  const alive = terrorists.filter((u) => u.alive);
  if (alive.length === 0) return null;
  const carrier = alive[Math.floor(Math.random() * alive.length)];
  carrier.hasBomb = true;
  return carrier;
}

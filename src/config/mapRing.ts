import type { BombSiteId } from '@/types/game';

/**
 * 时钟圆环地图几何
 * 钟面：0°=12 点，顺时针增加（3 点=90°，6 点=180°，9 点=270°）
 */
export const MAP_RING = {
  centerX: 640,
  centerY: 360,
  innerRadius: 155,
  outerRadius: 275,
  midRadius: 215,
  homeWedgeHalfDeg: 34,
  /** A / B 炸弹安装扇形半角（度） */
  bombWedgeHalfDeg: 30,
} as const;

export const CLOCK_ANGLES = {
  bombA: 0,
  bombB: 180,
  ctHome: 90,
  tHome: 270,
} as const;

export function clockDegToRad(clockDeg: number): number {
  return ((clockDeg - 90) * Math.PI) / 180;
}

export function pointOnRing(
  clockDeg: number,
  radius: number = MAP_RING.midRadius,
): { x: number; y: number } {
  const a = clockDegToRad(clockDeg);
  return {
    x: MAP_RING.centerX + radius * Math.cos(a),
    y: MAP_RING.centerY + radius * Math.sin(a),
  };
}

export function getBombSiteClockDeg(site: BombSiteId): number {
  return site === 'A' ? CLOCK_ANGLES.bombA : CLOCK_ANGLES.bombB;
}

/** 包点在圆环上的锚点（引导移动用，非炸弹落点） */
export function getBombSiteAnchor(site: BombSiteId): { x: number; y: number } {
  return pointOnRing(getBombSiteClockDeg(site));
}

export function wedgeRange(
  centerClockDeg: number,
  halfDeg: number,
): { startDeg: number; endDeg: number } {
  return {
    startDeg: centerClockDeg - halfDeg,
    endDeg: centerClockDeg + halfDeg,
  };
}

export function homeWedgeRange(homeClockDeg: number): {
  startDeg: number;
  endDeg: number;
} {
  return wedgeRange(homeClockDeg, MAP_RING.homeWedgeHalfDeg);
}

export function bombWedgeRange(site: BombSiteId): {
  startDeg: number;
  endDeg: number;
} {
  return wedgeRange(getBombSiteClockDeg(site), MAP_RING.bombWedgeHalfDeg);
}

export function clockDegFromPoint(x: number, y: number): number {
  const dx = x - MAP_RING.centerX;
  const dy = y - MAP_RING.centerY;
  let deg = (Math.atan2(dy, dx) * 180) / Math.PI + 90;
  if (deg < 0) deg += 360;
  if (deg >= 360) deg -= 360;
  return deg;
}

export function isClockDegInRange(
  deg: number,
  startDeg: number,
  endDeg: number,
): boolean {
  const n = ((deg % 360) + 360) % 360;
  const s = ((startDeg % 360) + 360) % 360;
  const e = ((endDeg % 360) + 360) % 360;
  if (s <= e) return n >= s && n <= e;
  return n >= s || n <= e;
}

export function isOnRingChannel(x: number, y: number): boolean {
  const dx = x - MAP_RING.centerX;
  const dy = y - MAP_RING.centerY;
  const dist = Math.sqrt(dx * dx + dy * dy);
  return (
    dist >= MAP_RING.innerRadius && dist <= MAP_RING.outerRadius
  );
}

export function isInRingWedge(
  x: number,
  y: number,
  startDeg: number,
  endDeg: number,
): boolean {
  if (!isOnRingChannel(x, y)) return false;
  const deg = clockDegFromPoint(x, y);
  return isClockDegInRange(deg, startDeg, endDeg);
}

export function isInBombSiteWedge(x: number, y: number, site: BombSiteId): boolean {
  const { startDeg, endDeg } = bombWedgeRange(site);
  return isInRingWedge(x, y, startDeg, endDeg);
}

export function spawnPointInHomeWedge(
  homeClockDeg: number,
  index: number,
  teamSize: number,
): { x: number; y: number } {
  const spread = 8;
  const centerIdx = (teamSize - 1) / 2;
  const offsetDeg = (index - centerIdx) * spread;
  return pointOnRing(homeClockDeg + offsetDeg, MAP_RING.midRadius);
}

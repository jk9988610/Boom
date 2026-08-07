/**
 * 时钟圆环地图几何
 * 钟面：0°=12 点，顺时针增加（3 点=90°，6 点=180°，9 点=270°）
 */
export const MAP_RING = {
  centerX: 640,
  centerY: 360,
  /** 圆环通道内径 */
  innerRadius: 155,
  /** 圆环通道外径 */
  outerRadius: 275,
  /** 单位行走 / 出生默认半径 */
  midRadius: 215,
  /** 匪家 / 警家扇形在圆环上的半角（度） */
  homeWedgeHalfDeg: 34,
} as const;

export const CLOCK_ANGLES = {
  bombA: 0,
  bombB: 180,
  ctHome: 90,
  tHome: 270,
} as const;

/** 钟面角度 → Canvas 弧度（0° 在 12 点钟） */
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

/** 在出生扇形内排布单位（沿圆环弧向分布） */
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

export function homeWedgeRange(homeClockDeg: number): {
  startDeg: number;
  endDeg: number;
} {
  const half = MAP_RING.homeWedgeHalfDeg;
  return { startDeg: homeClockDeg - half, endDeg: homeClockDeg + half };
}

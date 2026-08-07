import Phaser from 'phaser';
import { GAME_CONFIG } from '@/config/gameConfig';
import {
  CLOCK_ANGLES,
  clockDegToRad,
  homeWedgeRange,
  MAP_RING,
  pointOnRing,
} from '@/config/mapRing';

/** 在圆环上绘制扇形区域（两条圆心射线 + 内外弧） */
function drawRingWedge(
  g: Phaser.GameObjects.Graphics,
  startClockDeg: number,
  endClockDeg: number,
  fillColor: number,
  fillAlpha: number,
  borderColor: number,
): void {
  const { centerX: cx, centerY: cy, innerRadius, outerRadius } = MAP_RING;
  const start = clockDegToRad(startClockDeg);
  const end = clockDegToRad(endClockDeg);

  g.fillStyle(fillColor, fillAlpha);
  g.beginPath();
  g.arc(cx, cy, outerRadius, start, end, false);
  g.arc(cx, cy, innerRadius, end, start, true);
  g.closePath();
  g.fillPath();

  g.lineStyle(2, borderColor, 0.85);
  const xOutS = cx + outerRadius * Math.cos(start);
  const yOutS = cy + outerRadius * Math.sin(start);
  const xOutE = cx + outerRadius * Math.cos(end);
  const yOutE = cy + outerRadius * Math.sin(end);
  g.lineBetween(cx, cy, xOutS, yOutS);
  g.lineBetween(cx, cy, xOutE, yOutE);
}

export function drawClockRingMap(
  scene: Phaser.Scene,
  g: Phaser.GameObjects.Graphics,
): void {
  const { mapWidth, mapHeight } = { mapWidth: 1280, mapHeight: 720 };
  const { centerX: cx, centerY: cy, innerRadius, outerRadius } = MAP_RING;

  g.fillStyle(0x0d1117, 1);
  g.fillRect(0, 0, mapWidth, mapHeight);

  // 圆环通道底色
  g.fillStyle(0x1c2128, 1);
  g.beginPath();
  g.arc(cx, cy, outerRadius, 0, Math.PI * 2);
  g.arc(cx, cy, innerRadius, 0, Math.PI * 2, true);
  g.closePath();
  g.fillPath();

  // 圆心区域内侧（不可行走区视觉）
  g.fillStyle(0x010409, 1);
  g.fillCircle(cx, cy, innerRadius);

  // 匪家 9 点、警家 3 点扇形
  const tWedge = homeWedgeRange(CLOCK_ANGLES.tHome);
  drawRingWedge(
    g,
    tWedge.startDeg,
    tWedge.endDeg,
    0xf85149,
    0.38,
    0xff7b72,
  );

  const ctWedge = homeWedgeRange(CLOCK_ANGLES.ctHome);
  drawRingWedge(
    g,
    ctWedge.startDeg,
    ctWedge.endDeg,
    0x58a6ff,
    0.38,
    0x79c0ff,
  );

  // 圆环边线
  g.lineStyle(3, 0x484f58, 0.9);
  g.strokeCircle(cx, cy, outerRadius);
  g.lineStyle(2, 0x30363d, 0.9);
  g.strokeCircle(cx, cy, innerRadius);

  const siteRadius = GAME_CONFIG.bombSiteRadius;
  const siteA = pointOnRing(CLOCK_ANGLES.bombA);
  const siteB = pointOnRing(CLOCK_ANGLES.bombB);

  g.fillStyle(0x238636, 0.4);
  g.fillCircle(siteA.x, siteA.y, siteRadius);
  g.fillCircle(siteB.x, siteB.y, siteRadius);
  g.lineStyle(2, 0x3fb950, 0.7);
  g.strokeCircle(siteA.x, siteA.y, siteRadius);
  g.strokeCircle(siteB.x, siteB.y, siteRadius);

  // 12 / 3 / 6 / 9 刻度参考线（浅色）
  g.lineStyle(1, 0x30363d, 0.35);
  for (const deg of [0, 90, 180, 270]) {
    const p = pointOnRing(deg, MAP_RING.outerRadius);
    g.lineBetween(cx, cy, p.x, p.y);
  }

  const labelAt = (clockDeg: number, text: string, color: string) => {
    const p = pointOnRing(clockDeg, MAP_RING.outerRadius + 28);
    scene.add
      .text(p.x, p.y, text, {
        fontFamily: 'monospace',
        fontSize: '14px',
        color,
      })
      .setOrigin(0.5);
  };

  labelAt(CLOCK_ANGLES.tHome, '匪家', '#f85149');
  labelAt(CLOCK_ANGLES.ctHome, '警家', '#58a6ff');
  labelAt(CLOCK_ANGLES.bombA, 'A', '#3fb950');
  labelAt(CLOCK_ANGLES.bombB, 'B', '#3fb950');

  scene.add
    .text(cx, cy - 12, '时钟圆环', {
      fontFamily: 'monospace',
      fontSize: '11px',
      color: '#484f58',
    })
    .setOrigin(0.5);
}

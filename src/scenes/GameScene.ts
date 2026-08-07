import Phaser from 'phaser';
import { GAME_CONFIG } from '@/config/gameConfig';
import {
  cloneUnits,
  ENDGAME_PLANT_RUSH,
} from '@/config/endgameScenario';
import { createSpawnedUnit, updateUnitAI } from '@/systems/AISystem';
import {
  applyBombExplosionDamage,
  getBombExplosionCenter,
} from '@/systems/BombSystem';
import { VictorySystem } from '@/systems/VictorySystem';
import { MatchState } from '@/systems/MatchState';
import { pickBombSiteForTerrorists } from '@/systems/BombSitePick';
import {
  AIContext,
  BombState,
  RoundSnapshot,
  Team,
  UnitState,
} from '@/types/game';

/**
 * 对局场景 — 观战残局 + 基础 AI
 */
export class GameScene extends Phaser.Scene {
  private roundTimeRemaining: number = GAME_CONFIG.roundDurationSec;
  private bombState = BombState.Idle;
  private bombSite: 'A' | 'B' | null = null;
  private plantProgress = 0;
  private defuseProgress = 0;
  private bombCountdown = 0;
  private targetBombSite: 'A' | 'B' = 'A';

  private terrorists: UnitState[] = [];
  private counterTerrorists: UnitState[] = [];

  private unitMarkers!: Phaser.GameObjects.Graphics;
  private mapOverlay!: Phaser.GameObjects.Graphics;
  private hudText!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;
  private roundEnded = false;
  private match = new MatchState();

  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void {
    this.match = new MatchState();
    this.drawMap();
    this.mapOverlay = this.add.graphics().setDepth(10);
    this.unitMarkers = this.add.graphics().setDepth(20);
    this.createHud();
    this.createDebugControls();
    this.startNewRound();
  }

  update(_time: number, delta: number): void {
    if (this.roundEnded) return;

    const dt = delta / 1000;
    this.roundTimeRemaining = Math.max(0, this.roundTimeRemaining - dt);

    this.runAI(dt);

    if (
      this.bombState === BombState.Planted ||
      this.bombState === BombState.Defusing
    ) {
      this.bombCountdown = Math.max(0, this.bombCountdown - dt);
      if (this.bombCountdown <= 0) {
        this.triggerBombExplosion('倒计时结束');
        return;
      }
    }

    this.refreshUnitMarkers();
    this.drawBombOverlay();
    this.checkVictory();
    this.updateHud();
  }

  private startNewRound(): void {
    this.roundEnded = false;
    this.initFullRound();
  }

  private startEndgameRound(): void {
    const scenario = ENDGAME_PLANT_RUSH;
    this.targetBombSite = scenario.targetBombSite;
    this.roundTimeRemaining = scenario.roundTimeRemainingSec;
    this.bombState = BombState.Idle;
    this.bombSite = null;
    this.plantProgress = 0;
    this.defuseProgress = 0;
    this.bombCountdown = 0;
    this.roundEnded = false;
    this.terrorists = cloneUnits(scenario.terrorists);
    this.counterTerrorists = cloneUnits(scenario.counterTerrorists);
    this.refreshUnitMarkers();
    this.drawBombOverlay();
    this.statusText.setText(`残局：${scenario.description}`);
    this.updateHud();
  }

  private getAIContext(): AIContext {
    const site = GAME_CONFIG.bombSites[this.targetBombSite];
    return {
      targetBombSite: this.targetBombSite,
      bombState: this.bombState,
      bombSite: this.bombSite,
      bombX: site.x,
      bombY: site.y,
      siteRadius: GAME_CONFIG.bombSiteRadius,
    };
  }

  /** 满局 5v5 单局重置 */
  private initFullRound(): void {
    const tSpawn = GAME_CONFIG.spawnPoints.terrorist;
    const ctSpawn = GAME_CONFIG.spawnPoints.counterTerrorist;
    this.roundTimeRemaining = GAME_CONFIG.roundDurationSec;
    this.bombState = BombState.Idle;
    this.bombSite = null;
    this.plantProgress = 0;
    this.defuseProgress = 0;
    this.bombCountdown = 0;
    this.roundEnded = false;

    this.terrorists = Array.from({ length: GAME_CONFIG.teamSize }, (_, i) =>
      createSpawnedUnit(Team.Terrorist, i, tSpawn.x, tSpawn.y),
    );
    this.counterTerrorists = Array.from({ length: GAME_CONFIG.teamSize }, (_, i) =>
      createSpawnedUnit(Team.CounterTerrorist, i, ctSpawn.x, ctSpawn.y),
    );

    this.targetBombSite = pickBombSiteForTerrorists(this.terrorists);

    this.refreshUnitMarkers();
    this.drawBombOverlay();
    this.statusText.setText(
      `${this.match.getRoundLabel()} 开始 · ${this.match.getScoreLine()} · T 目标 ${this.targetBombSite} 点（距匪徒最近）`,
    );
    this.updateHud();
  }

  private runAI(dt: number): void {
    const ctx = this.getAIContext();
    let anyPlanting = false;
    let anyDefusing = false;

    for (const u of this.terrorists) {
      const r = updateUnitAI(u, ctx, dt);
      if (r.planting) anyPlanting = true;
    }
    for (const u of this.counterTerrorists) {
      const r = updateUnitAI(u, ctx, dt);
      if (r.defusing) anyDefusing = true;
    }

    if (
      anyPlanting &&
      (this.bombState === BombState.Idle ||
        this.bombState === BombState.Planting)
    ) {
      this.bombState = BombState.Planting;
      this.bombSite = this.targetBombSite;
      this.plantProgress += dt;
      if (this.plantProgress >= GAME_CONFIG.plantDurationSec) {
        this.bombState = BombState.Planted;
        this.bombCountdown = GAME_CONFIG.bombTimerSec;
        this.plantProgress = GAME_CONFIG.plantDurationSec;
        this.statusText.setText('炸弹已安装，30s 倒计时开始');
      }
    } else if (this.bombState === BombState.Planting && !anyPlanting) {
      this.plantProgress = Math.max(0, this.plantProgress - dt * 1.5);
      if (this.plantProgress <= 0) {
        this.bombState = BombState.Idle;
        this.bombSite = null;
      }
    }

    if (
      anyDefusing &&
      (this.bombState === BombState.Planted ||
        this.bombState === BombState.Defusing)
    ) {
      this.bombState = BombState.Defusing;
      this.defuseProgress += dt;
      if (this.defuseProgress >= GAME_CONFIG.defuseDurationSec) {
        this.bombState = BombState.Defused;
        this.defuseProgress = GAME_CONFIG.defuseDurationSec;
        this.statusText.setText('警方拆弹成功');
        // 胜负由 update 末尾统一 checkVictory，避免重复计分
      }
    } else if (this.bombState === BombState.Defusing && !anyDefusing) {
      this.bombState = BombState.Planted;
      this.defuseProgress = Math.max(0, this.defuseProgress - dt * 2);
    }
  }

  private drawMap(): void {
    const { mapWidth, mapHeight } = GAME_CONFIG;
    const g = this.add.graphics();

    g.fillStyle(0x161b22, 1);
    g.fillRect(0, 0, mapWidth, mapHeight);

    g.lineStyle(2, 0x30363d, 0.6);
    g.lineBetween(mapWidth / 2, 60, mapWidth / 2, mapHeight - 60);

    const tSpawn = GAME_CONFIG.spawnPoints.terrorist;
    const ctSpawn = GAME_CONFIG.spawnPoints.counterTerrorist;

    g.fillStyle(0xf85149, 0.2);
    g.fillCircle(tSpawn.x, tSpawn.y, tSpawn.radius);
    g.fillStyle(0x58a6ff, 0.2);
    g.fillCircle(ctSpawn.x, ctSpawn.y, ctSpawn.radius);

    this.add
      .text(tSpawn.x, tSpawn.y - tSpawn.radius - 12, tSpawn.label, {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#f85149',
      })
      .setOrigin(0.5);

    this.add
      .text(ctSpawn.x, ctSpawn.y - ctSpawn.radius - 12, ctSpawn.label, {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#58a6ff',
      })
      .setOrigin(0.5);

    const siteA = GAME_CONFIG.bombSites.A;
    const siteB = GAME_CONFIG.bombSites.B;

    const siteRadius = GAME_CONFIG.bombSiteRadius;

    g.fillStyle(0x238636, 0.35);
    g.fillCircle(siteA.x, siteA.y, siteRadius);
    g.fillCircle(siteB.x, siteB.y, siteRadius);

    // 安装 / 拆弹范围描边
    g.lineStyle(2, 0x3fb950, 0.55);
    g.strokeCircle(siteA.x, siteA.y, siteRadius);
    g.strokeCircle(siteB.x, siteB.y, siteRadius);

    this.add
      .text(siteA.x, siteA.y - 72, '炸弹点 A', {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#3fb950',
      })
      .setOrigin(0.5);

    this.add
      .text(siteB.x, siteB.y - 72, '炸弹点 B', {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#3fb950',
      })
      .setOrigin(0.5);
  }

  private drawBombOverlay(): void {
    this.mapOverlay.clear();

    if (this.bombState !== BombState.Planted && this.bombState !== BombState.Defusing) {
      return;
    }

    const { mapWidth, mapHeight } = GAME_CONFIG;

    // 全图爆炸范围示意
    if (GAME_CONFIG.bomb.explosionFullMap) {
      this.mapOverlay.lineStyle(2, 0xf85149, 0.35);
      this.mapOverlay.strokeRect(4, 4, mapWidth - 8, mapHeight - 8);
    }

    const center = getBombExplosionCenter(this.bombSite);
    this.mapOverlay.lineStyle(2, 0xff7b72, 0.7);
    this.mapOverlay.strokeCircle(center.x, center.y, 12);
  }

  private refreshUnitMarkers(): void {
    this.unitMarkers.clear();

    for (const u of [...this.terrorists, ...this.counterTerrorists]) {
      const color = u.alive
        ? u.team === Team.Terrorist
          ? 0xf85149
          : 0x58a6ff
        : 0x484f58;
      this.unitMarkers.fillStyle(color, u.alive ? 1 : 0.5);
      this.unitMarkers.fillCircle(u.x, u.y, u.alive ? 12 : 6);
      if (!u.alive) {
        this.unitMarkers.lineStyle(2, 0x484f58, 0.8);
        this.unitMarkers.lineBetween(u.x - 6, u.y - 6, u.x + 6, u.y + 6);
        this.unitMarkers.lineBetween(u.x + 6, u.y - 6, u.x - 6, u.y + 6);
      }
    }
  }

  private createHud(): void {
    this.hudText = this.add
      .text(16, 16, '', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#f0f6fc',
        backgroundColor: '#21262d',
        padding: { x: 10, y: 6 },
      })
      .setScrollFactor(0)
      .setDepth(100);

    this.statusText = this.add
      .text(GAME_CONFIG.mapWidth / 2, 16, '', {
        fontFamily: 'monospace',
        fontSize: '13px',
        color: '#8b949e',
        backgroundColor: '#21262d',
        padding: { x: 10, y: 6 },
        align: 'center',
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(100);
  }

  private createDebugControls(): void {
    const buttons: Array<{ label: string; action: () => void }> = [
      { label: 'T 安装炸弹', action: () => this.simulatePlant() },
      { label: '炸弹爆炸', action: () => this.simulateExplode() },
      { label: 'CT 拆弹', action: () => this.simulateDefuse() },
      { label: '歼灭警方', action: () => this.eliminateTeam(Team.CounterTerrorist) },
      { label: '歼灭匪徒', action: () => this.eliminateTeam(Team.Terrorist) },
      { label: '满局 5v5', action: () => this.restartFullRound() },
      { label: '残局重置', action: () => this.restartEndgame() },
      { label: '返回菜单', action: () => this.scene.start('MenuScene') },
    ];

    const w = 124;
    const h = 28;
    const gap = 4;
    const margin = 8;
    const panelX = GAME_CONFIG.mapWidth - w - margin;
    let panelY = GAME_CONFIG.mapHeight - margin;

    for (const btn of buttons) {
      panelY -= h;
      const zone = this.add
        .zone(panelX, panelY, w, h)
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(200)
        .setInteractive({ useHandCursor: true });

      this.add
        .rectangle(panelX, panelY, w, h, 0x30363d, 0.92)
        .setOrigin(0, 0)
        .setScrollFactor(0)
        .setDepth(199);

      this.add
        .text(panelX + 8, panelY + 7, btn.label, {
          fontFamily: 'monospace',
          fontSize: '11px',
          color: '#c9d1d9',
        })
        .setScrollFactor(0)
        .setDepth(201);

      zone.on('pointerdown', () => {
        btn.action();
      });

      panelY -= gap;
    }
  }

  private restartEndgame(): void {
    this.match = new MatchState();
    this.startEndgameRound();
  }

  private restartFullRound(): void {
    this.match = new MatchState();
    this.startNewRound();
  }

  private isBombArmed(): boolean {
    return (
      this.bombState === BombState.Planted ||
      this.bombState === BombState.Defusing
    );
  }

  private simulatePlant(): void {
    if (this.roundEnded) return;
    this.bombState = BombState.Planted;
    this.bombSite = this.targetBombSite;
    this.plantProgress = GAME_CONFIG.plantDurationSec;
    this.bombCountdown = GAME_CONFIG.bombTimerSec;
    this.statusText.setText(`炸弹已安装在 ${this.bombSite} 点`);
  }

  private simulateExplode(): void {
    if (this.roundEnded) return;
    if (!this.isBombArmed()) {
      this.statusText.setText('需先安装炸弹后才能爆炸（拆弹中也可引爆）');
      return;
    }
    this.triggerBombExplosion('手动模拟');
  }

  private triggerBombExplosion(source: string): void {
    if (this.roundEnded || this.bombState === BombState.Exploded) return;
    if (
      this.bombState !== BombState.Planted &&
      this.bombState !== BombState.Defusing
    ) {
      return;
    }

    const center = getBombExplosionCenter(this.bombSite);
    this.bombState = BombState.Exploded;
    this.bombCountdown = 0;

    applyBombExplosionDamage(
      this.terrorists,
      this.counterTerrorists,
      center.x,
      center.y,
    );
    this.refreshUnitMarkers();

    const flash = this.add.graphics().setDepth(50);
    flash.fillStyle(0xf85149, 0.55);
    flash.fillRect(0, 0, GAME_CONFIG.mapWidth, GAME_CONFIG.mapHeight);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 600,
      onComplete: () => flash.destroy(),
    });

    const rangeHint = GAME_CONFIG.bomb.explosionFullMap ? '全图范围' : '范围杀伤';
    this.statusText.setText(`${source}：爆炸（${rangeHint}），双方全灭`);
    this.checkVictory();
    this.updateHud();
  }

  private simulateDefuse(): void {
    if (this.roundEnded) return;
    if (!this.isBombArmed()) {
      this.statusText.setText('当前没有已安装的炸弹');
      return;
    }
    this.bombState = BombState.Defused;
    this.statusText.setText('警方拆弹成功');
    this.checkVictory();
  }

  private eliminateTeam(team: Team): void {
    if (this.roundEnded) return;

    const units =
      team === Team.Terrorist ? this.terrorists : this.counterTerrorists;

    if (units.length === 0) {
      this.statusText.setText('当前场景无该阵营单位');
      return;
    }

    const before = units.filter((u) => u.alive).length;
    units.forEach((u) => (u.alive = false));
    const after = units.filter((u) => u.alive).length;

    this.refreshUnitMarkers();
    this.statusText.setText(
      team === Team.Terrorist
        ? `匪徒已歼灭 ${before}→${after}`
        : `警方已歼灭 ${before}→${after}`,
    );
    this.updateHud();
    this.checkVictory();

    if (!this.roundEnded && team === Team.Terrorist) {
      const aliveT = this.terrorists.filter((u) => u.alive).length;
      if (
        aliveT === 0 &&
        (this.bombState === BombState.Planted ||
          this.bombState === BombState.Defusing)
      ) {
        this.statusText.setText(
          '匪徒全灭，炸弹已装 — 本局继续，警方需拆弹或等爆炸',
        );
      }
    }
  }

  private getSnapshot(): RoundSnapshot {
    return {
      roundTimeRemainingSec: this.roundTimeRemaining,
      terrorists: this.terrorists,
      counterTerrorists: this.counterTerrorists,
      bombState: this.bombState,
      bombSite: this.bombSite,
      plantProgressSec: this.plantProgress,
      defuseProgressSec: this.defuseProgress,
      bombCountdownSec: this.bombCountdown,
    };
  }

  private checkVictory(): void {
    if (this.roundEnded) return;

    const result = VictorySystem.evaluate(this.getSnapshot());
    if (!result || !result.winner) return;

    this.roundEnded = true;
    const winnerLabel =
      result.winner === Team.Terrorist ? '匪徒' : '警方';
    this.match.recordRoundWin(result.winner);

    this.statusText.setText(
      `本局 ${winnerLabel} 胜 · ${result.message} · ${this.match.getScoreLine()}`,
    );

    if (this.match.isComplete()) {
      const matchWinner = this.match.getWinnerLabel();
      this.time.delayedCall(800, () => {
        this.statusText.setText(
          `比赛结束！${matchWinner} 获胜 ${this.match.tWins} : ${this.match.ctWins}`,
        );
      });
      this.time.delayedCall(3500, () => {
        this.scene.start('MenuScene');
      });
      return;
    }

    if (this.match.canPlayNextRound()) {
      this.match.advanceRound();
      this.time.delayedCall(2500, () => {
        this.startNewRound();
      });
    } else {
      this.time.delayedCall(3500, () => {
        this.scene.start('MenuScene');
      });
    }
  }

  private updateHud(): void {
    const aliveT = this.terrorists.filter((u) => u.alive).length;
    const aliveCT = this.counterTerrorists.filter((u) => u.alive).length;
    const totalT = this.terrorists.length;
    const totalCT = this.counterTerrorists.length;

    const bombLine =
      this.bombState === BombState.Planted || this.bombState === BombState.Defusing
        ? this.bombState === BombState.Defusing
          ? `拆弹中 ${this.defuseProgress.toFixed(1)}/${GAME_CONFIG.defuseDurationSec}s · 炸弹 ${this.bombCountdown.toFixed(1)}s`
          : `炸弹 ${this.bombSite} · ${this.bombCountdown.toFixed(1)}s`
        : this.bombState === BombState.Planting
          ? `安装中 ${this.plantProgress.toFixed(1)}/${GAME_CONFIG.plantDurationSec}s`
          : `炸弹：${this.bombState}`;

    const explosionLine = GAME_CONFIG.bomb.explosionFullMap
      ? '爆炸范围：全图'
      : `爆炸范围：${GAME_CONFIG.bomb.explosionRadius}px`;

    this.hudText.setText(
      [
        `${this.match.getRoundLabel()} · ${this.match.getScoreLine()}`,
        `回合 ${this.roundTimeRemaining.toFixed(1)}s · 目标 ${this.targetBombSite} 点`,
        `T ${aliveT}/${totalT}  CT ${aliveCT}/${totalCT}`,
        bombLine,
        explosionLine,
      ].join('\n'),
    );
  }
}

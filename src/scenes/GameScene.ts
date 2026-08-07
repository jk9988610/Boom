import Phaser from 'phaser';
import { GAME_CONFIG } from '@/config/gameConfig';
import { killAllUnits } from '@/systems/BombSystem';
import { VictorySystem } from '@/systems/VictorySystem';
import {
  BombState,
  RoundSnapshot,
  Team,
  UnitState,
} from '@/types/game';

/**
 * 对局场景 — 观战模式（玩家不操作单位，仅观看 AI 对战）
 * 调试按钮仅用于原型阶段验证规则。
 */
export class GameScene extends Phaser.Scene {
  private roundTimeRemaining: number = GAME_CONFIG.roundDurationSec;
  private bombState = BombState.Idle;
  private bombSite: 'A' | 'B' | null = null;
  private plantProgress = 0;
  private defuseProgress = 0;
  private bombCountdown = 0;

  private terrorists: UnitState[] = [];
  private counterTerrorists: UnitState[] = [];

  private unitMarkers!: Phaser.GameObjects.Graphics;
  private hudText!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;
  private roundEnded = false;

  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void {
    this.initUnits();
    this.drawMap();
    this.unitMarkers = this.add.graphics();
    this.refreshUnitMarkers();
    this.createHud();
    this.createDebugControls();
  }

  update(_time: number, delta: number): void {
    if (this.roundEnded) return;

    const dt = delta / 1000;
    this.roundTimeRemaining = Math.max(0, this.roundTimeRemaining - dt);

    if (this.bombState === BombState.Planted) {
      this.bombCountdown = Math.max(0, this.bombCountdown - dt);
      if (this.bombCountdown <= 0) {
        this.triggerBombExplosion('倒计时结束');
        return;
      }
    }

    this.checkVictory();
    this.updateHud();
  }

  private initUnits(): void {
    const { mapWidth, mapHeight, teamSize } = GAME_CONFIG;

    this.terrorists = Array.from({ length: teamSize }, (_, i) => ({
      id: `t-${i}`,
      team: Team.Terrorist,
      x: 140 + i * 44,
      y: mapHeight * 0.35 + (i % 2) * 70,
      alive: true,
    }));

    this.counterTerrorists = Array.from({ length: teamSize }, (_, i) => ({
      id: `ct-${i}`,
      team: Team.CounterTerrorist,
      x: mapWidth - 140 - i * 44,
      y: mapHeight * 0.35 + (i % 2) * 70,
      alive: true,
    }));
  }

  private drawMap(): void {
    const { mapWidth, mapHeight } = GAME_CONFIG;
    const g = this.add.graphics();

    g.fillStyle(0x161b22, 1);
    g.fillRect(0, 0, mapWidth, mapHeight);

    // 中线分隔（固定单图视觉参考）
    g.lineStyle(2, 0x30363d, 0.6);
    g.lineBetween(mapWidth / 2, 80, mapWidth / 2, mapHeight - 80);

    const siteA = GAME_CONFIG.bombSites.A;
    const siteB = GAME_CONFIG.bombSites.B;

    g.fillStyle(0x238636, 0.35);
    g.fillCircle(siteA.x, siteA.y, 56);
    g.fillCircle(siteB.x, siteB.y, 56);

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

    this.add
      .text(mapWidth / 2, mapHeight - 28, '1280 × 720 固定横屏地图', {
        fontFamily: 'monospace',
        fontSize: '12px',
        color: '#484f58',
      })
      .setOrigin(0.5);
  }

  private refreshUnitMarkers(): void {
    this.unitMarkers.clear();

    for (const u of [...this.terrorists, ...this.counterTerrorists]) {
      if (!u.alive) continue;
      const color = u.team === Team.Terrorist ? 0xf85149 : 0x58a6ff;
      this.unitMarkers.fillStyle(color, 1);
      this.unitMarkers.fillCircle(u.x, u.y, 12);
    }
  }

  private createHud(): void {
    const { width } = this.scale;

    this.hudText = this.add
      .text(16, 16, '', {
        fontFamily: 'monospace',
        fontSize: '15px',
        color: '#f0f6fc',
        backgroundColor: '#21262d',
        padding: { x: 12, y: 8 },
      })
      .setScrollFactor(0)
      .setDepth(100);

    this.statusText = this.add
      .text(width / 2, 16, '观战模式 · 调试按钮验证规则', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#8b949e',
        backgroundColor: '#21262d',
        padding: { x: 12, y: 8 },
      })
      .setOrigin(0.5, 0)
      .setScrollFactor(0)
      .setDepth(100);
  }

  private createDebugControls(): void {
    const { height } = this.scale;
    const buttons: Array<{ label: string; action: () => void }> = [
      { label: 'T 安装炸弹', action: () => this.simulatePlant() },
      { label: '炸弹爆炸', action: () => this.simulateExplode() },
      { label: 'CT 拆弹', action: () => this.simulateDefuse() },
      { label: '歼灭警方', action: () => this.eliminateTeam(Team.CounterTerrorist) },
      { label: '歼灭匪徒', action: () => this.eliminateTeam(Team.Terrorist) },
      { label: '返回菜单', action: () => this.scene.start('MenuScene') },
    ];

    const startX = 16;
    const y = height - 48;

    buttons.forEach((btn, i) => {
      const x = startX + i * 128;
      const text = this.add
        .text(x, y, btn.label, {
          fontFamily: 'monospace',
          fontSize: '12px',
          color: '#c9d1d9',
          backgroundColor: '#30363d',
          padding: { x: 6, y: 5 },
        })
        .setScrollFactor(0)
        .setDepth(101)
        .setInteractive({ useHandCursor: true });

      text.on('pointerdown', btn.action);
    });
  }

  private simulatePlant(): void {
    if (this.roundEnded) return;
    this.bombState = BombState.Planted;
    this.bombSite = 'A';
    this.plantProgress = GAME_CONFIG.plantDurationSec;
    this.bombCountdown = GAME_CONFIG.bombTimerSec;
    this.statusText.setText('炸弹已安装在 A 点，30s 倒计时开始');
  }

  private simulateExplode(): void {
    if (this.roundEnded) return;
    if (this.bombState !== BombState.Planted) {
      this.statusText.setText('需先安装炸弹后才能爆炸');
      return;
    }
    this.triggerBombExplosion('手动模拟');
  }

  private triggerBombExplosion(source: string): void {
    if (this.roundEnded || this.bombState === BombState.Exploded) return;

    this.bombState = BombState.Exploded;
    this.bombCountdown = 0;
    killAllUnits(this.terrorists, this.counterTerrorists);
    this.refreshUnitMarkers();

    // 爆炸闪光
    const flash = this.add.graphics();
    flash.fillStyle(0xf85149, 0.55);
    flash.fillRect(0, 0, GAME_CONFIG.mapWidth, GAME_CONFIG.mapHeight);
    flash.setDepth(50);
    this.tweens.add({
      targets: flash,
      alpha: 0,
      duration: 600,
      onComplete: () => flash.destroy(),
    });

    this.statusText.setText(`${source}：炸弹爆炸，双方全灭`);
    this.checkVictory();
    this.updateHud();
  }

  private simulateDefuse(): void {
    if (this.roundEnded) return;
    if (this.bombState !== BombState.Planted) {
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
    units.forEach((u) => (u.alive = false));
    this.refreshUnitMarkers();
    this.statusText.setText(
      team === Team.Terrorist ? '匪徒全灭' : '警方全灭',
    );
    this.checkVictory();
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
    const result = VictorySystem.evaluate(this.getSnapshot());
    if (!result) return;

    this.roundEnded = true;
    const winnerLabel =
      result.winner === Team.Terrorist ? '匪徒' : '警方';
    this.statusText.setText(`${result.message}（${winnerLabel}）`);

    this.time.delayedCall(2500, () => {
      this.scene.start('MenuScene');
    });
  }

  private updateHud(): void {
    const aliveT = this.terrorists.filter((u) => u.alive).length;
    const aliveCT = this.counterTerrorists.filter((u) => u.alive).length;

    const bombLine =
      this.bombState === BombState.Planted
        ? `炸弹 ${this.bombSite} · ${this.bombCountdown.toFixed(1)}s`
        : `炸弹：${this.bombState}`;

    this.hudText.setText(
      [
        `观战 · 回合 ${this.roundTimeRemaining.toFixed(1)}s`,
        `T ${aliveT}/${GAME_CONFIG.teamSize}  CT ${aliveCT}/${GAME_CONFIG.teamSize}`,
        bombLine,
      ].join('\n'),
    );
  }
}

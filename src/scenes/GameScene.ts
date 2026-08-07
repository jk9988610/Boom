import Phaser from 'phaser';
import { GAME_CONFIG } from '@/config/gameConfig';
import { VictorySystem } from '@/systems/VictorySystem';
import {
  BombState,
  RoundSnapshot,
  Team,
  UnitState,
} from '@/types/game';

/**
 * 游戏主场景 — 当前为规则验证原型
 * 后续：地图、单位实体、AI、射击、装弹/拆弹交互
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

  private hudText!: Phaser.GameObjects.Text;
  private statusText!: Phaser.GameObjects.Text;
  private roundEnded = false;

  constructor() {
    super({ key: 'GameScene' });
  }

  create(): void {
    this.initUnits();
    this.drawMapPlaceholder();
    this.createHud();
    this.createDebugControls();
  }

  update(_time: number, delta: number): void {
    if (this.roundEnded) return;

    const dt = delta / 1000;
    this.roundTimeRemaining = Math.max(0, this.roundTimeRemaining - dt);

    if (this.bombState === BombState.Planted) {
      this.bombCountdown = Math.max(0, this.bombCountdown - dt);
    }

    this.checkVictory();
    this.updateHud();
  }

  private initUnits(): void {
    this.terrorists = Array.from({ length: GAME_CONFIG.teamSize }, (_, i) => ({
      id: `t-${i}`,
      team: Team.Terrorist,
      x: 200 + i * 40,
      y: 300,
      alive: true,
    }));

    this.counterTerrorists = Array.from(
      { length: GAME_CONFIG.teamSize },
      (_, i) => ({
        id: `ct-${i}`,
        team: Team.CounterTerrorist,
        x: 200 + i * 40,
        y: 900,
        alive: true,
      }),
    );
  }

  private drawMapPlaceholder(): void {
    const g = this.add.graphics();

    // 地面
    g.fillStyle(0x161b22, 1);
    g.fillRect(0, 0, GAME_CONFIG.mapWidth, GAME_CONFIG.mapHeight);

    // 炸弹点 A / B
    const siteA = GAME_CONFIG.bombSites.A;
    const siteB = GAME_CONFIG.bombSites.B;

    g.fillStyle(0x238636, 0.35);
    g.fillCircle(siteA.x, siteA.y, 80);
    g.fillCircle(siteB.x, siteB.y, 80);

    this.add
      .text(siteA.x, siteA.y - 100, '炸弹点 A', {
        fontFamily: 'monospace',
        fontSize: '18px',
        color: '#3fb950',
      })
      .setOrigin(0.5);

    this.add
      .text(siteB.x, siteB.y - 100, '炸弹点 B', {
        fontFamily: 'monospace',
        fontSize: '18px',
        color: '#3fb950',
      })
      .setOrigin(0.5);

    // 单位占位圆点
    for (const u of [...this.terrorists, ...this.counterTerrorists]) {
      const color = u.team === Team.Terrorist ? 0xf85149 : 0x58a6ff;
      g.fillStyle(color, 1);
      g.fillCircle(u.x, u.y, 14);
    }

    this.cameras.main.setBounds(0, 0, GAME_CONFIG.mapWidth, GAME_CONFIG.mapHeight);
    this.cameras.main.centerOn(
      GAME_CONFIG.mapWidth / 2,
      GAME_CONFIG.mapHeight / 2,
    );
  }

  private createHud(): void {
    const { width } = this.scale;

    this.hudText = this.add
      .text(16, 16, '', {
        fontFamily: 'monospace',
        fontSize: '16px',
        color: '#f0f6fc',
        backgroundColor: '#21262d',
        padding: { x: 12, y: 8 },
      })
      .setScrollFactor(0)
      .setDepth(100);

    this.statusText = this.add
      .text(width / 2, 16, '原型：用下方按钮模拟事件', {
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
    const y = height - 56;

    buttons.forEach((btn, i) => {
      const x = startX + i * 130;
      const text = this.add
        .text(x, y, btn.label, {
          fontFamily: 'monospace',
          fontSize: '13px',
          color: '#c9d1d9',
          backgroundColor: '#30363d',
          padding: { x: 8, y: 6 },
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
    this.statusText.setText('炸弹已安装在 A 点，倒计时开始');
  }

  private simulateExplode(): void {
    if (this.roundEnded) return;
    this.bombState = BombState.Exploded;
    this.statusText.setText('模拟：炸弹爆炸');
    this.checkVictory();
  }

  private simulateDefuse(): void {
    if (this.roundEnded) return;
    if (this.bombState !== BombState.Planted) {
      this.statusText.setText('当前没有已安装的炸弹');
      return;
    }
    this.bombState = BombState.Defused;
    this.statusText.setText('模拟：警方拆弹成功');
    this.checkVictory();
  }

  private eliminateTeam(team: Team): void {
    if (this.roundEnded) return;
    const units =
      team === Team.Terrorist ? this.terrorists : this.counterTerrorists;
    units.forEach((u) => (u.alive = false));
    this.statusText.setText(
      team === Team.Terrorist ? '模拟：匪徒全灭' : '模拟：警方全灭',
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
        `回合 ${this.roundTimeRemaining.toFixed(1)}s`,
        `T ${aliveT}/${GAME_CONFIG.teamSize}  CT ${aliveCT}/${GAME_CONFIG.teamSize}`,
        bombLine,
      ].join('\n'),
    );
  }
}

import Phaser from 'phaser';
import { GAME_CONFIG } from '@/config/gameConfig';

export class MenuScene extends Phaser.Scene {
  constructor() {
    super({ key: 'MenuScene' });
  }

  create(): void {
    const { width, height } = this.scale;

    this.add
      .text(width / 2, height * 0.28, 'BOOM', {
        fontFamily: 'monospace',
        fontSize: '72px',
        color: '#f0f6fc',
      })
      .setOrigin(0.5);

    this.add
      .text(width / 2, height * 0.38, '2D 爆破模式 · 5v5', {
        fontFamily: 'monospace',
        fontSize: '22px',
        color: '#8b949e',
      })
      .setOrigin(0.5);

    const hint = this.add
      .text(width / 2, height * 0.52, '点击任意处开始（原型）', {
        fontFamily: 'monospace',
        fontSize: '20px',
        color: '#58a6ff',
      })
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true });

    hint.on('pointerdown', () => {
      this.scene.start('GameScene');
    });

    this.add
      .text(
        width / 2,
        height * 0.72,
        `回合 ${GAME_CONFIG.roundDurationSec}s · 装弹 ${GAME_CONFIG.plantDurationSec}s · 爆炸 ${GAME_CONFIG.bombTimerSec}s`,
        {
          fontFamily: 'monospace',
          fontSize: '14px',
          color: '#484f58',
          align: 'center',
        },
      )
      .setOrigin(0.5);

    this.add
      .text(width / 2, height * 0.78, 'Phaser 3 + Capacitor · TypeScript', {
        fontFamily: 'monospace',
        fontSize: '14px',
        color: '#484f58',
      })
      .setOrigin(0.5);
  }
}

import Phaser from 'phaser';
import { GAME_CONFIG } from '@/config/gameConfig';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // 占位：后续加载精灵图、音效、地图瓦片
  }

  create(): void {
    this.add
      .text(GAME_CONFIG.mapWidth / 2, GAME_CONFIG.mapHeight / 2, '加载中…', {
        fontFamily: 'monospace',
        fontSize: '24px',
        color: '#8b949e',
      })
      .setOrigin(0.5);
    this.scene.start('MenuScene');
  }
}

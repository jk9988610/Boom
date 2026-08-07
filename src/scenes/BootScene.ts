import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    // 占位：后续加载精灵图、音效、地图瓦片
  }

  create(): void {
    this.scene.start('MenuScene');
  }
}

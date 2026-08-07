import Phaser from 'phaser';
import { GAME_CONFIG } from '@/config/gameConfig';
import { BootScene } from '@/scenes/BootScene';
import { MenuScene } from '@/scenes/MenuScene';
import { GameScene } from '@/scenes/GameScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#0d1117',
  scale: {
    /** 固定 1280×720 横屏逻辑尺寸，按屏幕等比缩放 */
    mode: Phaser.Scale.FIT,
    autoCenter: Phaser.Scale.CENTER_BOTH,
    width: GAME_CONFIG.mapWidth,
    height: GAME_CONFIG.mapHeight,
  },
  physics: {
    default: 'arcade',
    arcade: {
      gravity: { x: 0, y: 0 },
      debug: false,
    },
  },
  scene: [BootScene, MenuScene, GameScene],
};

export function createGame(): Phaser.Game {
  return new Phaser.Game(config);
}

import { GAME_CONFIG } from '@/config/gameConfig';
import { AIBehavior, Team, UnitState } from '@/types/game';

/** 残局：1 匪徒抢 A 点安装，2 警方从警家回防 */
export const ENDGAME_PLANT_RUSH = {
  id: 'plant_rush',
  description: '残局：1 匪徒抢点安装，2 警方回防 A',
  roundTimeRemainingSec: 60,
  targetBombSite: 'A' as const,
  terrorists: [
    {
      id: 't-0',
      team: Team.Terrorist,
      x: GAME_CONFIG.spawnPoints.terrorist.x + 40,
      y: GAME_CONFIG.spawnPoints.terrorist.y - 30,
      alive: true,
      speed: 105,
      behavior: AIBehavior.MoveToBombSite,
    },
  ],
  counterTerrorists: [
    {
      id: 'ct-0',
      team: Team.CounterTerrorist,
      x: GAME_CONFIG.spawnPoints.counterTerrorist.x - 50,
      y: GAME_CONFIG.spawnPoints.counterTerrorist.y - 50,
      alive: true,
      speed: 115,
      behavior: AIBehavior.MoveToBombSite,
    },
    {
      id: 'ct-1',
      team: Team.CounterTerrorist,
      x: GAME_CONFIG.spawnPoints.counterTerrorist.x - 50,
      y: GAME_CONFIG.spawnPoints.counterTerrorist.y + 50,
      alive: true,
      speed: 115,
      behavior: AIBehavior.MoveToBombSite,
    },
  ],
};

export type EndgameScenario = typeof ENDGAME_PLANT_RUSH;

export function cloneUnits(units: UnitState[]): UnitState[] {
  return units.map((u) => ({ ...u }));
}

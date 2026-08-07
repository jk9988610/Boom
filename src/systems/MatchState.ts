import { GAME_CONFIG } from '@/config/gameConfig';
import { Team } from '@/types/game';

/** 整场比赛状态：5 局 3 胜 */
export class MatchState {
  tWins = 0;
  ctWins = 0;
  /** 当前进行第几局（1-based） */
  roundIndex = 1;

  recordRoundWin(team: Team): void {
    if (team === Team.Terrorist) this.tWins += 1;
    else this.ctWins += 1;
  }

  /** 是否已有队伍达到胜局数（比赛结束） */
  isComplete(): boolean {
    return (
      this.tWins >= GAME_CONFIG.matchWinsRequired ||
      this.ctWins >= GAME_CONFIG.matchWinsRequired
    );
  }

  getWinner(): Team {
    return this.tWins >= this.ctWins ? Team.Terrorist : Team.CounterTerrorist;
  }

  getWinnerLabel(): string {
    return this.getWinner() === Team.Terrorist ? '匪徒' : '警方';
  }

  advanceRound(): void {
    this.roundIndex += 1;
  }

  /** 是否还能继续下一局（未达 3 胜且未满 5 局） */
  canPlayNextRound(): boolean {
    return (
      !this.isComplete() &&
      this.roundIndex < GAME_CONFIG.matchMaxRounds
    );
  }

  getScoreLine(): string {
    return `局分 匪 ${this.tWins} : ${this.ctWins} 警`;
  }

  getRoundLabel(): string {
    return `第 ${this.roundIndex}/${GAME_CONFIG.matchMaxRounds} 局`;
  }
}

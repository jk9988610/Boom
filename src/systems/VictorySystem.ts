import { GAME_CONFIG } from '@/config/gameConfig';
import {
  BombState,
  RoundEndReason,
  RoundResult,
  RoundSnapshot,
  Team,
} from '@/types/game';

/**
 * 胜利条件判定 — 双向歼灭 + 爆破模式规则
 *
 * 匪徒（T）胜利：
 *  1. 炸弹爆炸
 *  2. 歼灭所有警方（双向成立）
 *
 * 警方（CT）胜利：
 *  1. 成功拆除炸弹
 *  2. 歼灭所有匪徒（双向成立）
 *  3. 回合时间结束且炸弹尚未安装完成
 *
 * 待讨论（见 docs/GAME_DESIGN.md）：
 *  - 炸弹已安装后匪徒被全歼：是否 CT 自动胜，或仍需拆弹/等爆炸
 */
export class VictorySystem {
  static evaluate(snapshot: RoundSnapshot): RoundResult | null {
    const aliveT = snapshot.terrorists.filter((u) => u.alive).length;
    const aliveCT = snapshot.counterTerrorists.filter((u) => u.alive).length;

    // 炸弹已爆炸 → 匪徒胜
    if (snapshot.bombState === BombState.Exploded) {
      return VictorySystem.result(
        Team.Terrorist,
        RoundEndReason.BombExploded,
        '炸弹爆炸，匪徒胜利',
      );
    }

    // 炸弹已拆除 → 警方胜
    if (snapshot.bombState === BombState.Defused) {
      return VictorySystem.result(
        Team.CounterTerrorist,
        RoundEndReason.BombDefused,
        '炸弹已拆除，警方胜利',
      );
    }

    // 双向歼灭：警方全灭 → 匪徒胜（无论炸弹状态）
    if (aliveCT === 0 && snapshot.counterTerrorists.length > 0) {
      return VictorySystem.result(
        Team.Terrorist,
        RoundEndReason.CounterTerroristsEliminated,
        '警方被全歼，匪徒胜利',
      );
    }

    // 双向歼灭：匪徒全灭 → 警方胜（若炸弹未安装；已安装见设计文档待定规则）
    if (aliveT === 0 && snapshot.terrorists.length > 0) {
      if (snapshot.bombState === BombState.Planted) {
        // 默认：炸弹已装且匪徒全灭，警方仍需拆弹或等爆炸 — 本回合不结束
        return null;
      }
      return VictorySystem.result(
        Team.CounterTerrorist,
        RoundEndReason.TerroristsEliminated,
        '匪徒被全歼，警方胜利',
      );
    }

    // 炸弹倒计时归零
    if (
      snapshot.bombState === BombState.Planted &&
      snapshot.bombCountdownSec <= 0
    ) {
      return VictorySystem.result(
        Team.Terrorist,
        RoundEndReason.BombExploded,
        '炸弹爆炸，匪徒胜利',
      );
    }

    // 回合时间耗尽且炸弹未装好
    if (snapshot.roundTimeRemainingSec <= 0) {
      const bombNotActive =
        snapshot.bombState === BombState.Idle ||
        snapshot.bombState === BombState.Planting ||
        snapshot.bombState === BombState.Defusing;
      if (bombNotActive) {
        const plantComplete =
          snapshot.plantProgressSec >= GAME_CONFIG.plantDurationSec;
        if (!plantComplete) {
          return VictorySystem.result(
            Team.CounterTerrorist,
            RoundEndReason.TimeExpiredNoPlant,
            '时间耗尽，匪徒未能安装炸弹，警方胜利',
          );
        }
      }
    }

    return null;
  }

  private static result(
    winner: Team,
    reason: RoundEndReason,
    message: string,
  ): RoundResult {
    return { winner, reason, message };
  }
}

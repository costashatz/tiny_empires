import { TERRITORY_BY_ID } from '../data/mapData.js';
import { PHASES } from './gameState.js';

/**
 * Friendly, kid-appropriate AI controller with Empire Card set trading.
 */
export function chooseNextAIAction(game) {
  const player = game.currentPlayer;
  if (!player || !player.isAI || game.phase === PHASES.GAME_OVER) {
    return null;
  }

  if (game.pendingCaptureMove) {
    const { from, maxMove } = game.pendingCaptureMove;
    const fromThreatened = TERRITORY_BY_ID[from].neighbors.some(
      (n) => game.territories[n].owner !== player.id
    );
    const move = fromThreatened ? Math.max(1, Math.ceil(maxMove * 0.6)) : maxMove;
    return { type: 'capture_move', amount: move };
  }

  // Trade 3 Empire Cards for +4 bonus armies as soon as possible in Reinforce phase!
  if (game.phase === PHASES.REINFORCE && game.findTradeableCardSet(player.id)) {
    return { type: 'trade_cards' };
  }

  if (game.phase === PHASES.REINFORCE && game.reinforcementsLeft > 0) {
    const owned = game.getOwnedTerritories(player.id);
    const borders = owned.filter((id) =>
      TERRITORY_BY_ID[id].neighbors.some((n) => game.territories[n].owner !== player.id)
    );
    const candidates = borders.length > 0 ? borders : owned;

    let bestId = candidates[0];
    let bestScore = -Infinity;
    for (const id of candidates) {
      const myArmies = game.territories[id].armies;
      const enemies = TERRITORY_BY_ID[id].neighbors.filter(
        (n) => game.territories[n].owner !== player.id
      );
      const weakestEnemy = Math.min(...enemies.map((n) => game.territories[n].armies), 99);
      const score = (myArmies - weakestEnemy) * 0.5 + (6 - weakestEnemy) + Math.random() * 1.5;
      if (score > bestScore) {
        bestScore = score;
        bestId = id;
      }
    }
    return { type: 'reinforce', territoryId: bestId };
  }

  if (game.phase === PHASES.ATTACK) {
    let bestAttack = null;
    let bestAdvantage = 0.5;

    for (const fromId of game.getOwnedTerritories(player.id)) {
      const fromArmies = game.territories[fromId].armies;
      if (fromArmies < 3) continue;

      for (const toId of game.getValidAttackTargets(fromId)) {
        const defArmies = game.territories[toId].armies;
        const advantage = fromArmies - defArmies + (fromArmies >= 5 ? 0.5 : 0);
        if (advantage >= 1 && advantage + Math.random() * 0.6 > bestAdvantage) {
          bestAdvantage = advantage + Math.random() * 0.6;
          bestAttack = { fromId, toId };
        }
      }
    }

    if (bestAttack) {
      return { type: 'attack', fromId: bestAttack.fromId, toId: bestAttack.toId };
    }
    return { type: 'advance_phase' };
  }

  if (game.phase === PHASES.FORTIFY && game.fortifyMovesCount < 6) {
    const owned = game.getOwnedTerritories(player.id);
    const interior = owned.filter(
      (id) =>
        game.territories[id].armies >= 2 &&
        TERRITORY_BY_ID[id].neighbors.every((n) => game.territories[n].owner === player.id)
    );

    for (const fromId of interior) {
      const reachable = game.getValidFortifyTargets(fromId);
      const borderTarget = reachable.find((id) =>
        TERRITORY_BY_ID[id].neighbors.some((n) => game.territories[n].owner !== player.id)
      );
      if (borderTarget) {
        return {
          type: 'fortify',
          fromId,
          toId: borderTarget,
          amount: game.territories[fromId].armies - 1,
        };
      }
    }
    return { type: 'advance_phase' };
  }

  return { type: 'advance_phase' };
}

import {
  PLATES,
  TERRITORIES,
  TERRITORY_BY_ID,
  PLAYER_PRESETS,
  CARD_SET_BONUS,
} from '../data/mapData.js';
import { t, getTerritoryName, getPlateName, getCivText } from '../i18n.js';

export const PHASES = {
  REINFORCE: 'reinforce',
  ATTACK: 'attack',
  FORTIFY: 'fortify',
  GAME_OVER: 'game_over',
};

export const VICTORY_MODES = {
  QUICK: 'quick',
  DOMINATION: 'domination',
};

export const QUICK_TARGET = 12;
export const MAX_HAND_SIZE = 5;

/**
 * Combat Dice Rule:
 * - Attacker rolls at most 3 Red dice (always leaving 1 army behind: min(3, atkArmies - 1)).
 * - Defender always rolls ONE LESS than the attacker (3->2, 2->1), except when attacked with 1 die
 *   (1->1), and never more than the defending armies present.
 * - Compare the highest pairs (at most the top 2 attacker dice); ties go to the Defender.
 */
export function getCombatDiceCounts(atkArmies, defArmies) {
  const atkDiceCount = Math.max(0, Math.min(3, atkArmies - 1));
  const defDiceCap = Math.max(1, atkDiceCount - 1);
  const defDiceCount = Math.max(0, Math.min(defArmies, defDiceCap));
  return { atkDiceCount, defDiceCount };
}

function createShuffledDeck() {
  // Balanced 18-card Empire Deck (6 Soldier, 6 Ship, 6 Monument)
  const deck = [
    ...Array(6).fill('soldier'),
    ...Array(6).fill('ship'),
    ...Array(6).fill('monument'),
  ];
  for (let i = deck.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [deck[i], deck[j]] = [deck[j], deck[i]];
  }
  return deck;
}

export class GameState {
  constructor() {
    this.players = [];
    this.territories = {};
    this.currentPlayerIndex = 0;
    this.phase = PHASES.REINFORCE;
    this.turnNumber = 1;
    this.reinforcementsLeft = 0;
    this.victoryMode = VICTORY_MODES.QUICK;
    this.winnerId = null;

    // 3-Symbol Empire Cards deck
    this.cardDeck = [];
    this.cardDiscard = [];
    this.capturedThisTurn = false;

    // Interaction state
    this.selectedFrom = null;
    this.selectedTo = null;
    this.pendingCaptureMove = null;
    this.fortifyMovesCount = 0;
    this.lastCombatResult = null;
    this.undoStack = [];
    this.logs = [];
  }

  startNewGame(playerConfigs = null, victoryMode = VICTORY_MODES.QUICK) {
    const configs = playerConfigs || PLAYER_PRESETS;
    this.players = configs.map((c, idx) => ({
      id: idx,
      civId: c.civId || PLAYER_PRESETS[idx % PLAYER_PRESETS.length].civId,
      name: c.name,
      color: c.color,
      hex: c.hex,
      isAI: Boolean(c.isAI),
      eliminated: false,
      cards: [],
    }));

    this.victoryMode = victoryMode;
    this.currentPlayerIndex = 0;
    this.turnNumber = 1;
    this.winnerId = null;
    this.cardDeck = createShuffledDeck();
    this.cardDiscard = [];
    this.capturedThisTurn = false;

    this.selectedFrom = null;
    this.selectedTo = null;
    this.pendingCaptureMove = null;
    this.fortifyMovesCount = 0;
    this.lastCombatResult = null;
    this.undoStack = [];
    this.logs = [];

    const ids = TERRITORIES.map((tr) => tr.id);
    for (let i = ids.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [ids[i], ids[j]] = [ids[j], ids[i]];
    }

    this.territories = {};
    ids.forEach((id, i) => {
      const owner = i % this.players.length;
      this.territories[id] = { owner, armies: 2 };
    });

    for (const player of this.players) {
      const owned = this.getOwnedTerritories(player.id);
      for (let k = 0; k < 3; k++) {
        const pick = owned[Math.floor(Math.random() * owned.length)];
        this.territories[pick].armies += 1;
      }
    }

    this.addLog(t().logStart(this.getVictoryGoalText()));
    this.beginTurn();
  }

  get currentPlayer() {
    return this.players[this.currentPlayerIndex];
  }

  getPlayerDisplayName(player) {
    return getCivText(player.civId).name;
  }

  getVictoryGoalText() {
    return this.victoryMode === VICTORY_MODES.QUICK ? t().goalQuick : t().goalDomination;
  }

  addLog(msg) {
    this.logs.unshift(msg);
    if (this.logs.length > 30) this.logs.pop();
  }

  getOwnedTerritories(playerId) {
    return Object.entries(this.territories)
      .filter(([, state]) => state.owner === playerId)
      .map(([id]) => id);
  }

  getTotalArmies(playerId) {
    return Object.values(this.territories)
      .filter((s) => s.owner === playerId)
      .reduce((sum, s) => sum + s.armies, 0);
  }

  getOwnedContinents(playerId) {
    return PLATES.filter((plate) => {
      const plateTerrs = TERRITORIES.filter((tr) => tr.continent === plate.id);
      return plateTerrs.every((tr) => this.territories[tr.id].owner === playerId);
    });
  }

  calculateReinforcements(playerId) {
    const ownedCount = this.getOwnedTerritories(playerId).length;
    const base = Math.max(2, Math.floor(ownedCount / 3));
    const continents = this.getOwnedContinents(playerId);
    const bonus = continents.reduce((sum, c) => sum + c.bonus, 0);
    return { total: base + bonus, base, bonus, continents };
  }

  /**
   * Check whether a player holds a valid 3-card set:
   * either 3 of the SAME symbol OR 1 of EACH (soldier + ship + monument).
   * Returns array of 3 card indices in player.cards, or null.
   */
  findTradeableCardSet(playerId) {
    const p = this.players[playerId];
    if (!p || p.cards.length < 3) return null;

    // 1. Check 3 of a kind
    for (const sym of ['soldier', 'ship', 'monument']) {
      const idxs = [];
      p.cards.forEach((c, idx) => {
        if (c === sym && idxs.length < 3) idxs.push(idx);
      });
      if (idxs.length === 3) return idxs;
    }

    // 2. Check 1 of each
    const sIdx = p.cards.indexOf('soldier');
    const hIdx = p.cards.indexOf('ship');
    const mIdx = p.cards.indexOf('monument');
    if (sIdx !== -1 && hIdx !== -1 && mIdx !== -1) {
      return [sIdx, hIdx, mIdx];
    }

    return null;
  }

  pushUndoSnapshot() {
    if (!this.currentPlayer || this.currentPlayer.isAI) return;
    const terrCopy = {};
    for (const [id, st] of Object.entries(this.territories)) {
      terrCopy[id] = { owner: st.owner, armies: st.armies };
    }
    this.undoStack.push({
      phase: this.phase,
      reinforcementsLeft: this.reinforcementsLeft,
      fortifyMovesCount: this.fortifyMovesCount,
      territories: terrCopy,
      playerCards: [...this.currentPlayer.cards],
      cardDiscard: [...this.cardDiscard],
    });
    if (this.undoStack.length > 40) this.undoStack.shift();
  }

  clearUndoStack() {
    this.undoStack = [];
  }

  canUndo() {
    return (
      this.undoStack.length > 0 &&
      this.phase !== PHASES.GAME_OVER &&
      !this.currentPlayer?.isAI &&
      !this.pendingCaptureMove
    );
  }

  undo() {
    if (!this.canUndo()) return false;
    const snap = this.undoStack.pop();
    this.phase = snap.phase;
    this.reinforcementsLeft = snap.reinforcementsLeft;
    this.fortifyMovesCount = snap.fortifyMovesCount;
    this.territories = snap.territories;
    this.currentPlayer.cards = snap.playerCards;
    this.cardDiscard = snap.cardDiscard;
    this.selectedFrom = null;
    this.selectedTo = null;
    this.addLog(t().logUndo(this.getPlayerDisplayName(this.currentPlayer)));
    return true;
  }

  /**
   * Trade 3 Empire Cards during Reinforce phase for +4 bonus armies!
   */
  tradeCardSet(playerId = this.currentPlayer.id) {
    if (this.phase !== PHASES.REINFORCE || playerId !== this.currentPlayer.id) return false;
    const idxs = this.findTradeableCardSet(playerId);
    if (!idxs) return false;

    this.pushUndoSnapshot();
    const p = this.players[playerId];
    const sorted = [...idxs].sort((a, b) => b - a);
    for (const idx of sorted) {
      const [removed] = p.cards.splice(idx, 1);
      this.cardDiscard.push(removed);
    }

    this.reinforcementsLeft += CARD_SET_BONUS;
    this.addLog(t().logCardTraded(this.getPlayerDisplayName(p)));
    return true;
  }

  drawEmpireCard(player) {
    if (player.cards.length >= MAX_HAND_SIZE) return null;
    if (this.cardDeck.length === 0) {
      if (this.cardDiscard.length === 0) {
        this.cardDeck = createShuffledDeck();
      } else {
        this.cardDeck = [...this.cardDiscard];
        this.cardDiscard = [];
        for (let i = this.cardDeck.length - 1; i > 0; i--) {
          const j = Math.floor(Math.random() * (i + 1));
          [this.cardDeck[i], this.cardDeck[j]] = [this.cardDeck[j], this.cardDeck[i]];
        }
      }
    }
    const card = this.cardDeck.pop();
    if (!card) return null;
    player.cards.push(card);
    const str = t();
    const cardLabel =
      card === 'soldier' ? str.cardSoldier : card === 'ship' ? str.cardShip : str.cardMonument;
    this.addLog(str.logCardDrawn(this.getPlayerDisplayName(player), cardLabel));
    return card;
  }

  beginTurn() {
    this.phase = PHASES.REINFORCE;
    this.selectedFrom = null;
    this.selectedTo = null;
    this.pendingCaptureMove = null;
    this.fortifyMovesCount = 0;
    this.capturedThisTurn = false;
    this.lastCombatResult = null;
    this.undoStack = [];

    const p = this.currentPlayer;
    const { total, continents } = this.calculateReinforcements(p.id);
    this.reinforcementsLeft = total;

    const bonusStr =
      continents.length > 0
        ? ` (${continents.map((c) => `${getPlateName(c.id)} +${c.bonus}`).join(', ')})`
        : '';
    this.addLog(t().logTurn(this.getPlayerDisplayName(p), total, bonusStr));
  }

  placeReinforcement(territoryId, count = 1) {
    if (this.phase !== PHASES.REINFORCE) return false;
    if (this.reinforcementsLeft <= 0) return false;
    const tr = this.territories[territoryId];
    if (!tr || tr.owner !== this.currentPlayer.id) return false;

    this.pushUndoSnapshot();
    const add = Math.min(count, this.reinforcementsLeft);
    tr.armies += add;
    this.reinforcementsLeft -= add;

    if (this.reinforcementsLeft === 0) {
      this.phase = PHASES.ATTACK;
      this.addLog(t().logFinishReinforce(this.getPlayerDisplayName(this.currentPlayer)));
    }
    return true;
  }

  canAttackFrom(territoryId) {
    const tr = this.territories[territoryId];
    if (!tr || tr.owner !== this.currentPlayer.id || tr.armies < 2) return false;
    const meta = TERRITORY_BY_ID[territoryId];
    return meta.neighbors.some((nId) => this.territories[nId].owner !== this.currentPlayer.id);
  }

  getValidAttackTargets(fromId) {
    if (!fromId || !this.canAttackFrom(fromId)) return [];
    const meta = TERRITORY_BY_ID[fromId];
    return meta.neighbors.filter((nId) => this.territories[nId].owner !== this.currentPlayer.id);
  }

  resolveAttackRoll(fromId, toId) {
    if (this.phase !== PHASES.ATTACK) return null;
    const atk = this.territories[fromId];
    const def = this.territories[toId];
    if (!atk || !def) return null;
    if (atk.owner !== this.currentPlayer.id || def.owner === this.currentPlayer.id) return null;
    if (atk.armies < 2) return null;
    if (!TERRITORY_BY_ID[fromId].neighbors.includes(toId)) return null;

    // Attacks are final — clear undo history as soon as dice roll!
    this.clearUndoStack();

    const { atkDiceCount, defDiceCount } = getCombatDiceCounts(atk.armies, def.armies);

    const roll = (n) =>
      Array.from({ length: n }, () => 1 + Math.floor(Math.random() * 6)).sort((a, b) => b - a);

    const atkDice = roll(atkDiceCount);
    const defDice = roll(defDiceCount);

    let atkLosses = 0;
    let defLosses = 0;
    const pairs = Math.min(atkDice.length, defDice.length);

    for (let i = 0; i < pairs; i++) {
      if (atkDice[i] > defDice[i]) {
        defLosses++;
      } else {
        atkLosses++;
      }
    }

    atk.armies -= atkLosses;
    def.armies -= defLosses;

    let captured = false;
    const defenderPlayer = this.players[def.owner];

    if (def.armies <= 0) {
      captured = true;
      this.capturedThisTurn = true;
      def.owner = atk.owner;
      def.armies = 0;

      if (this.getOwnedTerritories(defenderPlayer.id).length === 0) {
        defenderPlayer.eliminated = true;
        this.addLog(t().logEliminated(this.getPlayerDisplayName(defenderPlayer)));
      }

      const maxMove = atk.armies - 1;
      if (maxMove <= 1) {
        atk.armies -= 1;
        def.armies = 1;
        this.selectedFrom = null;
        this.selectedTo = null;
      } else {
        this.pendingCaptureMove = {
          from: fromId,
          to: toId,
          minMove: 1,
          maxMove,
        };
      }

      this.addLog(
        t().logCapture(
          this.getPlayerDisplayName(this.currentPlayer),
          getTerritoryName(toId),
          this.getPlayerDisplayName(defenderPlayer)
        )
      );
      this.checkVictory();
    } else {
      this.addLog(
        t().logBattle(
          getTerritoryName(fromId),
          atkDice.join(','),
          getTerritoryName(toId),
          defDice.join(','),
          atkLosses,
          defLosses
        )
      );
      if (atk.armies < 2) {
        this.selectedFrom = null;
        this.selectedTo = null;
      }
    }

    this.lastCombatResult = {
      fromId,
      toId,
      atkDice,
      defDice,
      atkLosses,
      defLosses,
      captured,
    };

    return this.lastCombatResult;
  }

  confirmCaptureMove(amount) {
    if (!this.pendingCaptureMove) return false;
    this.clearUndoStack();
    const { from, to, minMove, maxMove } = this.pendingCaptureMove;
    const move = Math.max(minMove, Math.min(maxMove, amount));
    this.territories[from].armies -= move;
    this.territories[to].armies += move;
    this.pendingCaptureMove = null;
    this.selectedFrom = null;
    this.selectedTo = null;
    return true;
  }

  getValidFortifyTargets(fromId) {
    const start = this.territories[fromId];
    if (!start || start.owner !== this.currentPlayer.id || start.armies < 2) return [];
    const visited = new Set([fromId]);
    const queue = [fromId];
    const targets = [];

    while (queue.length > 0) {
      const curr = queue.shift();
      for (const nId of TERRITORY_BY_ID[curr].neighbors) {
        if (!visited.has(nId) && this.territories[nId].owner === this.currentPlayer.id) {
          visited.add(nId);
          queue.push(nId);
          targets.push(nId);
        }
      }
    }
    return targets;
  }

  fortifyMove(fromId, toId, amount) {
    if (this.phase !== PHASES.FORTIFY) return false;
    const from = this.territories[fromId];
    const to = this.territories[toId];
    if (!from || !to) return false;
    if (from.owner !== this.currentPlayer.id || to.owner !== this.currentPlayer.id) return false;
    if (from.armies < 2) return false;
    if (!this.getValidFortifyTargets(fromId).includes(toId)) return false;

    this.pushUndoSnapshot();
    const maxMove = from.armies - 1;
    const move = Math.max(1, Math.min(maxMove, amount));
    from.armies -= move;
    to.armies += move;
    this.fortifyMovesCount += 1;
    this.selectedFrom = null;
    this.selectedTo = null;
    this.addLog(
      t().logFortify(
        this.getPlayerDisplayName(this.currentPlayer),
        move,
        getTerritoryName(fromId),
        getTerritoryName(toId)
      )
    );
    return true;
  }

  advancePhase() {
    if (this.phase === PHASES.GAME_OVER || this.pendingCaptureMove) return;
    this.selectedFrom = null;
    this.selectedTo = null;

    if (this.phase === PHASES.REINFORCE) {
      if (this.reinforcementsLeft > 0) return;
      this.phase = PHASES.ATTACK;
    } else if (this.phase === PHASES.ATTACK) {
      this.pushUndoSnapshot();
      this.phase = PHASES.FORTIFY;
    } else if (this.phase === PHASES.FORTIFY) {
      this.endTurn();
    }
  }

  endTurn() {
    if (this.phase === PHASES.GAME_OVER) return;

    // Award 1 Empire Card if this empire conquered at least 1 realm during its turn!
    if (this.capturedThisTurn) {
      this.drawEmpireCard(this.currentPlayer);
    }

    const prevIndex = this.currentPlayerIndex;
    let next = (this.currentPlayerIndex + 1) % this.players.length;
    let safety = 0;
    while (this.players[next].eliminated && safety < this.players.length) {
      next = (next + 1) % this.players.length;
      safety++;
    }

    if (next <= prevIndex) {
      this.turnNumber += 1;
    }
    this.currentPlayerIndex = next;
    this.beginTurn();
  }

  checkVictory() {
    const alive = this.players.filter((p) => !p.eliminated);
    if (alive.length === 1) {
      this.winnerId = alive[0].id;
      this.phase = PHASES.GAME_OVER;
      this.addLog(t().logWinWorld(this.getPlayerDisplayName(alive[0])));
      return true;
    }

    if (this.victoryMode === VICTORY_MODES.QUICK) {
      for (const p of alive) {
        if (this.getOwnedTerritories(p.id).length >= QUICK_TARGET) {
          this.winnerId = p.id;
          this.phase = PHASES.GAME_OVER;
          this.addLog(t().logWinQuick(this.getPlayerDisplayName(p), QUICK_TARGET));
          return true;
        }
      }
    }
    return false;
  }
}

import { CIVILIZATIONS, CIVILIZATION_LIST, PLAYER_PRESETS, TERRITORY_BY_ID } from '../data/mapData.js';
import { PHASES, getCombatDiceCounts } from '../game/gameState.js';
import { t, getTerritoryName, getPlateName, getCivText } from '../i18n.js';

export class HUD {
  constructor(callbacks) {
    this.cb = callbacks;

    this.el = {
      playHud: document.getElementById('play-hud'),
      actionHeadline: document.getElementById('action-headline'),
      headlineIcon: document.getElementById('headline-icon'),
      headlineTitle: document.getElementById('headline-title'),
      headlineSub: document.getElementById('headline-sub'),
      playerDot: document.getElementById('current-player-dot'),
      playerName: document.getElementById('current-player-name'),
      turnCounter: document.getElementById('turn-counter'),
      reinforceBadge: document.getElementById('reinforce-badge'),
      instructionText: document.getElementById('instruction-text'),
      btnUndo: document.getElementById('btn-undo'),
      btnNextPhase: document.getElementById('btn-next-phase'),
      phasePills: document.querySelectorAll('.phase-pill'),
      pillReinforce: document.getElementById('pill-reinforce'),
      pillAttack: document.getElementById('pill-attack'),
      pillFortify: document.getElementById('pill-fortify'),
      playersPanelTitle: document.getElementById('players-panel-title'),
      playersList: document.getElementById('players-list'),
      legendCivTitle: document.getElementById('legend-civ-title'),
      legendCivRow: document.getElementById('legend-civ-row'),
      logEntries: document.getElementById('log-entries'),

      // Cards tray
      cardsTrayTitle: document.getElementById('cards-tray-title'),
      cardsEarnedTag: document.getElementById('cards-earned-tag'),
      cardsHandRow: document.getElementById('cards-hand-row'),
      btnTradeCards: document.getElementById('btn-trade-cards'),

      territoryCard: document.getElementById('territory-card'),
      tcDot: document.getElementById('tc-continent-dot'),
      tcName: document.getElementById('tc-name'),
      tcContinent: document.getElementById('tc-continent'),
      tcEmpireLbl: document.getElementById('tc-empire-lbl'),
      tcArmiesLbl: document.getElementById('tc-armies-lbl'),
      tcOwner: document.getElementById('tc-owner'),
      tcArmies: document.getElementById('tc-armies'),

      combatPanel: document.getElementById('combat-panel'),
      combatFrom: document.getElementById('combat-from'),
      combatTo: document.getElementById('combat-to'),
      lblAttacker: document.getElementById('lbl-attacker'),
      lblDefender: document.getElementById('lbl-defender'),
      atkDiceDisplay: document.getElementById('atk-dice-display'),
      defDiceDisplay: document.getElementById('def-dice-display'),
      combatStatus: document.getElementById('combat-status'),
      btnRollAttack: document.getElementById('btn-roll-attack'),
      btnCancelCombat: document.getElementById('btn-cancel-combat'),

      movePanel: document.getElementById('move-panel'),
      moveTitle: document.getElementById('move-title'),
      moveSubtitle: document.getElementById('move-subtitle'),
      moveSlider: document.getElementById('move-slider'),
      moveValue: document.getElementById('move-value'),
      btnMoveMinus: document.getElementById('btn-move-minus'),
      btnMovePlus: document.getElementById('btn-move-plus'),
      btnConfirmMove: document.getElementById('btn-confirm-move'),
      btnCancelMove: document.getElementById('btn-cancel-move'),

      modalNewGame: document.getElementById('modal-new-game'),
      ngTitle: document.getElementById('ng-title'),
      ngNumLbl: document.getElementById('ng-num-lbl'),
      ngVicLbl: document.getElementById('ng-vic-lbl'),
      optVicQuick: document.getElementById('opt-vic-quick'),
      optVicDom: document.getElementById('opt-vic-dom'),
      selectPlayers: document.getElementById('select-players'),
      playerConfigList: document.getElementById('player-config-list'),
      selectVictory: document.getElementById('select-victory'),
      btnStartGame: document.getElementById('btn-start-game'),
      btnCloseNewGame: document.getElementById('btn-close-new-game'),

      modalVictory: document.getElementById('modal-victory'),
      victoryTitle: document.getElementById('victory-title'),
      victorySubtitle: document.getElementById('victory-subtitle'),
      btnVictoryNew: document.getElementById('btn-victory-new'),
    };

    this.pendingMoveContext = null;
    this.headlineFadeTimer = null;
    this.headlineHideTimer = null;
    this.bindEvents();
    this.applyStaticTranslations();
    this.renderPlayerConfigRows(4);
  }

  applyStaticTranslations() {
    const str = t();
    this.el.pillReinforce.textContent = str.phaseReinforce;
    this.el.pillAttack.textContent = str.phaseAttack;
    this.el.pillFortify.textContent = str.phaseFortify;
    this.el.btnUndo.textContent = str.btnUndo;
    this.el.btnUndo.title = str.btnUndoTitle;
    this.el.playersPanelTitle.textContent = str.empiresTitle;
    this.el.cardsTrayTitle.textContent = str.cardsTitle;
    this.el.cardsEarnedTag.textContent = str.cardsEarnedHint;
    this.el.btnTradeCards.textContent = str.btnTradeCards;
    this.el.tcEmpireLbl.textContent = str.empireLabel;
    this.el.tcArmiesLbl.textContent = str.armiesLabel;
    this.el.lblAttacker.textContent = str.attacker;
    this.el.lblDefender.textContent = str.defender;
    this.el.btnRollAttack.textContent = str.btnRollBattle;
    this.el.btnCancelCombat.textContent = str.btnCancel;
    this.el.btnConfirmMove.textContent = str.btnConfirmMove;
    this.el.btnCancelMove.textContent = str.btnCancel;

    this.el.ngTitle.textContent = str.newGameTitle;
    this.el.ngNumLbl.textContent = str.numEmpiresLabel;
    this.el.ngVicLbl.textContent = str.victoryLabel;
    this.el.optVicQuick.textContent = str.victoryQuickOpt;
    this.el.optVicDom.textContent = str.victoryDomOpt;
    this.el.btnStartGame.textContent = str.btnStartGame;
    this.el.btnCloseNewGame.textContent = str.btnCancel;
    this.el.btnVictoryNew.textContent = str.btnPlayAgain;

    [...this.el.selectPlayers.options].forEach((opt) => {
      opt.textContent = str.empiresOption(Number(opt.value));
    });
    this.renderPlayerConfigRows(Number(this.el.selectPlayers.value));
  }

  bindEvents() {
    this.el.btnUndo.addEventListener('click', () => this.cb.onUndo());
    this.el.btnNextPhase.addEventListener('click', () => this.cb.onNextPhase());
    this.el.btnRollAttack.addEventListener('click', () => this.cb.onRollAttack());
    this.el.btnCancelCombat.addEventListener('click', () => this.cb.onCancelSelection());
    this.el.btnTradeCards.addEventListener('click', () => this.cb.onTradeCards());

    this.el.moveSlider.addEventListener('input', () => {
      this.el.moveValue.textContent = this.el.moveSlider.value;
    });
    this.el.btnMoveMinus.addEventListener('click', () => {
      const v = Math.max(Number(this.el.moveSlider.min), Number(this.el.moveSlider.value) - 1);
      this.el.moveSlider.value = String(v);
      this.el.moveValue.textContent = String(v);
    });
    this.el.btnMovePlus.addEventListener('click', () => {
      const v = Math.min(Number(this.el.moveSlider.max), Number(this.el.moveSlider.value) + 1);
      this.el.moveSlider.value = String(v);
      this.el.moveValue.textContent = String(v);
    });
    this.el.btnConfirmMove.addEventListener('click', () => {
      if (!this.pendingMoveContext) return;
      const amount = Number(this.el.moveSlider.value);
      const ctx = this.pendingMoveContext;
      this.pendingMoveContext = null;
      this.el.movePanel.classList.add('hidden');
      this.cb.onConfirmMove(ctx, amount);
    });
    this.el.btnCancelMove.addEventListener('click', () => {
      if (this.pendingMoveContext?.required) return;
      this.pendingMoveContext = null;
      this.el.movePanel.classList.add('hidden');
      this.cb.onCancelSelection();
    });

    document.getElementById('btn-new-game').addEventListener('click', () => {
      this.el.modalNewGame.classList.remove('hidden');
    });
    this.el.btnCloseNewGame.addEventListener('click', () => {
      this.el.modalNewGame.classList.add('hidden');
    });
    this.el.selectPlayers.addEventListener('change', () => {
      this.renderPlayerConfigRows(Number(this.el.selectPlayers.value));
    });
    this.el.btnStartGame.addEventListener('click', () => {
      const configs = this.readPlayerConfigs();
      const victoryMode = this.el.selectVictory.value;
      this.el.modalNewGame.classList.add('hidden');
      this.el.modalVictory.classList.add('hidden');
      this.cb.onStartNewGame(configs, victoryMode);
    });

    this.el.btnVictoryNew.addEventListener('click', () => {
      this.el.modalVictory.classList.add('hidden');
      this.el.modalNewGame.classList.remove('hidden');
    });
  }

  renderPlayerConfigRows(count) {
    const str = t();
    this.el.playerConfigList.innerHTML = '';
    for (let i = 0; i < count; i++) {
      const preset = PLAYER_PRESETS[i];
      const row = document.createElement('div');
      row.className = 'player-config-row';

      const civOptions = CIVILIZATION_LIST.map(
        (c) => `<option value="${c.id}" ${c.id === preset.civId ? 'selected' : ''}>${c.icon} ${getCivText(c.id).name}</option>`
      ).join('');

      row.innerHTML = `
        <span class="player-row-dot" data-dot="${i}" style="background:${preset.color}"></span>
        <select class="civ-select" data-civ-idx="${i}">${civOptions}</select>
        <select data-ai-idx="${i}">
          <option value="human" ${!preset.isAI ? 'selected' : ''}>${str.humanOpt}</option>
          <option value="ai" ${preset.isAI ? 'selected' : ''}>${str.botOpt}</option>
        </select>
      `;

      const civSelect = row.querySelector(`select[data-civ-idx="${i}"]`);
      const dot = row.querySelector(`[data-dot="${i}"]`);
      civSelect.addEventListener('change', () => {
        const chosen = CIVILIZATIONS[civSelect.value];
        if (chosen) dot.style.background = chosen.color;
      });

      this.el.playerConfigList.appendChild(row);
    }
  }

  readPlayerConfigs() {
    const count = Number(this.el.selectPlayers.value);
    const configs = [];
    for (let i = 0; i < count; i++) {
      const civSelect = this.el.playerConfigList.querySelector(`select[data-civ-idx="${i}"]`);
      const aiSelect = this.el.playerConfigList.querySelector(`select[data-ai-idx="${i}"]`);
      const civ = CIVILIZATIONS[civSelect?.value] || CIVILIZATION_LIST[i];
      configs.push({
        id: i,
        civId: civ.id,
        name: getCivText(civ.id).name,
        color: civ.color,
        hex: civ.hex,
        isAI: aiSelect?.value === 'ai',
      });
    }
    return configs;
  }

  setVisible(visible) {
    this.el.playHud.classList.toggle('hidden', !visible);
    if (!visible) this.clearHeadline();
  }

  clearHeadline() {
    if (this.headlineFadeTimer) {
      clearTimeout(this.headlineFadeTimer);
      this.headlineFadeTimer = null;
    }
    if (this.headlineHideTimer) {
      clearTimeout(this.headlineHideTimer);
      this.headlineHideTimer = null;
    }
    if (!this.el.actionHeadline) return;
    this.el.actionHeadline.classList.add('hidden');
    this.el.actionHeadline.classList.remove('headline-enter', 'headline-fade', 'headline-capture');
  }

  showHeadline({ icon = '⚔️', title = '', subtitle = '', color = '#e6be5c', durationMs = 2200, variant = '' }) {
    const el = this.el.actionHeadline;
    if (!el || !title) return;

    if (this.headlineFadeTimer) clearTimeout(this.headlineFadeTimer);
    if (this.headlineHideTimer) clearTimeout(this.headlineHideTimer);

    el.style.setProperty('--headline-accent', color);
    this.el.headlineIcon.textContent = icon;
    this.el.headlineTitle.textContent = title;
    this.el.headlineSub.textContent = subtitle || '';
    this.el.headlineSub.classList.toggle('hidden', !subtitle);

    el.classList.remove('hidden', 'headline-fade', 'headline-enter', 'headline-capture');
    if (variant === 'capture') el.classList.add('headline-capture');
    // Force reflow so rapid consecutive moves cleanly replay the pop animation
    void el.offsetWidth;
    el.classList.add('headline-enter');

    this.headlineFadeTimer = setTimeout(() => {
      el.classList.add('headline-fade');
      this.headlineHideTimer = setTimeout(() => {
        el.classList.add('hidden');
        el.classList.remove('headline-enter', 'headline-fade', 'headline-capture');
      }, 300);
    }, durationMs);
  }

  showTerritoryTooltip(territoryId, game) {
    if (!territoryId) {
      this.el.territoryCard.classList.add('hidden');
      return;
    }
    const meta = TERRITORY_BY_ID[territoryId];
    const state = game.territories[territoryId];
    const owner = game.players[state.owner];

    this.el.tcDot.style.background = meta.plate.color;
    this.el.tcName.textContent = getTerritoryName(territoryId);
    this.el.tcContinent.textContent = `${getPlateName(meta.plate.id)} (+${meta.plate.bonus})`;
    this.el.tcOwner.textContent = getCivText(owner.civId).name;
    this.el.tcOwner.style.color = owner.color;
    this.el.tcArmies.textContent = String(state.armies);
    this.el.territoryCard.classList.remove('hidden');
  }

  openMovePanel({ type, fromId, toId, minMove, maxMove, required }) {
    const str = t();
    this.pendingMoveContext = { type, fromId, toId, required };
    const fromName = getTerritoryName(fromId);
    const toName = getTerritoryName(toId);

    this.el.moveTitle.textContent = type === 'capture' ? str.moveCaptureTitle : str.moveFortifyTitle;
    this.el.moveSubtitle.textContent = str.moveSubtitle(fromName, toName);
    this.el.moveSlider.min = String(minMove);
    this.el.moveSlider.max = String(maxMove);
    this.el.moveSlider.value = String(maxMove);
    this.el.moveValue.textContent = String(maxMove);
    this.el.btnCancelMove.classList.toggle('hidden', Boolean(required));
    this.el.movePanel.classList.remove('hidden');
  }

  closeMovePanel() {
    this.pendingMoveContext = null;
    this.el.movePanel.classList.add('hidden');
  }

  render(game) {
    const str = t();
    const p = game.currentPlayer;
    const civ = CIVILIZATIONS[p.civId] || CIVILIZATIONS.greeks;
    const civTxt = getCivText(p.civId);

    this.el.playerDot.style.background = p.color;
    this.el.playerName.textContent = `${civ.icon} ${civTxt.name}${p.isAI ? ' (Bot)' : ''}`;
    this.el.turnCounter.textContent = str.turnMeta(game.turnNumber, game.getVictoryGoalText());

    const showReinforce = game.phase === PHASES.REINFORCE && game.reinforcementsLeft > 0;
    this.el.reinforceBadge.classList.toggle('hidden', !showReinforce);
    this.el.reinforceBadge.textContent = str.armiesBadge(game.reinforcementsLeft);

    this.el.phasePills.forEach((pill) => {
      pill.classList.toggle('active', pill.dataset.phase === game.phase);
    });

    // Dynamic Civilization Unit Legend
    this.el.legendCivTitle.textContent = str.unitsLabel(civTxt.short);
    this.el.legendCivRow.innerHTML = `
      <span>${civ.pieces.pawn.icon} ${civTxt.pawn} = <strong>1</strong></span>
      <span>${civ.pieces.ship.icon} ${civTxt.ship} = <strong>3</strong></span>
      <span>${civ.pieces.castle.icon} ${civTxt.castle} = <strong>5</strong></span>
    `;

    // Empire Cards Hand Tray
    this.el.cardsEarnedTag.classList.toggle('hidden', !game.capturedThisTurn);
    if (p.cards.length === 0) {
      this.el.cardsHandRow.innerHTML = `<span class="cards-empty-hint">${str.cardsEmpty}</span>`;
    } else {
      const iconMap = { soldier: '🛡️', ship: '⛵', monument: '🏛️' };
      const labelMap = { soldier: str.cardSoldier, ship: str.cardShip, monument: str.cardMonument };
      this.el.cardsHandRow.innerHTML = p.cards
        .map((c) => `<span class="empire-card-chip">${iconMap[c]} ${labelMap[c]}</span>`)
        .join('');
    }
    const canTrade =
      !p.isAI && game.phase === PHASES.REINFORCE && Boolean(game.findTradeableCardSet(p.id));
    this.el.btnTradeCards.classList.toggle('hidden', !canTrade);

    // Undo button state (enabled only for non-final moves by human players!)
    this.el.btnUndo.disabled = !game.canUndo();

    // Instructions & Next Phase button
    if (game.phase === PHASES.GAME_OVER) {
      const winner = game.players[game.winnerId];
      const wName = getCivText(winner.civId).name;
      this.el.instructionText.textContent = str.instrGameOver(wName);
      this.el.btnNextPhase.disabled = true;
      this.el.btnNextPhase.textContent = str.btnGameOver;
      this.el.victoryTitle.textContent = str.victoryTitle(wName);
      this.el.victorySubtitle.textContent = str.victorySub(
        game.getOwnedTerritories(winner.id).length,
        game.turnNumber
      );
      this.el.modalVictory.classList.remove('hidden');
    } else if (p.isAI) {
      this.el.instructionText.textContent = game.botStatusText || str.instrBot(civTxt.name);
      this.el.btnNextPhase.disabled = true;
      this.el.btnNextPhase.textContent = str.btnBotTurn;
    } else if (game.phase === PHASES.REINFORCE) {
      this.el.instructionText.textContent = str.instrReinforce(game.reinforcementsLeft);
      this.el.btnNextPhase.disabled = game.reinforcementsLeft > 0;
      this.el.btnNextPhase.textContent = str.btnToAttack;
    } else if (game.phase === PHASES.ATTACK) {
      if (!game.selectedFrom) {
        this.el.instructionText.textContent = str.instrAttackPickFrom;
      } else if (!game.selectedTo) {
        this.el.instructionText.textContent = str.instrAttackPickTo(getTerritoryName(game.selectedFrom));
      } else {
        this.el.instructionText.textContent = str.instrAttackRoll;
      }
      this.el.btnNextPhase.disabled = Boolean(game.pendingCaptureMove);
      this.el.btnNextPhase.textContent = str.btnToFortify;
    } else if (game.phase === PHASES.FORTIFY) {
      if (!game.selectedFrom) {
        this.el.instructionText.textContent = str.instrFortifyPickFrom;
      } else {
        this.el.instructionText.textContent = str.instrFortifyPickTo(getTerritoryName(game.selectedFrom));
      }
      this.el.btnNextPhase.disabled = false;
      this.el.btnNextPhase.textContent = str.btnEndTurn;
    }

    // Combat Panel (visible for BOTH human battles AND live bot battles so kids can read the dice!)
    const inCombat =
      game.phase === PHASES.ATTACK &&
      game.selectedFrom &&
      game.selectedTo &&
      !game.pendingCaptureMove;

    this.el.combatPanel.classList.toggle('hidden', !inCombat);
    if (inCombat) {
      const atkArmies = game.territories[game.selectedFrom].armies;
      const defArmies = game.territories[game.selectedTo].armies;

      this.el.combatFrom.textContent = `${getTerritoryName(game.selectedFrom)} (${atkArmies})`;
      this.el.combatTo.textContent = `${getTerritoryName(game.selectedTo)} (${defArmies})`;
      this.el.btnRollAttack.classList.toggle('hidden', Boolean(p.isAI));
      this.el.btnCancelCombat.classList.toggle('hidden', Boolean(p.isAI));
      this.el.btnRollAttack.disabled = atkArmies < 2;

      const last = game.lastCombatResult;
      if (last && last.fromId === game.selectedFrom && last.toId === game.selectedTo) {
        const pairs = Math.min(last.atkDice.length, last.defDice.length);
        this.el.atkDiceDisplay.innerHTML = last.atkDice
          .map((d, i) => `<span class="die-chip atk${i >= pairs ? ' unused' : ''}">${d}</span>`)
          .join('');
        this.el.defDiceDisplay.innerHTML = last.defDice
          .map((d) => `<span class="die-chip def">${d}</span>`)
          .join('');
        this.el.combatStatus.textContent = str.combatResult(last.atkLosses, last.defLosses);
      } else {
        const { atkDiceCount, defDiceCount } = getCombatDiceCounts(atkArmies, defArmies);
        this.el.atkDiceDisplay.innerHTML = '—';
        this.el.defDiceDisplay.innerHTML = '—';
        this.el.combatStatus.textContent = str.combatReady(atkDiceCount, defDiceCount);
      }
    }

    if (game.pendingCaptureMove && !p.isAI && !this.pendingMoveContext) {
      const cap = game.pendingCaptureMove;
      this.openMovePanel({
        type: 'capture',
        fromId: cap.from,
        toId: cap.to,
        minMove: cap.minMove,
        maxMove: cap.maxMove,
        required: true,
      });
    }

    // Players Sidebar (including card counts!)
    this.el.playersList.innerHTML = game.players
      .map((pl) => {
        const plCiv = CIVILIZATIONS[pl.civId] || CIVILIZATIONS.greeks;
        const plName = getCivText(pl.civId).short;
        const terrCount = game.getOwnedTerritories(pl.id).length;
        const armyCount = game.getTotalArmies(pl.id);
        const cardCount = pl.cards.length;
        const activeClass = pl.id === p.id ? 'active' : '';
        const elimClass = pl.eliminated ? 'eliminated' : '';
        return `
          <div class="player-row ${activeClass} ${elimClass}">
            <span class="player-row-dot" style="background:${pl.color}"></span>
            <span class="player-row-name">${plCiv.icon} ${plName}${pl.isAI ? ' 🤖' : ''}</span>
            <span class="player-row-stats">${terrCount}🗺️ · ${armyCount}⚔️ · ${cardCount}🃏</span>
          </div>
        `;
      })
      .join('');

    this.el.logEntries.innerHTML = game.logs
      .slice(0, 8)
      .map((entry) => `<div class="log-entry">${entry}</div>`)
      .join('');
  }
}

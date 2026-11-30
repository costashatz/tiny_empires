import * as THREE from 'three';
import { CIVILIZATIONS } from './data/mapData.js';
import { GameState, PHASES } from './game/gameState.js';
import { chooseNextAIAction } from './game/aiPlayer.js';
import { SceneManager } from './scene/sceneManager.js';
import { DiceRoller3D } from './scene/diceRoller.js';
import { soundFx } from './scene/soundFx.js';
import { HUD } from './ui/hud.js';
import { PrintWorkshopUI } from './ui/printWorkshop.js';
import { RulebookUI } from './ui/rulebook.js';
import { invalidateRulebookSnapshots } from './scene/rulebookRenderer.js';
import { preloadDetailedCivModels } from './geometry/pieceGeometry.js';
import { setLang, t, getTerritoryName, getCivText } from './i18n.js';

const game = new GameState();
const container = document.getElementById('canvas-container');

let isPrintMode = false;
let aiTimer = null;
let pendingBotAttack = null; // 2-beat telegraph so kids see attacker -> target before dice roll!

const BOT_SPEEDS = [
  { id: 'slow', mult: 1.55 },
  { id: 'normal', mult: 1.0 },
  { id: 'fast', mult: 0.5 },
];
let botSpeedIdx = 1; // Default: comfortable, easy-to-follow Normal speed

function getBotDelay(baseMs) {
  return Math.round(baseMs * BOT_SPEEDS[botSpeedIdx].mult);
}

function clearAITimer() {
  if (aiTimer) {
    clearTimeout(aiTimer);
    aiTimer = null;
  }
  pendingBotAttack = null;
}

const sceneManager = new SceneManager(container, {
  onHoverTerritory: (id, prevId) => {
    if (isPrintMode) return;
    hud.showTerritoryTooltip(id, game);
    sceneManager.updateHoverVisual(prevId, id, game);
  },
  onClickTerritory: (id) => {
    handleTerritoryClick(id);
  },
});

const diceRoller = new DiceRoller3D(sceneManager.scene);
const rulebook = new RulebookUI();

const hud = new HUD({
  onUndo: () => {
    handleUndo();
  },
  onNextPhase: () => {
    if (game.currentPlayer.isAI) return;
    soundFx.playSelect();
    const prevPhase = game.phase;
    const prevPlayer = game.currentPlayer;
    game.advancePhase();
    syncAll();
    if (prevPhase === PHASES.ATTACK && game.phase === PHASES.FORTIFY) {
      announceFortifyPhase(prevPlayer);
    } else if (prevPhase === PHASES.FORTIFY && game.phase === PHASES.REINFORCE) {
      announceTurn();
    }
    scheduleAIIfNeeded();
  },
  onTradeCards: () => {
    if (game.currentPlayer.isAI) return;
    if (game.tradeCardSet(game.currentPlayer.id)) {
      soundFx.playCapture();
      announceTradeCards(game.currentPlayer);
      syncAll();
    }
  },
  onRollAttack: () => {
    if (!game.selectedFrom || !game.selectedTo) return;
    performAttackRoll(game.selectedFrom, game.selectedTo);
  },
  onCancelSelection: () => {
    game.selectedFrom = null;
    game.selectedTo = null;
    hud.closeMovePanel();
    syncAll();
  },
  onConfirmMove: (ctx, amount) => {
    soundFx.playPop(520);
    const actor = game.currentPlayer;
    if (ctx.type === 'capture') {
      game.confirmCaptureMove(amount);
      announceCaptureMove(actor, ctx.fromId, ctx.toId, amount);
    } else if (ctx.type === 'fortify') {
      game.fortifyMove(ctx.fromId, ctx.toId, amount);
      announceFortifyMove(actor, ctx.fromId, ctx.toId, amount);
    }
    syncAll();
    scheduleAIIfNeeded();
  },
  onStartNewGame: (configs, victoryMode) => {
    clearAITimer();
    diceRoller.clear();
    hud.closeMovePanel();
    hud.clearHeadline();
    game.botStatusText = '';
    game.startNewGame(configs, victoryMode);
    soundFx.playSelect();
    syncAll();
    announceTurn();
    scheduleAIIfNeeded();
  },
});

const printWorkshop = new PrintWorkshopUI({
  onExplodeChange: (factor) => {
    sceneManager.applyExplodeView(factor);
  },
  onToleranceChange: (tol, splitMode) => {
    sceneManager.rebuildBoard(tol, splitMode, printWorkshop.quality);
    if (!isPrintMode) sceneManager.syncGameState(game);
  },
  onBedChange: (sizeMm) => {
    sceneManager.updateBedGuide(sizeMm);
  },
  onExportStyleChange: (splitMode, tol) => {
    sceneManager.rebuildBoard(tol, splitMode, printWorkshop.quality);
  },
  onQualityChange: (quality, splitMode, tol) => {
    sceneManager.rebuildBoard(tol, splitMode, quality);
  },
  onCivChange: (civId) => {
    sceneManager.updatePieceShowcase(civId);
  },
  onZoomShowcase: () => {
    sceneManager.focusShowcaseCamera();
  },
  onPieceModelUpdated: (civId) => {
    soundFx.playCapture();
    invalidateRulebookSnapshots();
    sceneManager.updatePieceShowcase(civId);
    sceneManager.syncGameState(game);
  },
  onOpenPrintableCards: () => {
    rulebook.open('cards');
  },
});

function syncAll() {
  sceneManager.syncGameState(game);
  hud.render(game);
}

// ============================================================
// LIVE ACTION HEADLINE POP-UPS (BOTH HUMAN & BOT MOVES)
// ============================================================
function playerLabel(player) {
  return getCivText(player.civId).name;
}

function announceTurn() {
  if (isPrintMode || game.phase === PHASES.GAME_OVER) return;
  const str = t();
  const p = game.currentPlayer;
  const civ = CIVILIZATIONS[p.civId] || CIVILIZATIONS.greeks;
  hud.showHeadline({
    icon: civ.icon,
    title: str.hlTurnTitle(game.turnNumber, playerLabel(p)),
    subtitle: str.hlTurnSub(game.reinforcementsLeft),
    color: p.color,
    durationMs: 2400,
  });
}

function announceReinforce(player, territoryId) {
  if (isPrintMode) return;
  const str = t();
  const total = game.territories[territoryId]?.armies ?? 1;
  hud.showHeadline({
    icon: '🛡️',
    title: str.hlReinforceTitle(playerLabel(player), getTerritoryName(territoryId)),
    subtitle: str.hlReinforceSub(total, game.reinforcementsLeft),
    color: player.color,
    durationMs: 1850,
  });
}

function announceTradeCards(player) {
  if (isPrintMode) return;
  const str = t();
  hud.showHeadline({
    icon: '🃏',
    title: str.hlTradeTitle(playerLabel(player)),
    subtitle: str.hlTradeSub(),
    color: '#e6be5c',
    durationMs: 2400,
    variant: 'capture',
  });
}

function announceAttackAim(player, fromId, toId) {
  if (isPrintMode) return;
  const str = t();
  hud.showHeadline({
    icon: '⚔️',
    title: str.hlAttackAimTitle(playerLabel(player), getTerritoryName(toId)),
    subtitle: str.hlAttackAimSub(getTerritoryName(fromId)),
    color: '#f43f5e',
    durationMs: 2000,
  });
}

function announceBattleResult(player, result) {
  if (isPrintMode || !result) return;
  const str = t();
  const aD = result.atkDice.join(', ');
  const dD = result.defDice.join(', ');
  if (result.captured) {
    hud.showHeadline({
      icon: '🏆',
      title: str.hlCaptureTitle(playerLabel(player), getTerritoryName(result.toId)),
      subtitle: str.hlCaptureSub(aD, dD),
      color: '#f59e0b',
      durationMs: 2600,
      variant: 'capture',
    });
  } else {
    hud.showHeadline({
      icon: '🎲',
      title: str.hlBattleTitle(getTerritoryName(result.fromId), getTerritoryName(result.toId)),
      subtitle: str.hlBattleSub(aD, dD, result.atkLosses, result.defLosses),
      color: player.color,
      durationMs: 2250,
    });
  }
}

function announceCaptureMove(player, fromId, toId, amount) {
  if (isPrintMode) return;
  const str = t();
  hud.showHeadline({
    icon: '🚩',
    title: str.hlCaptureMoveTitle(playerLabel(player), amount, getTerritoryName(toId)),
    subtitle: str.hlCaptureMoveSub(getTerritoryName(fromId)),
    color: player.color,
    durationMs: 1950,
  });
}

function announceFortifyPhase(player) {
  if (isPrintMode) return;
  const str = t();
  hud.showHeadline({
    icon: '🛡️',
    title: str.hlFortifyPhaseTitle(playerLabel(player)),
    subtitle: str.hlFortifyPhaseSub(),
    color: '#4ade80',
    durationMs: 1950,
  });
}

function announceFortifyMove(player, fromId, toId, amount) {
  if (isPrintMode) return;
  const str = t();
  hud.showHeadline({
    icon: '🚶',
    title: str.hlFortifyTitle(playerLabel(player), amount, getTerritoryName(toId)),
    subtitle: str.hlFortifySub(getTerritoryName(fromId)),
    color: '#4ade80',
    durationMs: 2150,
  });
}

function announceUndo(player) {
  if (isPrintMode) return;
  const str = t();
  hud.showHeadline({
    icon: '↩️',
    title: str.hlUndoTitle(),
    subtitle: str.hlUndoSub(playerLabel(player)),
    color: '#93c5fd',
    durationMs: 1700,
  });
}

function updateBotSpeedButton() {
  const str = t();
  const speed = BOT_SPEEDS[botSpeedIdx];
  const btn = document.getElementById('btn-bot-speed');
  if (!btn) return;
  btn.title = str.botSpeedLabel;
  btn.textContent =
    speed.id === 'slow' ? str.speedSlow : speed.id === 'fast' ? str.speedFast : str.speedNormal;
}

function applyTopBarTranslations() {
  const str = t();
  document.title = str.appTitle;
  document.getElementById('brand-title').textContent = str.appTitle;
  document.getElementById('brand-sub').textContent = str.appSub;
  document.getElementById('btn-mode-play').textContent = str.modePlay;
  document.getElementById('btn-mode-print').textContent = str.modePrint;
  document.getElementById('btn-rules').textContent = str.btnRulebook;
  document.getElementById('btn-rules').title = str.rulebookTitle;
  document.getElementById('btn-new-game').textContent = str.btnNewGame;
  document.getElementById('btn-sound').title = str.soundTitle;
  document.getElementById('btn-reset-cam').title = str.camTitle;
  updateBotSpeedButton();
}

function switchLanguage(lang) {
  setLang(lang);
  document.getElementById('btn-lang-en').classList.toggle('active', lang === 'en');
  document.getElementById('btn-lang-gr').classList.toggle('active', lang === 'gr');
  applyTopBarTranslations();
  hud.applyStaticTranslations();
  printWorkshop.applyTranslations();
  invalidateRulebookSnapshots();
  // Rebuild board so all 3D embossed region & continent plaques switch language live!
  sceneManager.rebuildBoard(
    printWorkshop.tolerance,
    isPrintMode && printWorkshop.exportStyle === 'split',
    isPrintMode ? printWorkshop.quality : 'fast'
  );
  if (isPrintMode) {
    sceneManager.applyExplodeView(Number(printWorkshop.sliderExplode.value) / 100);
  }
  if (!rulebook.modal.classList.contains('hidden')) {
    rulebook.render();
  }
  syncAll();
}

document.getElementById('btn-lang-en').addEventListener('click', () => switchLanguage('en'));
document.getElementById('btn-lang-gr').addEventListener('click', () => switchLanguage('gr'));
document.getElementById('btn-rules').addEventListener('click', () => rulebook.open('rules'));

function handleUndo() {
  if (isPrintMode) return;
  const actor = game.currentPlayer;
  if (game.undo()) {
    hud.closeMovePanel();
    soundFx.playPop(300);
    announceUndo(actor);
    syncAll();
  }
}

window.addEventListener('keydown', (e) => {
  if (isPrintMode) return;
  const tag = document.activeElement?.tagName;
  if (tag === 'INPUT' || tag === 'SELECT' || tag === 'TEXTAREA') return;
  if (((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') || (!e.ctrlKey && !e.metaKey && !e.altKey && e.key.toLowerCase() === 'z')) {
    if (game.canUndo()) {
      e.preventDefault();
      handleUndo();
    }
  }
});

function performAttackRoll(fromId, toId) {
  const actor = game.currentPlayer;
  const result = game.resolveAttackRoll(fromId, toId);
  if (!result) return;

  soundFx.playDiceRoll();
  diceRoller.roll(result.atkDice, result.defDice);
  announceBattleResult(actor, result);

  if (result.captured) {
    setTimeout(() => {
      if (game.phase === PHASES.GAME_OVER) {
        soundFx.playVictory();
      } else {
        soundFx.playCapture();
      }
    }, 450);
  }
  syncAll();
}

function handleTerritoryClick(territoryId) {
  if (isPrintMode || game.phase === PHASES.GAME_OVER) return;
  if (game.currentPlayer.isAI || game.pendingCaptureMove) return;

  const tState = game.territories[territoryId];
  const myId = game.currentPlayer.id;

  if (game.phase === PHASES.REINFORCE) {
    if (tState.owner === myId && game.reinforcementsLeft > 0) {
      const actor = game.currentPlayer;
      game.placeReinforcement(territoryId, 1);
      soundFx.playPop(420 + (3 - Math.min(3, game.reinforcementsLeft)) * 45);
      announceReinforce(actor, territoryId);
      syncAll();
    }
    return;
  }

  if (game.phase === PHASES.ATTACK) {
    if (tState.owner === myId) {
      if (game.canAttackFrom(territoryId)) {
        game.selectedFrom = game.selectedFrom === territoryId ? null : territoryId;
        game.selectedTo = null;
        soundFx.playSelect();
        syncAll();
      }
    } else if (game.selectedFrom) {
      const valid = game.getValidAttackTargets(game.selectedFrom);
      if (valid.includes(territoryId)) {
        game.selectedTo = territoryId;
        soundFx.playSelect();
        announceAttackAim(game.currentPlayer, game.selectedFrom, territoryId);
        syncAll();
      }
    }
    return;
  }

  if (game.phase === PHASES.FORTIFY) {
    if (tState.owner !== myId) return;

    if (!game.selectedFrom) {
      if (tState.armies >= 2 && game.getValidFortifyTargets(territoryId).length > 0) {
        game.selectedFrom = territoryId;
        soundFx.playSelect();
        syncAll();
      }
    } else if (game.selectedFrom === territoryId) {
      game.selectedFrom = null;
      syncAll();
    } else if (game.getValidFortifyTargets(game.selectedFrom).includes(territoryId)) {
      soundFx.playSelect();
      hud.openMovePanel({
        type: 'fortify',
        fromId: game.selectedFrom,
        toId: territoryId,
        minMove: 1,
        maxMove: game.territories[game.selectedFrom].armies - 1,
        required: false,
      });
    } else if (tState.armies >= 2) {
      game.selectedFrom = territoryId;
      soundFx.playSelect();
      syncAll();
    }
  }
}

function scheduleAIIfNeeded(delayMs = null) {
  if (aiTimer) {
    clearTimeout(aiTimer);
    aiTimer = null;
  }
  if (isPrintMode || game.phase === PHASES.GAME_OVER || !game.currentPlayer.isAI) {
    pendingBotAttack = null;
    game.botStatusText = '';
    return;
  }

  const wait = delayMs !== null ? delayMs : getBotDelay(1150);

  aiTimer = setTimeout(() => {
    aiTimer = null;
    if (isPrintMode || game.phase === PHASES.GAME_OVER || !game.currentPlayer.isAI) return;

    const str = t();
    const botName = getCivText(game.currentPlayer.civId).name;

    // Beat 2 of a telegraphed Bot Attack: roll the 3D dice now that kids saw the target!
    if (pendingBotAttack) {
      const { fromId, toId } = pendingBotAttack;
      pendingBotAttack = null;
      const actor = game.currentPlayer;
      game.selectedFrom = fromId;
      game.selectedTo = toId;
      const result = game.resolveAttackRoll(fromId, toId);
      if (result) {
        soundFx.playDiceRoll();
        diceRoller.roll(result.atkDice, result.defDice);
        announceBattleResult(actor, result);
        if (result.captured) {
          game.botStatusText = str.instrBotCapture(botName, getTerritoryName(toId));
          setTimeout(() => {
            if (game.phase === PHASES.GAME_OVER) soundFx.playVictory();
            else soundFx.playCapture();
          }, 450);
        }
        syncAll();
        scheduleAIIfNeeded(getBotDelay(result.captured ? 1900 : 2150));
        return;
      }
    }

    const action = chooseNextAIAction(game);
    if (!action) return;

    let nextDelay = getBotDelay(1200);

    switch (action.type) {
      case 'trade_cards':
        game.tradeCardSet(game.currentPlayer.id);
        game.botStatusText = str.instrBotCards(botName);
        soundFx.playCapture();
        announceTradeCards(game.currentPlayer);
        syncAll();
        nextDelay = getBotDelay(1600);
        break;
      case 'reinforce': {
        const actor = game.currentPlayer;
        game.selectedFrom = action.territoryId;
        game.selectedTo = null;
        game.placeReinforcement(action.territoryId, 1);
        game.botStatusText = str.instrBotReinforce(botName, getTerritoryName(action.territoryId));
        soundFx.playPop(380);
        announceReinforce(actor, action.territoryId);
        syncAll();
        nextDelay = getBotDelay(1150);
        break;
      }
      case 'attack':
        // Beat 1: Highlight attacker & target + glowing red attack arc BEFORE rolling dice!
        game.selectedFrom = action.fromId;
        game.selectedTo = action.toId;
        game.lastCombatResult = null;
        game.botStatusText = str.instrBotAim(
          botName,
          getTerritoryName(action.fromId),
          getTerritoryName(action.toId)
        );
        pendingBotAttack = { fromId: action.fromId, toId: action.toId };
        soundFx.playSelect();
        announceAttackAim(game.currentPlayer, action.fromId, action.toId);
        syncAll();
        nextDelay = getBotDelay(1250);
        break;
      case 'capture_move': {
        const actor = game.currentPlayer;
        const cap = game.pendingCaptureMove;
        game.confirmCaptureMove(action.amount);
        soundFx.playPop(500);
        if (cap) announceCaptureMove(actor, cap.from, cap.to, action.amount);
        syncAll();
        nextDelay = getBotDelay(1350);
        break;
      }
      case 'fortify':
        game.fortifyMove(action.fromId, action.toId, action.amount);
        game.selectedFrom = action.fromId;
        game.selectedTo = action.toId;
        game.botStatusText = str.instrBotFortify(
          botName,
          action.amount,
          getTerritoryName(action.fromId),
          getTerritoryName(action.toId)
        );
        soundFx.playPop(460);
        announceFortifyMove(game.currentPlayer, action.fromId, action.toId, action.amount);
        syncAll();
        nextDelay = getBotDelay(1450);
        break;
      case 'advance_phase': {
        const prevPhase = game.phase;
        const prevPlayer = game.currentPlayer;
        game.botStatusText = '';
        game.advancePhase();
        syncAll();
        if (prevPhase === PHASES.ATTACK && game.phase === PHASES.FORTIFY) {
          announceFortifyPhase(prevPlayer);
        } else if (prevPhase === PHASES.FORTIFY && game.phase === PHASES.REINFORCE) {
          announceTurn();
        }
        nextDelay = getBotDelay(1350);
        break;
      }
    }

    scheduleAIIfNeeded(nextDelay);
  }, wait);
}

const btnPlay = document.getElementById('btn-mode-play');
const btnPrint = document.getElementById('btn-mode-print');

function setMode(mode) {
  isPrintMode = mode === 'print';
  btnPlay.classList.toggle('active', !isPrintMode);
  btnPrint.classList.toggle('active', isPrintMode);

  hud.setVisible(!isPrintMode);
  printWorkshop.setVisible(isPrintMode);
  sceneManager.setPrintMode(isPrintMode, printWorkshop.bedSize, printWorkshop.selectedCivId);

  if (isPrintMode) {
    clearAITimer();
    diceRoller.clear();
    sceneManager.rebuildBoard(printWorkshop.tolerance, printWorkshop.exportStyle === 'split', printWorkshop.quality);
    sceneManager.applyExplodeView(Number(printWorkshop.sliderExplode.value) / 100);
  } else {
    sceneManager.rebuildBoard(printWorkshop.tolerance, false, 'fast');
    sceneManager.resetCamera();
    syncAll();
    scheduleAIIfNeeded();
  }
}

btnPlay.addEventListener('click', () => setMode('play'));
btnPrint.addEventListener('click', () => setMode('print'));

const btnSound = document.getElementById('btn-sound');
btnSound.addEventListener('click', () => {
  const on = soundFx.toggle();
  btnSound.textContent = on ? '🔊' : '🔇';
});

document.getElementById('btn-bot-speed').addEventListener('click', () => {
  botSpeedIdx = (botSpeedIdx + 1) % BOT_SPEEDS.length;
  updateBotSpeedButton();
});

document.getElementById('btn-reset-cam').addEventListener('click', () => {
  sceneManager.resetCamera();
});

applyTopBarTranslations();
game.startNewGame();
syncAll();
announceTurn();
scheduleAIIfNeeded();

preloadDetailedCivModels(() => {
  syncAll();
  printWorkshop.renderCivStudio();
});

const clock = new THREE.Clock();
function animate() {
  requestAnimationFrame(animate);
  const dt = Math.min(0.05, clock.getDelta());
  diceRoller.update(dt);
  sceneManager.render(dt);
}
animate();

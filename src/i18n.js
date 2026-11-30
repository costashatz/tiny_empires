/**
 * Bilingual Internationalization (EN / GR) for Tiny Empires
 */

export const STRINGS = {
  en: {
    appTitle: 'Tiny Empires',
    appSub: 'Ancient Civilizations • 540 × 360 mm Topographic 3D Board',
    modePlay: '⚔️ Play Game',
    modePrint: '🖨️ 3D Print & STL Studio',
    btnRulebook: '📖 Rulebook',
    btnNewGame: 'New Game',
    soundTitle: 'Toggle Sound Effects',
    camTitle: 'Reset Camera',
    rulebookTitle: 'Illustrated Rulebook & Printable Cards',

    // Phases & Turn Panel
    turnMeta: (turn, goal) => `Turn ${turn} • Goal: ${goal}`,
    armiesBadge: (n) => `+${n} armies`,
    phaseReinforce: '1. Reinforce',
    phaseAttack: '2. Attack',
    phaseFortify: '3. Fortify',
    btnToAttack: 'Go to Attack →',
    btnToFortify: 'Go to Fortify →',
    btnEndTurn: 'End Turn ✓',
    btnUndo: '↩ Undo',
    btnUndoTitle: 'Undo last non-final move (Ctrl+Z)',
    btnBotTurn: 'Bot Turn...',
    btnGameOver: 'Game Over',

    // Instructions
    instrGameOver: (name) => `🏆 ${name} rules the ancient world!`,
    instrBot: (name) => `🤖 ${name} is planning their next campaign...`,
    instrBotReinforce: (name, realm) => `🤖 ${name} deployed +1 army to ${realm}!`,
    instrBotCards: (name) => `🤖 ${name} traded 3 Empire Cards for +4 armies!`,
    instrBotAim: (name, from, to) => `⚔️ ${name} is attacking ${to} from ${from}...`,
    instrBotCapture: (name, to) => `🎉 ${name} conquered ${to}!`,
    instrBotFortify: (name, amt, from, to) => `🛡️ ${name} marched ${amt} armies from ${from} → ${to}.`,
    botSpeedLabel: 'Bot Speed',
    speedSlow: '🐢 Slow',
    speedNormal: '🚶 Normal',
    speedFast: '⚡ Fast',
    instrReinforce: (n) => `Click your realms to deploy ${n} more ${n === 1 ? 'army' : 'armies'}.`,
    instrAttackPickFrom: 'Select one of your realms (2+ armies) to attack a neighbor, or advance to Fortify.',
    instrAttackPickTo: (from) => `Attacking from ${from} — click a glowing rival realm!`,
    instrAttackRoll: 'Roll the battle dice, or pick another target!',
    instrFortifyDone: 'Move as many armies as you like, then click End Turn.',
    instrFortifyPickFrom: 'Move armies as many times as you like between connected friendly realms, then click End Turn.',
    instrFortifyPickTo: (from) => `Click a glowing green realm to reinforce from ${from}.`,

    // Empire Cards
    cardsTitle: 'Empire Cards',
    cardsEmpty: 'Conquer a realm this turn to earn a card!',
    cardsEarnedHint: '✨ Card earned this turn!',
    btnTradeCards: '🃏 Trade Set (+4 Armies!)',
    cardSoldier: 'Soldier',
    cardShip: 'Warship',
    cardMonument: 'Monument',

    // Players Panel & Tooltip
    empiresTitle: 'Ancient Empires',
    unitsLabel: (civShort) => `${civShort} Units`,
    empireLabel: 'Empire',
    armiesLabel: 'Armies',
    goalQuick: '12 Realms',
    goalDomination: 'All 21 Realms',

    // Combat & Move Panels
    attacker: 'Attacker',
    defender: 'Defender',
    btnRollBattle: '🎲 Roll Battle!',
    btnCancel: 'Cancel',
    combatReady: (a, d) => `Rolling ${a} vs ${d} dice!`,
    combatResult: (aL, dL) => `Attacker lost ${aL} • Defender lost ${dL}`,
    moveCaptureTitle: '🎉 Realm Conquered!',
    moveFortifyTitle: '🛡️ Fortify Armies',
    moveSubtitle: (from, to) => `Move armies from ${from} → ${to}`,
    btnConfirmMove: 'Confirm Move',

    // Modals
    newGameTitle: '🏛️ Rise of Ancient Empires',
    numEmpiresLabel: 'Number of Empires',
    empiresOption: (n) => `${n} Empires`,
    victoryLabel: 'Victory Condition',
    victoryQuickOpt: 'Quick Conquest (First to 12 Realms)',
    victoryDomOpt: 'World Empire (All 21 Realms)',
    humanOpt: 'Human',
    botOpt: 'Friendly Bot',
    btnStartGame: 'March to Glory!',
    victoryTitle: (name) => `${name} Triumphs!`,
    victorySub: (realms, turns) => `Controlled ${realms} realms in ${turns} turns!`,
    btnPlayAgain: 'Play Again',

    // Logs
    logStart: (goal) => `New game started! Goal: ${goal}.`,
    logTurn: (name, n, bonus) => `${name}'s turn: +${n} armies${bonus}.`,
    logFinishReinforce: (name) => `${name} finished reinforcing → Attack Phase!`,
    logEliminated: (name) => `${name} has been eliminated!`,
    logCapture: (winner, realm, loser) => `⚔️ ${winner} conquered ${realm} from ${loser}!`,
    logBattle: (from, aD, to, dD, aL, dL) => `🎲 ${from} [${aD}] vs ${to} [${dD}] → -${aL} / -${dL}`,
    logFortify: (name, amt, from, to) => `🛡️ ${name} marched ${amt} armies from ${from} to ${to}.`,
    logUndo: (name) => `↩️ ${name} undid the last move.`,
    logCardDrawn: (name, cardName) => `🃏 ${name} earned a ${cardName} Empire Card!`,
    logCardTraded: (name) => `✨ ${name} traded 3 Empire Cards for +4 bonus armies!`,
    logWinWorld: (name) => `🏆 ${name} conquered the ancient world!`,
    logWinQuick: (name, n) => `🏆 ${name} reached ${n} realms and triumphs!`,

    // Live Action Headline Pop-Ups
    hlTurnTitle: (turn, name) => `Turn ${turn} — ${name}`,
    hlTurnSub: (n) => `+${n} new ${n === 1 ? 'army' : 'armies'} ready to deploy!`,
    hlReinforceTitle: (name, realm) => `${name} +1 Army in ${realm}`,
    hlReinforceSub: (total, left) =>
      left > 0
        ? `Now ${total} ${total === 1 ? 'army' : 'armies'} · ${left} left to place`
        : `Now ${total} ${total === 1 ? 'army' : 'armies'} · Attack Phase begins!`,
    hlTradeTitle: (name) => `${name} traded 3 Empire Cards!`,
    hlTradeSub: () => `+4 Bonus Armies added to Reinforcements!`,
    hlAttackAimTitle: (name, to) => `${name} attacks ${to}!`,
    hlAttackAimSub: (from) => `Marching from ${from}`,
    hlBattleTitle: (from, to) => `Battle: ${from} vs ${to}`,
    hlBattleSub: (aD, dD, aL, dL) => `Dice [${aD}] vs [${dD}] → Attacker -${aL} · Defender -${dL}`,
    hlCaptureTitle: (name, to) => `${name} captured ${to}!`,
    hlCaptureSub: (aD, dD) => `Victory roll: [${aD}] vs [${dD}]`,
    hlCaptureMoveTitle: (name, amt, to) => `${name} marched +${amt} into ${to}`,
    hlCaptureMoveSub: (from) => `Advancing from ${from}`,
    hlFortifyPhaseTitle: (name) => `${name} → Fortify Phase`,
    hlFortifyPhaseSub: () => `Move troops freely between connected realms`,
    hlFortifyTitle: (name, amt, to) => `${name} fortified ${to} (+${amt})`,
    hlFortifySub: (from) => `Marched from ${from}`,
    hlUndoTitle: () => `Move Undone`,
    hlUndoSub: (name) => `${name} restored the previous move`,

    // Print Workshop
    workshopTitle: '🖨️ 3D Print & STL Studio',
    workshopSub: '1:1 mm scale • Z-up • Support-free FDM Pieces + Framed World Board',
    civSetTitle: 'Civilization Piece Set',
    btnZoomPieces: '🔍 Zoom Pieces',
    btnImportStl: '📂 Import .stl',
    btnExportDie: '🎲 20mm Ancient Die (.stl)',
    thingiverseTitle: '🌐 Thingiverse & Printables STLs',
    thingiverseHint: 'Download any STL below (or your own), then click Import .stl above to load it live onto the 3D board!',
    boardPlatesTitle: 'Topographic Jigsaw Plates (180 × 180 mm)',
    explodeLabel: 'Exploded Assembly View',
    toleranceLabel: 'Jigsaw & Pocket Clearance',
    bedGuideLabel: 'Printer Bed Guide',
    bedOff: 'Off',
    exportStyleLabel: 'Board Export Style',
    qualityLabel: 'Preview Detail (STLs Always Ultra)',
    qualFast: '⚡ Fast Play',
    qualUltra: '✨ Ultra-Smooth (0.78mm)',
    styleCombined: 'Combined (Pause-at-Z)',
    styleSplit: 'Split (Ocean + Land)',
    slicerGuideTitle: 'FDM Slicer Quick Guide',
    slicerL1: '<strong>Layer Height:</strong> 0.20 mm board / 0.16 mm miniatures, 15% infill',
    slicerL2: '<strong>Supports:</strong> None required! Relief mountains, compass & all 12 pieces are support-free.',
    slicerL3: '<strong>Assembly &amp; Color Swap:</strong> Print <strong>Combined</strong> (recommended) with pause-at-Z swap: Ocean <code>0–4.0 mm</code> → Land <code>4.0–10.5 mm</code>. If printing <strong>Split</strong>, glue each continent permanently onto its ocean tile before play.',
    btnDownloadGuide: '📄 Download Print & Rules Guide (.txt)',
    btnOpenPrintCards: '🃏 Printable Rulebook & Cards Sheet',
    armyTag: (v) => `${v} ${v === 1 ? 'Army' : 'Armies'}`,

    // Civilizations & Units
    civs: {
      greeks: { name: 'Ancient Greeks', short: 'Greeks', pawn: 'Hoplite', ship: 'Trireme', castle: 'Parthenon' },
      romans: { name: 'Roman Empire', short: 'Romans', pawn: 'Legionary', ship: 'War Galley', castle: 'Colosseum' },
      aztecs: { name: 'Aztec Empire', short: 'Aztecs', pawn: 'Eagle Warrior', ship: 'Serpent Barge', castle: 'Step Pyramid' },
      egyptians: { name: 'Ancient Egyptians', short: 'Egyptians', pawn: 'Pharaoh Guard', ship: 'Solar Barge', castle: 'Giza Complex' },
    },

    // Continents / Plates
    plates: {
      na: 'Mesoamerica',
      eu: 'Mediterranean',
      as: 'Ancient Orient',
      sa: 'Andean Realms',
      af: 'Nile & Carthage',
      oc: 'Southern Seas',
    },

    // 21 Territories
    territories: {
      alaska: 'Beringia',
      canada: 'Vinland',
      usa: 'Cahokia',
      mexico: 'Tenochtitlan',
      andes: 'Inca Empire',
      brazil: 'El Dorado',
      argentina: 'Patagonia',
      britain: 'Britannia',
      scandinavia: 'Nordheim',
      west_europe: 'Roma',
      east_europe: 'Hellas',
      sahara: 'Carthage',
      egypt: 'Kemet (Egypt)',
      south_africa: 'Nubia & Kush',
      siberia: 'Scythia',
      middle_east: 'Persia',
      india: 'Maurya',
      east_asia: 'Han Dynasty',
      indonesia: 'Srivijaya',
      australia: 'Terra Australis',
      new_zealand: 'Polynesia',
    },
  },

  gr: {
    appTitle: 'Μικρές Αυτοκρατορίες',
    appSub: 'Αρχαίοι Πολιτισμοί • Τοπογραφικό 3D Ταμπλό 540 × 360 mm',
    modePlay: '⚔️ Παιχνίδι',
    modePrint: '🖨️ 3D Εκτύπωση & STL',
    btnRulebook: '📖 Κανόνες',
    btnNewGame: 'Νέο Παιχνίδι',
    soundTitle: 'Ήχος Ενεργός/Ανενεργός',
    camTitle: 'Επαναφορά Κάμερας',
    rulebookTitle: 'Εικονογραφημένοι Κανόνες & Εκτυπώσιμες Κάρτες',

    // Phases & Turn Panel
    turnMeta: (turn, goal) => `Γύρος ${turn} • Στόχος: ${goal}`,
    armiesBadge: (n) => `+${n} στρατοί`,
    phaseReinforce: '1. Ενίσχυση',
    phaseAttack: '2. Επίθεση',
    phaseFortify: '3. Οχύρωση',
    btnToAttack: 'Προς Επίθεση →',
    btnToFortify: 'Προς Οχύρωση →',
    btnEndTurn: 'Τέλος Γύρου ✓',
    btnUndo: '↩ Αναίρεση',
    btnUndoTitle: 'Αναίρεση τελευταίας κίνησης (Ctrl+Z)',
    btnBotTurn: 'Σειρά Bot...',
    btnGameOver: 'Τέλος Παιχνιδιού',

    // Instructions
    instrGameOver: (name) => `🏆 ${name} κυριαρχεί στον αρχαίο κόσμο!`,
    instrBot: (name) => `🤖 ${name} σχεδιάζει την επόμενη εκστρατεία...`,
    instrBotReinforce: (name, realm) => `🤖 ${name} πρόσθεσε +1 στρατό σε: ${realm}!`,
    instrBotCards: (name) => `🤖 ${name} αντάλλαξε 3 Κάρτες για +4 στρατούς!`,
    instrBotAim: (name, from, to) => `⚔️ ${name} επιτίθεται από ${from} προς ${to}...`,
    instrBotCapture: (name, to) => `🎉 ${name} κατέκτησε: ${to}!`,
    instrBotFortify: (name, amt, from, to) => `🛡️ ${name} μετακίνησε ${amt} στρατούς από ${from} → ${to}.`,
    botSpeedLabel: 'Ταχύτητα Bot',
    speedSlow: '🐢 Αργό',
    speedNormal: '🚶 Κανονικό',
    speedFast: '⚡ Γρήγορο',
    instrReinforce: (n) => `Κάνε κλικ στις περιοχές σου για να τοποθετήσεις ${n} ακόμη ${n === 1 ? 'στρατό' : 'στρατούς'}.`,
    instrAttackPickFrom: 'Διάλεξε μια περιοχή σου (2+ στρατοί) για επίθεση ή προχώρα στην Οχύρωση.',
    instrAttackPickTo: (from) => `Επίθεση από ${from} — κάνε κλικ σε μια φωτισμένη εχθρική περιοχή!`,
    instrAttackRoll: 'Ρίξε τα ζάρια της μάχης ή διάλεξε άλλον στόχο!',
    instrFortifyDone: 'Μετακίνησε όσους στρατούς θέλεις και πάτησε Τέλος Γύρου.',
    instrFortifyPickFrom: 'Μετακίνησε στρατούς όσες φορές θέλεις ανάμεσα σε συνδεδεμένες φιλικές περιοχές και πάτησε Τέλος Γύρου.',
    instrFortifyPickTo: (from) => `Κάνε κλικ σε μια πράσινη περιοχή για μετακίνηση από ${from}.`,

    // Empire Cards
    cardsTitle: 'Κάρτες Αυτοκρατορίας',
    cardsEmpty: 'Κατέκτησε μια περιοχή στον γύρο σου για να κερδίσεις κάρτα!',
    cardsEarnedHint: '✨ Κέρδισες κάρτα σε αυτόν τον γύρο!',
    btnTradeCards: '🃏 Ανταλλαγή Σετ (+4 Στρατοί!)',
    cardSoldier: 'Πολεμιστής',
    cardShip: 'Πλοίο',
    cardMonument: 'Μνημείο',

    // Players Panel & Tooltip
    empiresTitle: 'Αρχαίες Αυτοκρατορίες',
    unitsLabel: (civShort) => `Μονάδες (${civShort})`,
    empireLabel: 'Πολιτισμός',
    armiesLabel: 'Στρατοί',
    goalQuick: '12 Περιοχές',
    goalDomination: 'Όλες οι 21 Περιοχές',

    // Combat & Move Panels
    attacker: 'Επιτιθέμενος',
    defender: 'Αμυνόμενος',
    btnRollBattle: '🎲 Ρίξε τα Ζάρια!',
    btnCancel: 'Ακύρωση',
    combatReady: (a, d) => `Μάχη με ${a} εναντίον ${d} ζάρια!`,
    combatResult: (aL, dL) => `Επιτιθέμενος -${aL} • Αμυνόμενος -${dL}`,
    moveCaptureTitle: '🎉 Κατάκτηση Περιοχής!',
    moveFortifyTitle: '🛡️ Μετακίνηση Στρατών',
    moveSubtitle: (from, to) => `Μετακίνησε στρατούς από ${from} → ${to}`,
    btnConfirmMove: 'Επιβεβαίωση',

    // Modals
    newGameTitle: '🏛️ Άνοδος Αρχαίων Πολιτισμών',
    numEmpiresLabel: 'Αριθμός Πολιτισμών',
    empiresOption: (n) => `${n} Πολιτισμοί`,
    victoryLabel: 'Συνθήκη Νίκης',
    victoryQuickOpt: 'Γρήγορη Νίκη (Πρώτος στις 12 Περιοχές)',
    victoryDomOpt: 'Παγκόσμια Κυριαρχία (Όλες οι 21 Περιοχές)',
    humanOpt: 'Άνθρωπος',
    botOpt: 'Φιλικό Bot',
    btnStartGame: 'Ξεκίνα τη Μάχη!',
    victoryTitle: (name) => `${name} Νίκησε!`,
    victorySub: (realms, turns) => `Κατέκτησε ${realms} περιοχές σε ${turns} γύρους!`,
    btnPlayAgain: 'Παίξε Ξανά',

    // Logs
    logStart: (goal) => `Νέο παιχνίδι! Στόχος: ${goal}.`,
    logTurn: (name, n, bonus) => `Σειρά (${name}): +${n} στρατοί${bonus}.`,
    logFinishReinforce: (name) => `${name} ολοκλήρωσε την ενίσχυση → Φάση Επίθεσης!`,
    logEliminated: (name) => `${name} αποκλείστηκε από το παιχνίδι!`,
    logCapture: (winner, realm, loser) => `⚔️ ${winner} κατέκτησε: ${realm} (από ${loser})!`,
    logBattle: (from, aD, to, dD, aL, dL) => `🎲 ${from} [${aD}] vs ${to} [${dD}] → -${aL} / -${dL}`,
    logFortify: (name, amt, from, to) => `🛡️ ${name} μετακίνησε ${amt} στρατούς από ${from} προς ${to}.`,
    logUndo: (name) => `↩️ ${name} αναίρεσε την τελευταία κίνηση.`,
    logCardDrawn: (name, cardName) => `🃏 ${name} κέρδισε κάρτα: ${cardName}!`,
    logCardTraded: (name) => `✨ ${name} αντάλλαξε 3 Κάρτες για +4 επιπλέον στρατούς!`,
    logWinWorld: (name) => `🏆 ${name} κατέκτησε όλο τον αρχαίο κόσμο!`,
    logWinQuick: (name, n) => `🏆 ${name} έφτασε τις ${n} περιοχές και κέρδισε!`,

    // Live Action Headline Pop-Ups
    hlTurnTitle: (turn, name) => `Γύρος ${turn} — ${name}`,
    hlTurnSub: (n) => `+${n} ${n === 1 ? 'νέος στρατός' : 'νέοι στρατοί'} για τοποθέτηση!`,
    hlReinforceTitle: (name, realm) => `${name} +1 Στρατός: ${realm}`,
    hlReinforceSub: (total, left) =>
      left > 0 ? `Σύνολο ${total} · απομένουν ${left}` : `Σύνολο ${total} · Ξεκινά η Φάση Επίθεσης!`,
    hlTradeTitle: (name) => `${name} αντάλλαξε 3 Κάρτες!`,
    hlTradeSub: () => `+4 Επιπλέον Στρατοί στην ενίσχυση!`,
    hlAttackAimTitle: (name, to) => `${name} επιτίθεται: ${to}!`,
    hlAttackAimSub: (from) => `Επίθεση από ${from}`,
    hlBattleTitle: (from, to) => `Μάχη: ${from} vs ${to}`,
    hlBattleSub: (aD, dD, aL, dL) => `Ζάρια [${aD}] vs [${dD}] → Επ. -${aL} · Αμ. -${dL}`,
    hlCaptureTitle: (name, to) => `${name} κατέκτησε: ${to}!`,
    hlCaptureSub: (aD, dD) => `Νικηφόρα ζαριά: [${aD}] vs [${dD}]`,
    hlCaptureMoveTitle: (name, amt, to) => `${name} προήλασε +${amt} σε ${to}`,
    hlCaptureMoveSub: (from) => `Προέλαση από ${from}`,
    hlFortifyPhaseTitle: (name) => `${name} → Φάση Ενδυνάμωσης`,
    hlFortifyPhaseSub: () => `Μετακίνησε στρατούς μεταξύ συνδεδεμένων περιοχών`,
    hlFortifyTitle: (name, amt, to) => `${name} ενίσχυσε: ${to} (+${amt})`,
    hlFortifySub: (from) => `Μετακίνηση από ${from}`,
    hlUndoTitle: () => `Αναίρεση Κίνησης`,
    hlUndoSub: (name) => `${name} επανέφερε την προηγούμενη κίνηση`,

    // Print Workshop
    workshopTitle: '🖨️ Εργαστήριο 3D Εκτύπωσης & STL',
    workshopSub: 'Κλίμακα 1:1 mm • Z-up • Χωρίς Υποστηρίγματα + Κορνιζαρισμένο Ταμπλό',
    civSetTitle: 'Σετ Πιονιών Πολιτισμού',
    btnZoomPieces: '🔍 Ζουμ Πιόνια',
    btnImportStl: '📂 Εισαγωγή .stl',
    btnExportDie: '🎲 Αρχαίο Ζάρι 20mm (.stl)',
    thingiverseTitle: '🌐 Μοντέλα Thingiverse & Printables',
    thingiverseHint: 'Κατέβασε όποιο STL θέλεις και πάτησε Εισαγωγή .stl παραπάνω για να μπει ζωντανά στο 3D ταμπλό!',
    boardPlatesTitle: 'Τοπογραφικά Πλακάκια Παζλ (180 × 180 mm)',
    explodeLabel: 'Ανάπτυγμα Συναρμολόγησης',
    toleranceLabel: 'Ανοχή Σύνδεσης (Clearance)',
    bedGuideLabel: 'Οδηγός Κρεβατιού Εκτυπωτή',
    bedOff: 'Κλειστό',
    exportStyleLabel: 'Τρόπος Εξαγωγής Ταμπλό',
    qualityLabel: 'Ανάλυση Προεπισκόπησης (STL πάντα Ultra)',
    qualFast: '⚡ Γρήγορη',
    qualUltra: '✨ Υπερυψηλή (0.78mm)',
    styleCombined: 'Ενιαίο (Αλλαγή Νήματος Z)',
    styleSplit: 'Χωριστό (Θάλασσα + Ήπειρος)',
    slicerGuideTitle: 'Οδηγός FDM Εκτύπωσης',
    slicerL1: '<strong>Ύψος Στρώσης:</strong> 0.20 mm ταμπλό / 0.16 mm μινιατούρες, 15% γέμισμα',
    slicerL2: '<strong>Υποστηρίγματα:</strong> Κανένα! Βουνά, πυξίδα &amp; τα 12 πιόνια εκτυπώνονται χωρίς supports.',
    slicerL3: '<strong>Συναρμολόγηση &amp; Αλλαγή Χρώματος:</strong> Εκτυπώστε <strong>Ενιαίο</strong> (προτείνεται) με αλλαγή νήματος: Θάλασσα <code>0–4.0 mm</code> → Ξηρά <code>4.0–10.5 mm</code>. Αν εκτυπώσετε <strong>Χωριστό</strong>, κολλήστε μόνιμα κάθε ήπειρο στο κομμάτι της θάλασσας πριν το παιχνίδι.',
    btnDownloadGuide: '📄 Λήψη Οδηγού Εκτύπωσης (.txt)',
    btnOpenPrintCards: '🃏 Εκτυπώσιμο Βιβλίο Κανόνων & Κάρτες',
    armyTag: (v) => `${v} ${v === 1 ? 'Στρατός' : 'Στρατοί'}`,

    // Civilizations & Units
    civs: {
      greeks: { name: 'Αρχαίοι Έλληνες', short: 'Έλληνες', pawn: 'Οπλίτης', ship: 'Τριήρης', castle: 'Παρθενώνας' },
      romans: { name: 'Ρωμαϊκή Αυτοκρατορία', short: 'Ρωμαίοι', pawn: 'Λεγεωνάριος', ship: 'Πεντήρης', castle: 'Κολοσσαίο' },
      aztecs: { name: 'Αυτοκρατορία Αζτέκων', short: 'Αζτέκοι', pawn: 'Αετός Πολεμιστής', ship: 'Πολεμική Λέμβος', castle: 'Βαθμιδωτή Πυραμίδα' },
      egyptians: { name: 'Αρχαίοι Αιγύπτιοι', short: 'Αιγύπτιοι', pawn: 'Φρουρός Φαραώ', ship: 'Ηλιακή Βάρκα', castle: 'Πυραμίδες Γκίζας' },
    },

    // Continents / Plates
    plates: {
      na: 'Μεσοαμερική',
      eu: 'Μεσόγειος',
      as: 'Αρχαία Ανατολή',
      sa: 'Βασίλεια Άνδεων',
      af: 'Νείλος & Καρχηδόνα',
      oc: 'Νότιες Θάλασσες',
    },

    // 21 Territories
    territories: {
      alaska: 'Βεριγγία',
      canada: 'Βίνλαντ',
      usa: 'Καχόκια',
      mexico: 'Τενοτστιτλάν',
      andes: 'Αυτοκρατορία Ίνκα',
      brazil: 'Ελ Ντοράντο',
      argentina: 'Παταγονία',
      britain: 'Βρετανία',
      scandinavia: 'Νορδχέιμ',
      west_europe: 'Ρώμη',
      east_europe: 'Ελλάς',
      sahara: 'Καρχηδόνα',
      egypt: 'Αίγυπτος (Κεμέτ)',
      south_africa: 'Νουβία & Κους',
      siberia: 'Σκυθία',
      middle_east: 'Περσία',
      india: 'Μαουρύα',
      east_asia: 'Δυναστεία Χαν',
      indonesia: 'Σριβιτζάγια',
      australia: 'Νότια Γη',
      new_zealand: 'Πολυνησία',
    },
  },
};

let currentLang = 'en';

export function getLang() {
  return currentLang;
}

export function setLang(lang) {
  currentLang = lang === 'gr' ? 'gr' : 'en';
  if (typeof document !== 'undefined') {
    document.documentElement.lang = currentLang === 'gr' ? 'el' : 'en';
  }
  return currentLang;
}

export function t() {
  return STRINGS[currentLang];
}

export function getTerritoryName(id) {
  return STRINGS[currentLang].territories[id] || id;
}

export function getPlateName(id) {
  return STRINGS[currentLang].plates[id] || id;
}

export function getCivText(civId) {
  return STRINGS[currentLang].civs[civId] || STRINGS[currentLang].civs.greeks;
}

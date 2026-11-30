import { PLATES, CIVILIZATION_LIST, TERRITORIES } from '../data/mapData.js';
import { getLang, getPlateName, getCivText } from '../i18n.js';
import { generateRulebookSnapshots } from '../scene/rulebookRenderer.js';

const RULEBOOK_CONTENT = {
  en: {
    modalTitle: '📖 Official Rulebook & Empire Cards',
    tabRules: '📖 Rulebook',
    tabCards: '🃏 Empire Cards (18)',
    btnPrint: '🖨️ Print / Save PDF',
    btnClose: 'Close',
    coverTitle: 'Tiny Empires',
    coverSub: 'Ancient Civilizations Strategy Board Game • Ages 6+ • 2–4 Players • 15–20 Minutes',
    captionBoard: 'The Ancient World Board: 6 interlocking map tiles, 21 named historic realms, stone roads, golden sea routes & compass rose.',
    captionPieces: 'The Four Ancient Empires: Front = Soldier (1 Army) • Middle = Warship (3 Armies) • Back = Monument (5 Armies).',
    captionBattle: 'Battle Example (Hellas vs. Roma): Red rolls 6, 3 & 2, White rolls 5 & 3 → Compare the 2 highest Red (6, 3) vs. White (5, 3): 6 beats 5 (Defender loses 1), 3 ties 3 (Defender wins ties, Attacker loses 1; Red 2 is ignored).',
    captionAssembly: 'Board Setup: Snap the 6 interlocking map tiles together like a jigsaw puzzle so the raised border frames the outside.',

    boxTitle: 'What’s in the Box',
    boxItems: [
      '<strong>6 Interlocking Map Tiles</strong> forming the Ancient World Board (6 regions, 21 named historic realms)',
      '<strong>4 Civilization Army Sets</strong> (14 Soldiers, 6 Warships &amp; 6 Monuments per empire)',
      '<strong>18 Empire Cards</strong> (6 Soldier, 6 Warship, 6 Monument)',
      '<strong>5 Battle Dice</strong> (3 Crimson Attack Dice + 2 Ivory Defense Dice)',
    ],

    sec1Title: '1. Goal of the Game & Your Army Pieces',
    sec1Intro: `Lead one of four great ancient civilizations—<strong>Ancient Greeks, Roman Empire, Aztec Empire, or Ancient Egyptians</strong>—to expand across the ancient world! Before starting, agree on one of two Victory Modes:`,
    sec1Modes: [
      '<strong>🏆 Quick Conquest (Recommended, 15–20 min):</strong> The first empire to control <strong>12 Realms</strong> wins immediately—even in the middle of a turn!',
      '<strong>👑 World Empire (Classic Mode, 30–40 min):</strong> Conquer all <strong>21 Realms</strong> (or be the last empire remaining on the board).',
    ],
    sec1PiecesNote: `<strong>Army Values &amp; Making Change:</strong> Each empire uses three piece sizes to keep the board neat: <strong>Soldier = 1 Army</strong>, <strong>Warship = 3 Armies</strong>, and <strong>Monument = 5 Armies</strong>. At any time during the game, you may swap pieces of equal value (for example, trade 3 Soldiers for 1 Warship, or 1 Monument for 1 Warship + 2 Soldiers). A realm holding 8 armies can simply display <em>1 Monument (5) + 1 Warship (3)</em>.`,

    sec2Title: '2. Step-by-Step Setup',
    sec2List: [
      '<strong>Assemble the Board:</strong> Snap the 6 interlocking map tiles together like a jigsaw puzzle so the raised frame surrounds the outside and the golden sea routes line up across the tiles.',
      '<strong>Choose Empires &amp; First Player:</strong> Each player picks a civilization and takes its matching Soldiers, Warships, and Monuments. Everyone rolls 1 die—highest roll goes first, then play continues clockwise.',
      '<strong>Divide the 21 Realms:</strong> Deal or pick realms in turn order until all 21 are claimed (<em>2 players:</em> 10 each + 1 neutral realm with 2 armies; <em>3 players:</em> 7 each; <em>4 players:</em> 5 each, and the last player in turn order receives the 21st realm to balance going last).',
      '<strong>Place Starting Armies:</strong> Place <strong>2 armies</strong> on every realm you own. Then each player places <strong>3 extra bonus armies</strong> anywhere on their own realms to strengthen their favorite borders.',
      '<strong>Prepare the Cards:</strong> Shuffle all <strong>18 Empire Cards</strong> and place them face down beside the board.',
    ],

    sec3Title: '3. Phase 1 — Reinforce (Gain & Deploy Armies)',
    sec3Body: `At the start of every turn, calculate your new reinforcements from three sources, then place <strong>all</strong> of them on any realms you currently control (you may stack them all on one border or spread them out):`,
    reinfTableHead: ['Realms Controlled', 'Base Armies Earned'],
    reinfRows: [
      ['1 – 8 Realms', '2 Armies (Minimum)'],
      ['9 – 11 Realms', '3 Armies'],
      ['12 – 14 Realms', '4 Armies'],
      ['15 – 17 Realms', '5 Armies'],
      ['18 – 20 Realms', '6 Armies'],
    ],
    regionBonusIntro: `<strong>Region Bonuses:</strong> If you control <em>every single realm</em> inside a colored region at the start of your turn, add its Region Bonus every round:`,
    regionColHead: ['Ancient Region', 'Realms', 'Bonus / Turn'],
    reinfRuleNote: `<strong>Empire Card Bonus:</strong> During Reinforce, you may also trade in a valid set of <strong>3 Empire Cards</strong> for an immediate <strong>+4 Bonus Armies</strong> (see Section 6). You must finish placing all reinforcements before moving to Phase 2.`,

    sec4Title: '4. Phase 2 — Attack, Dice & Conquest',
    sec4Intro: `Attacking is optional—you may attack as many times as you want, from any number of your realms, in any order, or skip straight to Phase 3.`,
    sec4Rules: [
      '<strong>Requirements to Attack:</strong> Choose one of your realms that has <strong>at least 2 armies</strong> (1 army must always stay behind to guard the realm).',
      '<strong>Valid Targets:</strong> You may attack any rival realm connected to yours by a <strong>raised cobblestone land road</strong> OR by a <strong>harbor pier &amp; golden stepping-stone sea route</strong>.',
      '<strong>World Wrap-Around Route:</strong> The golden stepping stones on the far left of <em>Beringia</em> connect directly to the far right of <em>Scythia</em>—armies can sail across the edge of the world!',
    ],
    diceTableHead: ['Attacker Armies', '🔴 Attacker Rolls', '⚪ Defender Rolls (Always 1 Less, Min 1)'],
    diceRows: [
      ['4 or more armies', '3 Red Dice (Max)', '2 White Dice (1 if Defender has 1 army)'],
      ['3 armies', '2 Red Dice', '1 White Die (1 less than Attacker)'],
      ['2 armies', '1 Red Die (1 stays)', '1 White Die (1 vs. 1)'],
    ],
    diceCallout1: '🔴 6  >  ⚪ 5  →  Defender loses 1 army',
    diceCallout2: '🔴 3  =  ⚪ 3  →  Tie! Defender wins (Attacker loses 1 army)',
    sec4Resolve: `<strong>Resolving Each Roll:</strong> Both players roll simultaneously. The Attacker rolls at most <strong>3 Red dice</strong>, and the Defender always rolls <strong>one fewer White die</strong> (at most 2, and never more than their defending armies)—<em>except when attacking with 1 die, in which case the Defender also rolls 1 die</em>. Compare the <strong>highest Red die against the highest White die</strong>; if the Defender rolled 2 dice, also compare the <strong>2nd-highest Red die against the 2nd-highest White die</strong> (any lowest unpaired Red die is ignored). Higher number wins, and <strong>ties ALWAYS go to the Defender!</strong><br/><br/><strong>Example (3 vs. 2):</strong> Attacker rolls Red <code>6, 3, 2</code> and Defender rolls White <code>5, 3</code>. Compare the 2 highest Red (<code>6, 3</code>) vs. White (<code>5, 3</code>): <code>6 &gt; 5</code> (Defender -1), <code>3 = 3</code> (Attacker -1), and Red <code>2</code> is ignored.<br/><br/><strong>Conquering a Realm:</strong> When the Defender’s last army on a realm is removed, you immediately conquer it! Move <strong>at least 1 army</strong>—and as many as you like, leaving at least 1 behind—from your attacking realm into the newly conquered realm. You may then continue attacking from that realm or any other.<br/><br/><strong>Eliminating an Empire:</strong> If a rival loses their very last realm on the board, they are eliminated from the game (their remaining Empire Cards are placed in the discard pile).`,

    sec5Title: '5. Phase 3 — Fortify (Free Army Reorganization)',
    sec5Body: `After you finish all attacks, you may make <strong>as many Fortify moves as you like</strong> to reposition your forces for defense or your next turn:`,
    sec5Rules: [
      'Choose any of your realms with 2 or more armies and move any number of them (always leaving at least 1 army behind) to another realm you control.',
      '<strong>Connected Friendly Path:</strong> The destination realm does not have to be directly adjacent—your troops may march across <em>any chain of connected friendly realms</em> (including over golden sea bridges), as long as no enemy realm blocks the path!',
      'You may make <strong>unlimited Fortify moves</strong> during Phase 3. When your armies are positioned the way you like, end your turn.',
    ],

    sec6Title: '6. Empire Cards (+4 Bonus Armies!)',
    sec6Rules: [
      '<strong>How to Earn Cards:</strong> If you conquered <strong>at least 1 realm</strong> during your Attack phase, draw <strong>1 Empire Card</strong> face down at the very end of your turn. <em>(Limit: at most 1 card per turn, even if you conquered 2 or more realms!)</em>',
      '<strong>Hand Limit:</strong> You may hold up to <strong>5 cards</strong> in your hand. If you start your turn with 5 cards, you must trade in a set during your Reinforce phase.',
      '<strong>Trading a Set (+4 Armies):</strong> During your <strong>Reinforce Phase</strong>, reveal and discard any valid set of 3 cards to immediately add <strong>+4 Bonus Armies</strong> to your reinforcements:',
    ],
    setEx1: '<strong>3 Matching Emblems:</strong> 3 Soldiers <em>or</em> 3 Warships <em>or</em> 3 Monuments → <strong>+4 Armies</strong>',
    setEx2: '<strong>1 of Each Emblem:</strong> 1 Soldier + 1 Warship + 1 Monument → <strong>+4 Armies</strong>',
    sec6Shuffle: `When the draw pile runs empty, simply shuffle the discard pile to create a new draw deck.`,

    sec7Title: '7. Quick-Reference Turn Checklist & Commander Tips',
    checklist: [
      '<strong>1. Reinforce:</strong> Collect Base Armies + Region Bonuses (+4 if trading 3 Empire Cards) and deploy all of them.',
      '<strong>2. Attack:</strong> Battle neighbors with up to 3 Red vs. 1-less White dice (1v1 when attacking with 1; compare the top 2 Red, ties go to Defender). Move at least 1 army into conquered realms.',
      '<strong>3. Fortify:</strong> Make as many troop marches as you like along connected friendly realms.',
      '<strong>4. Draw Card:</strong> If you conquered at least 1 realm this turn, draw 1 Empire Card. Pass the dice clockwise!',
    ],
    tipsTitle: '💡 Strategy Tips for Young Commanders',
    tips: [
      '<strong>Claim a Small Region Early:</strong> 3-realm regions like <em>Andean Realms</em>, <em>Nile &amp; Carthage</em>, or <em>Southern Seas</em> are easiest to complete for a steady +2 armies every single turn!',
      '<strong>Attack with Strength:</strong> Attacking with 4+ armies lets you roll 3 Red dice (comparing your 2 highest!) while the Defender rolls 1 fewer die—a huge advantage!',
      '<strong>Don’t Forget Fortify:</strong> Pull extra troops out of safe inner realms and move them to your front-line borders before ending your turn!',
    ],

    cardsHeader: 'Empire Cards Deck (18 Cards)',
    cardsTip: '6 Soldier, 6 Warship, and 6 Monument cards. Trade any 3 matching cards or 1 of each during Reinforce for +4 Bonus Armies!',
    cardMeta: {
      soldier: { name: 'SOLDIER', sub: 'Trade 3 matching or 1 of each → +4 Armies', accent: '#b91c1c' },
      ship: { name: 'WARSHIP', sub: 'Trade 3 matching or 1 of each → +4 Armies', accent: '#1d4ed8' },
      monument: { name: 'MONUMENT', sub: 'Trade 3 matching or 1 of each → +4 Armies', accent: '#b45309' },
    },
  },

  gr: {
    modalTitle: '📖 Επίσημοι Κανόνες & Κάρτες Αυτοκρατορίας',
    tabRules: '📖 Βιβλίο Κανόνων',
    tabCards: '🃏 Κάρτες Αυτοκρατορίας (18)',
    btnPrint: '🖨️ Εκτύπωση / PDF',
    btnClose: 'Κλείσιμο',
    coverTitle: 'Μικρές Αυτοκρατορίες',
    coverSub: 'Επιτραπέζιο Στρατηγικής Αρχαίων Πολιτισμών • Ηλικίες 6+ • 2–4 Παίκτες • 15–20 Λεπτά',
    captionBoard: 'Το Ταμπλό του Αρχαίου Κόσμου: 6 κουμπωτά κομμάτια χάρτη, 21 ονοματισμένες ιστορικές περιοχές, πέτρινοι δρόμοι, χρυσές θαλάσσιες γέφυρες & πυξίδα.',
    captionPieces: 'Οι Τέσσερις Αρχαίοι Πολιτισμοί: Μπροστά = Πολεμιστής (1) • Μέση = Πλοίο (3) • Πίσω = Μνημείο (5).',
    captionBattle: 'Παράδειγμα Μάχης (Ελλάς vs Ρώμη): Κόκκινα 6, 3 & 2 εναντίον Άσπρα 5 & 3 → Συγκρίνουμε τα 2 μεγαλύτερα Κόκκινα (6, 3) με τα Άσπρα (5, 3): 6 > 5 (-1 Αμυνόμενος), 3 = 3 (-1 Επιτιθέμενος· το 2 αγνοείται).',
    captionAssembly: 'Συναρμολόγηση Ταμπλό: Κουμπώστε τα 6 κομμάτια του χάρτη μεταξύ τους σαν παζλ ώστε το ανάγλυφο πλαίσιο να περιβάλλει το ταμπλό.',

    boxTitle: 'Περιεχόμενα Παιχνιδιού',
    boxItems: [
      '<strong>6 Κουμπωτά Κομμάτια Χάρτη</strong> που σχηματίζουν το Ταμπλό του Αρχαίου Κόσμου (6 ήπειροι, 21 ονοματισμένες περιοχές)',
      '<strong>4 Σετ Πολιτισμών</strong> (14 Πολεμιστές, 6 Πλοία &amp; 6 Μνημεία ανά πολιτισμό)',
      '<strong>18 Κάρτες Αυτοκρατορίας</strong> (6 Πολεμιστές, 6 Πλοία, 6 Μνημεία)',
      '<strong>5 Ζάρια Μάχης</strong> (3 Κόκκινα Επίθεσης + 2 Άσπρα Άμυνας)',
    ],

    sec1Title: '1. Σκοπός του Παιχνιδιού & Αξία Πιονιών',
    sec1Intro: `Οδήγησε έναν από τους τέσσερις μεγάλους αρχαίους πολιτισμούς—<strong>Αρχαίοι Έλληνες, Ρωμαϊκή Αυτοκρατορία, Αυτοκρατορία Αζτέκων ή Αρχαίοι Αιγύπτιοι</strong>—στην κυριαρχία! Πριν ξεκινήσετε, επιλέξτε τρόπο νίκης:`,
    sec1Modes: [
      '<strong>🏆 Γρήγορη Νίκη (Προτείνεται, 15–20 λεπτά):</strong> Ο πρώτος πολιτισμός που θα ελέγξει <strong>12 Περιοχές</strong> κερδίζει αμέσως—ακόμα και στη μέση του γύρου του!',
      '<strong>👑 Παγκόσμια Κυριαρχία (Κλασικό, 30–40 λεπτά):</strong> Κατέκτησε και τις <strong>21 Περιοχές</strong> (ή μείνε ο τελευταίος πολιτισμός στο ταμπλό).',
    ],
    sec1PiecesNote: `<strong>Αξία Πιονιών &amp; Ανταλλαγές:</strong> Κάθε πολιτισμός έχει τρία μεγέθη πιονιών για να μένει καθαρό το ταμπλό: <strong>Πολεμιστής = 1 Στρατός</strong>, <strong>Πλοίο = 3 Στρατοί</strong> και <strong>Μνημείο = 5 Στρατοί</strong>. Οποτεδήποτε κατά τη διάρκεια του παιχνιδιού μπορείτε να αλλάζετε πιόνια ίσης αξίας (π.χ. 3 Πολεμιστές για 1 Πλοίο, ή 1 Μνημείο για 1 Πλοίο + 2 Πολεμιστές). Μια περιοχή με 8 στρατούς δείχνει απλώς <em>1 Μνημείο (5) + 1 Πλοίο (3)</em>.`,

    sec2Title: '2. Προετοιμασία Βήμα-Βήμα',
    sec2List: [
      '<strong>Συναρμολόγηση Ταμπλό:</strong> Κουμπώστε τα 6 κομμάτια του χάρτη μεταξύ τους σαν παζλ ώστε το ανάγλυφο πλαίσιο να περιβάλλει το ταμπλό και οι χρυσές θαλάσσιες διαδρομές να ευθυγραμμίζονται.',
      '<strong>Επιλογή Πολιτισμού &amp; Πρώτος Παίκτης:</strong> Κάθε παίκτης διαλέγει έναν πολιτισμό και παίρνει τους Πολεμιστές, τα Πλοία και τα Μνημεία του. Όλοι ρίχνουν 1 ζάρι—ο μεγαλύτερος αριθμός παίζει πρώτος και η σειρά συνεχίζει δεξιόστροφα.',
      '<strong>Μοίρασμα των 21 Περιοχών:</strong> Μοιράστε τις 21 περιοχές ισότιμα (<em>2 παίκτες:</em> από 10 + 1 ουδέτερη με 2 στρατούς· <em>3 παίκτες:</em> από 7· <em>4 παίκτες:</em> από 5, και ο τελευταίος παίκτης στη σειρά παίρνει την 21η περιοχή για ισορροπία).',
      '<strong>Αρχικοί Στρατοί:</strong> Τοποθετήστε <strong>2 στρατούς</strong> σε κάθε περιοχή σας. Στη συνέχεια κάθε παίκτης τοποθετεί <strong>3 επιπλέον στρατούς</strong> σε όποιες δικές του περιοχές θέλει για να ενισχύσει τα σύνορά του.',
      '<strong>Κάρτες:</strong> Ανακατέψτε τις <strong>18 Κάρτες Αυτοκρατορίας</strong> και βάλτε τες κλειστές δίπλα στο ταμπλό.',
    ],

    sec3Title: '3. Φάση 1 — Ενίσχυση (Νέοι Στρατοί)',
    sec3Body: `Στην αρχή κάθε γύρου σου, υπολόγισε τους νέους στρατούς σου από τρεις πηγές και τοποθέτησέ τους <strong>όλους</strong> σε δικές σου περιοχές (όλους μαζί σε ένα σύνορο ή μοιρασμένους όπου θέλεις):`,
    reinfTableHead: ['Περιοχές που Ελέγχεις', 'Βασικοί Στρατοί'],
    reinfRows: [
      ['1 – 8 Περιοχές', '2 Στρατοί (Ελάχιστο)'],
      ['9 – 11 Περιοχές', '3 Στρατοί'],
      ['12 – 14 Περιοχές', '4 Στρατοί'],
      ['15 – 17 Περιοχές', '5 Στρατοί'],
      ['18 – 20 Περιοχές', '6 Στρατοί'],
    ],
    regionBonusIntro: `<strong>Μπόνους Ηπείρου:</strong> Αν στην αρχή του γύρου σου ελέγχεις <em>όλες τις περιοχές</em> μιας χρωματιστής ηπείρου, κερδίζεις το μπόνους της σε κάθε γύρο:`,
    regionColHead: ['Αρχαία Ήπειρος', 'Περιοχές', 'Μπόνους / Γύρο'],
    reinfRuleNote: `<strong>Μπόνους Καρτών:</strong> Κατά την Ενίσχυση μπορείς επίσης να ανταλλάξεις ένα σετ από <strong>3 Κάρτες Αυτοκρατορίας</strong> για <strong>+4 Επιπλέον Στρατούς</strong> (βλ. Ενότητα 6). Πρέπει να τοποθετήσεις όλους τους νέους στρατούς πριν πας στη Φάση 2.`,

    sec4Title: '4. Φάση 2 — Επίθεση, Ζάρια & Κατάκτηση',
    sec4Intro: `Η επίθεση είναι προαιρετική—μπορείς να επιτεθείς όσες φορές θέλεις, από όποιες περιοχές σου θέλεις, με όποια σειρά θέλεις, ή να περάσεις κατευθείαν στη Φάση 3.`,
    sec4Rules: [
      '<strong>Προϋπόθεση Επίθεσης:</strong> Διάλεξε μια δική σου περιοχή με <strong>τουλάχιστον 2 στρατούς</strong> (1 στρατός πρέπει πάντα να μένει πίσω ως φρουρά).',
      '<strong>Έγκυροι Στόχοι:</strong> Μπορείς να επιτεθείς σε οποιαδήποτε εχθρική περιοχή συνδέεται με τη δική σου μέσω <strong>ανάγλυφου πέτρινου δρόμου</strong> Ή μέσω <strong>λιμανιού &amp; χρυσής θαλάσσιας γέφυρας</strong>.',
      '<strong>Περίπλους του Κόσμου:</strong> Οι χρυσές θαλάσσιες πέτρες στο αριστερό άκρο της <em>Βεριγγίας</em> ενώνονται απευθείας με το δεξί άκρο της <em>Σκυθίας</em>—οι στρατοί μπορούν να πλεύσουν από τη μία άκρη του χάρτη στην άλλη!',
    ],
    diceTableHead: ['Στρατοί Επιτιθέμενου', '🔴 Επιτιθέμενος', '⚪ Αμυνόμενος (Πάντα 1 Λιγότερο, Ελάχ. 1)'],
    diceRows: [
      ['4 ή περισσότεροι', '3 Κόκκινα Ζάρια (Μέγ.)', '2 Άσπρα Ζάρια (1 αν έχει 1 στρατό)'],
      ['3 στρατοί', '2 Κόκκινα Ζάρια', '1 Άσπρο Ζάρι (1 λιγότερο)'],
      ['2 στρατοί', '1 Κόκκινο Ζάρι (1 μένει)', '1 Άσπρο Ζάρι (1 εναντίον 1)'],
    ],
    diceCallout1: '🔴 6  >  ⚪ 5  →  Ο Αμυνόμενος χάνει 1 στρατό',
    diceCallout2: '🔴 3  =  ⚪ 3  →  Ισοπαλία! Κερδίζει ο Αμυνόμενος (Επιτιθέμενος -1)',
    sec4Resolve: `<strong>Επίλυση Μάχης:</strong> Οι δύο παίκτες ρίχνουν τα ζάρια ταυτόχρονα. Ο Επιτιθέμενος ρίχνει έως <strong>3 Κόκκινα ζάρια</strong> και ο Αμυνόμενος ρίχνει πάντα <strong>ένα ζάρι λιγότερο</strong> (έως 2, και ποτέ περισσότερα από τους στρατούς του)—<em>εκτός αν η επίθεση γίνεται με 1 ζάρι, οπότε και ο Αμυνόμενος ρίχνει 1</em>. Συγκρίνετε το <strong>μεγαλύτερο Κόκκινο με το μεγαλύτερο Άσπρο</strong>· αν ο Αμυνόμενος έριξε 2 ζάρια, συγκρίνετε και το <strong>2ο μεγαλύτερο Κόκκινο με το 2ο Άσπρο</strong> (το μικρότερο Κόκκινο αγνοείται). Ο μεγαλύτερος αριθμός κερδίζει και <strong>στις ισοπαλίες κερδίζει ΠΑΝΤΑ ο Αμυνόμενος!</strong><br/><br/><strong>Παράδειγμα (3 εναντίον 2):</strong> Ο Επιτιθέμενος φέρνει Κόκκινα <code>6, 3, 2</code> και ο Αμυνόμενος Άσπρα <code>5, 3</code>. Συγκρίνουμε τα 2 μεγαλύτερα Κόκκινα (<code>6, 3</code>) με τα Άσπρα (<code>5, 3</code>): <code>6 &gt; 5</code> (-1 Αμυνόμενος), <code>3 = 3</code> (-1 Επιτιθέμενος), ενώ το <code>2</code> αγνοείται.<br/><br/><strong>Κατάκτηση Περιοχής:</strong> Όταν φύγει ο τελευταίος αμυνόμενος, κατακτάς αμέσως την περιοχή! Μετακίνησε <strong>τουλάχιστον 1 στρατό</strong>—και όσους άλλους θέλεις, αφήνοντας πάντα τουλάχιστον 1 πίσω—στη νέα περιοχή σου. Μπορείς να συνεχίσεις επιθέσεις από εκεί ή από αλλού.<br/><br/><strong>Αποκλεισμός Πολιτισμού:</strong> Αν ένας αντίπαλος χάσει και την τελευταία του περιοχή, αποκλείεται από το παιχνίδι (οι κάρτες του μπαίνουν στα σκάρτα).`,

    sec5Title: '5. Φάση 3 — Οχύρωση (Ελεύθερες Μετακινήσεις)',
    sec5Body: `Αφού τελειώσεις τις επιθέσεις σου, μπορείς να κάνεις <strong>όσες κινήσεις Οχύρωσης θέλεις</strong> για να οργανώσεις την άμυνά σου:`,
    sec5Rules: [
      'Διάλεξε οποιαδήποτε δική σου περιοχή με 2+ στρατούς και μετακίνησε όσους θέλεις (αφήνοντας πάντα τουλάχιστον 1 πίσω) σε άλλη δική σου περιοχή.',
      '<strong>Συνδεδεμένη Φιλική Διαδρομή:</strong> Ο προορισμός δεν χρειάζεται να είναι δίπλα—οι στρατοί σου μπορούν να διασχίσουν <em>οποιαδήποτε αλυσίδα δικών σου συνδεδεμένων περιοχών</em> (και μέσα από χρυσές θαλάσσιες γέφυρες), αρκεί να μην παρεμβάλλεται εχθρική περιοχή!',
      'Μπορείς να κάνεις <strong>όσες μετακινήσεις θέλεις</strong> στη Φάση 3. Όταν είσαι έτοιμος, τελείωσε τον γύρο σου.',
    ],

    sec6Title: '6. Κάρτες Αυτοκρατορίας (+4 Μπόνους Στρατοί!)',
    sec6Rules: [
      '<strong>Πώς Κερδίζεις Κάρτες:</strong> Αν κατέκτησες <strong>τουλάχιστον 1 περιοχή</strong> στη φάση Επίθεσης, τράβηξε <strong>1 Κάρτα Αυτοκρατορίας</strong> στο τέλος του γύρου σου. <em>(Όριο: το πολύ 1 κάρτα ανά γύρο, ακόμα κι αν κατέκτησες 2 ή περισσότερες περιοχές!)</em>',
      '<strong>Όριο Χεριού:</strong> Μπορείς να κρατάς έως <strong>5 κάρτες</strong>. Αν ξεκινήσεις τον γύρο σου με 5 κάρτες, πρέπει να ανταλλάξεις ένα σετ στη φάση Ενίσχυσης.',
      '<strong>Ανταλλαγή Σετ (+4 Στρατοί):</strong> Κατά τη φάση <strong>Ενίσχυσης</strong>, φανέρωσε και δώσε ένα έγκυρο σετ 3 καρτών για να κερδίσεις αμέσως <strong>+4 Επιπλέον Στρατούς</strong>:',
    ],
    setEx1: '<strong>3 Ίδια Εμβλήματα:</strong> 3 Πολεμιστές <em>ή</em> 3 Πλοία <em>ή</em> 3 Μνημεία → <strong>+4 Στρατοί</strong>',
    setEx2: '<strong>1 από Κάθε Έμβλημα:</strong> 1 Πολεμιστής + 1 Πλοίο + 1 Μνημείο → <strong>+4 Στρατοί</strong>',
    sec6Shuffle: `Όταν τελειώσει η στοίβα των καρτών, ανακατέψτε τα σκάρτα για να φτιάξετε νέα τράπουλα.`,

    sec7Title: '7. Σύνοψη Γύρου & Συμβουλές Στρατηγικής',
    checklist: [
      '<strong>1. Ενίσχυση:</strong> Πάρε Βασικούς Στρατούς + Μπόνους Ηπείρου (+4 αν δώσεις 3 Κάρτες) και τοποθέτησέ τους όλους.',
      '<strong>2. Επίθεση:</strong> Πολέμησε γειτονικές περιοχές με έως 3 Κόκκινα vs 1 λιγότερο Άσπρο ζάρι (1v1 όταν επιτίθεσαι με 1· συγκρίνουμε τα 2 μεγαλύτερα, ισοπαλίες στον Αμυνόμενο). Μπες με τουλάχιστον 1 στρατό όταν κατακτάς.',
      '<strong>3. Οχύρωση:</strong> Κάνε όσες μετακινήσεις στρατών θέλεις μέσα από δικές σου συνδεδεμένες περιοχές.',
      '<strong>4. Τράβηγμα Κάρτας:</strong> Αν κατέκτησες τουλάχιστον 1 περιοχή, τράβηξε 1 Κάρτα Αυτοκρατορίας. Δώσε τα ζάρια στον επόμενο παίκτη!',
    ],
    tipsTitle: '💡 Συμβουλές για Νέους Στρατηγούς',
    tips: [
      '<strong>Κλείσε Γρήγορα μια Μικρή Ήπειρο:</strong> Οι ήπειροι των 3 περιοχών (<em>Βασίλεια Άνδεων</em>, <em>Νείλος &amp; Καρχηδόνα</em>, <em>Νότιες Θάλασσες</em>) κατακτώνται πιο εύκολα και δίνουν +2 στρατούς σε κάθε γύρο!',
      '<strong>Επιτέσου με Υπεροχή:</strong> Με 4+ στρατούς ρίχνεις 3 Κόκκινα ζάρια (και κρατάς τα 2 μεγαλύτερα!) ενώ ο Αμυνόμενος ρίχνει 1 λιγότερο—μεγάλο πλεονέκτημα!',
      '<strong>Μην Ξεχνάς την Οχύρωση:</strong> Φέρε τους στρατούς από τις ασφαλείς εσωτερικές περιοχές σου μπροστά στα σύνορα πριν τελειώσεις τον γύρο σου!',
    ],

    cardsHeader: 'Τράπουλα Καρτών Αυτοκρατορίας (18 Κάρτες)',
    cardsTip: '6 Πολεμιστές, 6 Πλοία και 6 Μνημεία. Ανταλλάξτε 3 ίδιες κάρτες ή 1 από κάθε είδος κατά την Ενίσχυση για +4 Επιπλέον Στρατούς!',
    cardMeta: {
      soldier: { name: 'ΠΟΛΕΜΙΣΤΗΣ', sub: '3 ίδια ή 1 από κάθε είδος → +4 Στρατοί', accent: '#b91c1c' },
      ship: { name: 'ΠΛΟΙΟ', sub: '3 ίδια ή 1 από κάθε είδος → +4 Στρατοί', accent: '#1d4ed8' },
      monument: { name: 'ΜΝΗΜΕΙΟ', sub: '3 ίδια ή 1 από κάθε είδος → +4 Στρατοί', accent: '#b45309' },
    },
  },
};

export class RulebookUI {
  constructor() {
    this.modal = document.getElementById('modal-rulebook');
    this.titleEl = document.getElementById('rulebook-modal-title');
    this.tabRulesBtn = document.getElementById('tab-rulebook-rules');
    this.tabCardsBtn = document.getElementById('tab-rulebook-cards');
    this.printBtn = document.getElementById('btn-print-rulebook');
    this.closeBtn = document.getElementById('btn-close-rulebook');
    this.bodyEl = document.getElementById('rulebook-body');

    this.activeTab = 'rules';
    this.bindEvents();
  }

  bindEvents() {
    this.tabRulesBtn.addEventListener('click', () => {
      this.activeTab = 'rules';
      this.render();
    });
    this.tabCardsBtn.addEventListener('click', () => {
      this.activeTab = 'cards';
      this.render();
    });
    this.closeBtn.addEventListener('click', () => this.close());
    this.printBtn.addEventListener('click', () => this.printBooklet());

    this.modal.addEventListener('click', (e) => {
      if (e.target === this.modal) this.close();
    });
  }

  open(tab = 'rules') {
    this.activeTab = tab;
    this.render();
    this.modal.classList.remove('hidden');
  }

  close() {
    this.modal.classList.add('hidden');
  }

  buildRulesHTML(shots) {
    const lang = getLang();
    const c = RULEBOOK_CONTENT[lang];

    const civCardsHtml = CIVILIZATION_LIST.map((civ) => {
      const ct = getCivText(civ.id);
      return `
        <div class="rb-civ-chip" style="border-color:${civ.color}">
          <div class="rb-civ-head" style="color:${civ.color}">${civ.icon} ${ct.name}</div>
          <div class="rb-civ-units">${civ.pieces.pawn.icon} ${ct.pawn} (1) · ${civ.pieces.ship.icon} ${ct.ship} (3) · ${civ.pieces.castle.icon} ${ct.castle} (5)</div>
        </div>
      `;
    }).join('');

    const reinfTableRows = c.reinfRows
      .map(([col1, col2]) => `<tr><td>${col1}</td><td><strong>${col2}</strong></td></tr>`)
      .join('');

    const regionTableRows = PLATES.map((p) => {
      const count = TERRITORIES.filter((tr) => tr.continent === p.id).length;
      return `
        <tr>
          <td><span class="rb-swatch" style="background:${p.color}"></span> <strong>${getPlateName(p.id)}</strong></td>
          <td>${count}</td>
          <td><strong>+${p.bonus}</strong></td>
        </tr>
      `;
    }).join('');

    const diceTableRows = c.diceRows
      .map(([a, b, d]) => `<tr><td><strong>${a}</strong></td><td>${b}</td><td>${d}</td></tr>`)
      .join('');

    return `
      <!-- COVER & COMPONENTS -->
      <div class="rb-page rb-cover">
        <div class="rb-cover-caption" style="margin-bottom: 10px;">
          <h2>${c.coverTitle}</h2>
          <p>${c.coverSub}</p>
        </div>
        <img src="${shots.boardOverview}" alt="Ancient World Board" class="rb-hero-img" />
        <p class="rb-fig-caption">${c.captionBoard}</p>
        <div class="rb-callout-box">
          <h4>📦 ${c.boxTitle}</h4>
          <ul class="rb-bullet-list">
            ${c.boxItems.map((item) => `<li>${item}</li>`).join('')}
          </ul>
        </div>
      </div>

      <!-- SECTION 1: GOAL & ARMIES -->
      <div class="rb-page">
        <h3>${c.sec1Title}</h3>
        <p>${c.sec1Intro}</p>
        <ul class="rb-bullet-list" style="margin: 8px 0 12px;">
          ${c.sec1Modes.map((m) => `<li>${m}</li>`).join('')}
        </ul>
        <img src="${shots.piecesLineup}" alt="The Four Ancient Empires Pieces" class="rb-inline-img" />
        <p class="rb-fig-caption">${c.captionPieces}</p>
        <p>${c.sec1PiecesNote}</p>
        <div class="rb-civ-grid">${civCardsHtml}</div>
      </div>

      <!-- SECTION 2: SETUP -->
      <div class="rb-page">
        <h3>${c.sec2Title}</h3>
        <img src="${shots.assemblyView}" alt="Board Assembly" class="rb-inline-img" />
        <p class="rb-fig-caption">${c.captionAssembly}</p>
        <ol class="rb-num-list">
          ${c.sec2List.map((s) => `<li>${s}</li>`).join('')}
        </ol>
      </div>

      <!-- SECTION 3: PHASE 1 REINFORCE -->
      <div class="rb-page">
        <h3>${c.sec3Title}</h3>
        <p>${c.sec3Body}</p>
        <div class="rb-tables-split">
          <table class="rb-table">
            <thead><tr><th>${c.reinfTableHead[0]}</th><th>${c.reinfTableHead[1]}</th></tr></thead>
            <tbody>${reinfTableRows}</tbody>
          </table>
          <table class="rb-table">
            <thead><tr><th>${c.regionColHead[0]}</th><th>${c.regionColHead[1]}</th><th>${c.regionColHead[2]}</th></tr></thead>
            <tbody>${regionTableRows}</tbody>
          </table>
        </div>
        <p style="margin-top: 8px;">${c.regionBonusIntro}</p>
        <div class="rb-callout-box" style="margin-top: 8px;">
          <p style="margin:0;">${c.reinfRuleNote}</p>
        </div>
      </div>

      <!-- SECTION 4: PHASE 2 ATTACK & DICE -->
      <div class="rb-page">
        <h3>${c.sec4Title}</h3>
        <p>${c.sec4Intro}</p>
        <ul class="rb-bullet-list" style="margin: 8px 0 12px;">
          ${c.sec4Rules.map((r) => `<li>${r}</li>`).join('')}
        </ul>
        <table class="rb-table" style="margin-bottom: 12px;">
          <thead><tr><th>${c.diceTableHead[0]}</th><th>${c.diceTableHead[1]}</th><th>${c.diceTableHead[2]}</th></tr></thead>
          <tbody>${diceTableRows}</tbody>
        </table>
        <img src="${shots.battleScene}" alt="Battle and Dice Example" class="rb-inline-img" />
        <p class="rb-fig-caption">${c.captionBattle}</p>
        <div class="rb-dice-callouts">
          <div class="rb-dice-pill win">${c.diceCallout1}</div>
          <div class="rb-dice-pill tie">${c.diceCallout2}</div>
        </div>
        <p>${c.sec4Resolve}</p>
      </div>

      <!-- SECTION 5: PHASE 3 FORTIFY -->
      <div class="rb-page">
        <h3>${c.sec5Title}</h3>
        <p>${c.sec5Body}</p>
        <ul class="rb-bullet-list" style="margin-top: 8px;">
          ${c.sec5Rules.map((r) => `<li>${r}</li>`).join('')}
        </ul>
      </div>

      <!-- SECTION 6: EMPIRE CARDS -->
      <div class="rb-page">
        <h3>${c.sec6Title}</h3>
        <div class="rb-card-trio">
          <div class="rb-mini-card" style="border-color:#b91c1c">
            <img src="${shots.cardSoldier}" alt="Soldier Emblem" />
            <strong>${c.cardMeta.soldier.name}</strong>
          </div>
          <div class="rb-mini-card" style="border-color:#1d4ed8">
            <img src="${shots.cardShip}" alt="Warship Emblem" />
            <strong>${c.cardMeta.ship.name}</strong>
          </div>
          <div class="rb-mini-card" style="border-color:#b45309">
            <img src="${shots.cardMonument}" alt="Monument Emblem" />
            <strong>${c.cardMeta.monument.name}</strong>
          </div>
        </div>
        <ul class="rb-bullet-list" style="margin-bottom: 10px;">
          ${c.sec6Rules.map((r) => `<li>${r}</li>`).join('')}
        </ul>
        <div class="rb-callout-box">
          <p style="margin-bottom: 4px;">✅ ${c.setEx1}</p>
          <p style="margin-bottom: 4px;">✅ ${c.setEx2}</p>
          <p style="margin:0; font-size: 12px; color:#5c4a30;">${c.sec6Shuffle}</p>
        </div>
      </div>

      <!-- SECTION 7: QUICK REFERENCE & TIPS -->
      <div class="rb-page">
        <h3>${c.sec7Title}</h3>
        <div class="rb-callout-box" style="margin-bottom: 12px;">
          <ul class="rb-bullet-list">
            ${c.checklist.map((step) => `<li>${step}</li>`).join('')}
          </ul>
        </div>
        <h4 class="rb-subhead">${c.tipsTitle}</h4>
        <ul class="rb-bullet-list">
          ${c.tips.map((tip) => `<li>${tip}</li>`).join('')}
        </ul>
      </div>
    `;
  }

  buildPrintableCardsHTML(shots) {
    const lang = getLang();
    const c = RULEBOOK_CONTENT[lang];
    const deckOrder = [
      ...Array(6).fill('soldier'),
      ...Array(6).fill('ship'),
      ...Array(6).fill('monument'),
    ];
    const imgByType = {
      soldier: shots.cardSoldier,
      ship: shots.cardShip,
      monument: shots.cardMonument,
    };

    const cardsHtml = deckOrder
      .map((type, idx) => {
        const m = c.cardMeta[type];
        return `
          <div class="print-card" style="--card-accent:${m.accent}">
            <div class="print-card-inner">
              <div class="print-card-top">
                <span>${c.coverTitle}</span>
                <span class="print-card-num">#${idx + 1}</span>
              </div>
              <img src="${imgByType[type]}" alt="${m.name}" class="print-card-render" />
              <div class="print-card-name">${m.name}</div>
              <div class="print-card-sub">${m.sub}</div>
            </div>
          </div>
        `;
      })
      .join('');

    return `
      <div class="rb-page">
        <h3>${c.cardsHeader}</h3>
        <p>${c.cardsTip}</p>
        <div class="print-cards-grid">${cardsHtml}</div>
      </div>
    `;
  }

  render() {
    const lang = getLang();
    const c = RULEBOOK_CONTENT[lang];
    this.titleEl.textContent = c.modalTitle;
    this.tabRulesBtn.textContent = c.tabRules;
    this.tabCardsBtn.textContent = c.tabCards;
    this.printBtn.textContent = c.btnPrint;
    this.closeBtn.textContent = c.btnClose;

    this.tabRulesBtn.classList.toggle('active', this.activeTab === 'rules');
    this.tabCardsBtn.classList.toggle('active', this.activeTab === 'cards');

    const shots = generateRulebookSnapshots();
    this.bodyEl.innerHTML =
      this.activeTab === 'rules'
        ? this.buildRulesHTML(shots)
        : this.buildPrintableCardsHTML(shots);
  }

  /**
   * Build exact full-bleed A4 pages (210mm x 297mm) for Print / Save PDF:
   * 5 balanced full-page Rulebook sheets + 2 full-page 3x3 Empire Card sheets (18 cards total).
   */
  buildPrintPagesHTML(shots) {
    const lang = getLang();
    const c = RULEBOOK_CONTENT[lang];
    const pageWord = lang === 'gr' ? 'Σελίδα' : 'Page';
    const ofWord = lang === 'gr' ? 'από' : 'of';
    const totalPages = 7;

    const civCardsHtml = CIVILIZATION_LIST.map((civ) => {
      const ct = getCivText(civ.id);
      return `
        <div class="rb-civ-chip" style="border-color:${civ.color}">
          <div class="rb-civ-head" style="color:${civ.color}">${civ.icon} ${ct.name}</div>
          <div class="rb-civ-units">${civ.pieces.pawn.icon} ${ct.pawn} (1) · ${civ.pieces.ship.icon} ${ct.ship} (3) · ${civ.pieces.castle.icon} ${ct.castle} (5)</div>
        </div>
      `;
    }).join('');

    const reinfTableRows = c.reinfRows
      .map(([col1, col2]) => `<tr><td>${col1}</td><td><strong>${col2}</strong></td></tr>`)
      .join('');

    const regionTableRows = PLATES.map((p) => {
      const count = TERRITORIES.filter((tr) => tr.continent === p.id).length;
      return `
        <tr>
          <td><span class="rb-swatch" style="background:${p.color}"></span> <strong>${getPlateName(p.id)}</strong></td>
          <td>${count}</td>
          <td><strong>+${p.bonus}</strong></td>
        </tr>
      `;
    }).join('');

    const diceTableRows = c.diceRows
      .map(([a, b, d]) => `<tr><td><strong>${a}</strong></td><td>${b}</td><td>${d}</td></tr>`)
      .join('');

    const deckOrder = [
      ...Array(6).fill('soldier'),
      ...Array(6).fill('ship'),
      ...Array(6).fill('monument'),
    ];
    const imgByType = {
      soldier: shots.cardSoldier,
      ship: shots.cardShip,
      monument: shots.cardMonument,
    };

    const renderCardBatch = (startIdx, endIdx) =>
      deckOrder
        .slice(startIdx, endIdx)
        .map((type, i) => {
          const idx = startIdx + i;
          const m = c.cardMeta[type];
          return `
            <div class="print-card" style="--card-accent:${m.accent}">
              <div class="print-card-inner">
                <div class="print-card-top">
                  <span>${c.coverTitle}</span>
                  <span class="print-card-num">#${idx + 1}</span>
                </div>
                <img src="${imgByType[type]}" alt="${m.name}" class="print-card-render" />
                <div class="print-card-name">${m.name}</div>
                <div class="print-card-sub">${m.sub}</div>
              </div>
            </div>
          `;
        })
        .join('');

    const footer = (num) =>
      `<footer class="a4-footer"><span>${c.coverTitle}</span><span>${pageWord} ${num} ${ofWord} ${totalPages}</span></footer>`;

    return `
      <!-- A4 PAGE 1: COVER & COMPONENTS -->
      <section class="a4-sheet cover-sheet">
        <div class="a4-frame">
          <div class="cover-banner">
            <div class="cover-emblem">🏛️ ⚔️ ⛵</div>
            <h1>${c.coverTitle}</h1>
            <p class="cover-sub">${c.coverSub}</p>
          </div>
          <div class="cover-art-wrap">
            <img src="${shots.boardOverview}" alt="Ancient World Board" class="hero-img" />
            <p class="fig-caption">${c.captionBoard}</p>
          </div>
          <div class="callout-box">
            <h4>📦 ${c.boxTitle}</h4>
            <ul class="bullet-list">
              ${c.boxItems.map((item) => `<li>${item}</li>`).join('')}
            </ul>
          </div>
          ${footer(1)}
        </div>
      </section>

      <!-- A4 PAGE 2: GOAL & THE FOUR ANCIENT EMPIRES -->
      <section class="a4-sheet">
        <div class="a4-frame">
          <div class="sheet-body">
            <h3>${c.sec1Title}</h3>
            <p>${c.sec1Intro}</p>
            <div class="callout-box" style="margin: 10px 0;">
              <ul class="bullet-list">
                ${c.sec1Modes.map((m) => `<li>${m}</li>`).join('')}
              </ul>
            </div>
            <img src="${shots.piecesLineup}" alt="The Four Ancient Empires" class="inline-img tall-img" />
            <p class="fig-caption">${c.captionPieces}</p>
            <p style="margin-bottom: 10px;">${c.sec1PiecesNote}</p>
            <div class="civ-grid">${civCardsHtml}</div>
          </div>
          ${footer(2)}
        </div>
      </section>

      <!-- A4 PAGE 3: SETUP & PHASE 1 REINFORCE -->
      <section class="a4-sheet">
        <div class="a4-frame">
          <div class="sheet-body">
            <h3>${c.sec2Title}</h3>
            <img src="${shots.assemblyView}" alt="Board Assembly" class="inline-img med-img" />
            <p class="fig-caption">${c.captionAssembly}</p>
            <ol class="num-list" style="margin-bottom: 14px;">
              ${c.sec2List.map((s) => `<li>${s}</li>`).join('')}
            </ol>

            <h3>${c.sec3Title}</h3>
            <p style="margin-bottom: 8px;">${c.sec3Body}</p>
            <div class="tables-split">
              <table class="rb-table">
                <thead><tr><th>${c.reinfTableHead[0]}</th><th>${c.reinfTableHead[1]}</th></tr></thead>
                <tbody>${reinfTableRows}</tbody>
              </table>
              <table class="rb-table">
                <thead><tr><th>${c.regionColHead[0]}</th><th>${c.regionColHead[1]}</th><th>${c.regionColHead[2]}</th></tr></thead>
                <tbody>${regionTableRows}</tbody>
              </table>
            </div>
            <div class="callout-box" style="margin-top: 8px;">
              <p style="margin:0;">${c.reinfRuleNote}</p>
            </div>
          </div>
          ${footer(3)}
        </div>
      </section>

      <!-- A4 PAGE 4: PHASE 2 ATTACK, DICE & CONQUEST -->
      <section class="a4-sheet">
        <div class="a4-frame">
          <div class="sheet-body">
            <h3>${c.sec4Title}</h3>
            <p style="margin-bottom: 6px;">${c.sec4Intro}</p>
            <ul class="bullet-list" style="margin-bottom: 10px;">
              ${c.sec4Rules.map((r) => `<li>${r}</li>`).join('')}
            </ul>
            <table class="rb-table" style="margin-bottom: 10px;">
              <thead><tr><th>${c.diceTableHead[0]}</th><th>${c.diceTableHead[1]}</th><th>${c.diceTableHead[2]}</th></tr></thead>
              <tbody>${diceTableRows}</tbody>
            </table>
            <img src="${shots.battleScene}" alt="Battle and Dice Example" class="inline-img med-img" />
            <p class="fig-caption">${c.captionBattle}</p>
            <div class="dice-callouts">
              <div class="dice-pill win">${c.diceCallout1}</div>
              <div class="dice-pill tie">${c.diceCallout2}</div>
            </div>
            <p>${c.sec4Resolve}</p>
          </div>
          ${footer(4)}
        </div>
      </section>

      <!-- A4 PAGE 5: FORTIFY, EMPIRE CARDS & TURN SUMMARY -->
      <section class="a4-sheet">
        <div class="a4-frame">
          <div class="sheet-body">
            <h3>${c.sec5Title}</h3>
            <p style="margin-bottom: 6px;">${c.sec5Body}</p>
            <ul class="bullet-list" style="margin-bottom: 12px;">
              ${c.sec5Rules.map((r) => `<li>${r}</li>`).join('')}
            </ul>

            <h3>${c.sec6Title}</h3>
            <div class="card-trio">
              <div class="mini-card" style="border-color:#b91c1c">
                <img src="${shots.cardSoldier}" alt="Soldier" />
                <strong>${c.cardMeta.soldier.name}</strong>
              </div>
              <div class="mini-card" style="border-color:#1d4ed8">
                <img src="${shots.cardShip}" alt="Warship" />
                <strong>${c.cardMeta.ship.name}</strong>
              </div>
              <div class="mini-card" style="border-color:#b45309">
                <img src="${shots.cardMonument}" alt="Monument" />
                <strong>${c.cardMeta.monument.name}</strong>
              </div>
            </div>
            <ul class="bullet-list" style="margin-bottom: 8px;">
              ${c.sec6Rules.map((r) => `<li>${r}</li>`).join('')}
            </ul>
            <div class="callout-box" style="margin-bottom: 12px;">
              <p style="margin:0 0 3px;">✅ ${c.setEx1}</p>
              <p style="margin:0 0 3px;">✅ ${c.setEx2}</p>
              <p style="margin:0; font-size:11px; color:#5c4a30;">${c.sec6Shuffle}</p>
            </div>

            <h3>${c.sec7Title}</h3>
            <div class="callout-box" style="margin-bottom: 8px;">
              <ul class="bullet-list">
                ${c.checklist.map((step) => `<li>${step}</li>`).join('')}
              </ul>
            </div>
            <h4>${c.tipsTitle}</h4>
            <ul class="bullet-list">
              ${c.tips.map((tip) => `<li>${tip}</li>`).join('')}
            </ul>
          </div>
          ${footer(5)}
        </div>
      </section>

      <!-- A4 PAGE 6: EMPIRE CARDS SHEET 1 (CARDS 1-9) -->
      <section class="a4-sheet">
        <div class="a4-frame">
          <div class="sheet-body">
            <h3>${c.cardsHeader} — 1 / 2</h3>
            <p style="margin-bottom: 8px;">${c.cardsTip}</p>
            <div class="print-cards-grid a4-cards-grid">${renderCardBatch(0, 9)}</div>
          </div>
          ${footer(6)}
        </div>
      </section>

      <!-- A4 PAGE 7: EMPIRE CARDS SHEET 2 (CARDS 10-18) -->
      <section class="a4-sheet last-sheet">
        <div class="a4-frame">
          <div class="sheet-body">
            <h3>${c.cardsHeader} — 2 / 2</h3>
            <p style="margin-bottom: 8px;">${c.cardsTip}</p>
            <div class="print-cards-grid a4-cards-grid">${renderCardBatch(9, 18)}</div>
          </div>
          ${footer(7)}
        </div>
      </section>
    `;
  }

  printBooklet() {
    const shots = generateRulebookSnapshots();
    const win = window.open('', '_blank', 'width=920,height=840');
    if (!win) {
      window.print();
      return;
    }

    const pagesHtml = this.buildPrintPagesHTML(shots);

    win.document.write(`<!DOCTYPE html>
      <html lang="${getLang() === 'gr' ? 'el' : 'en'}">
      <head>
        <meta charset="UTF-8" />
        <title>${getLang() === 'gr' ? 'Μικρές Αυτοκρατορίες — Επίσημοι Κανόνες' : 'Tiny Empires — Official Rulebook'}</title>
        <style>
          @page {
            size: A4 portrait;
            margin: 0;
          }
          * {
            box-sizing: border-box;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          html, body {
            margin: 0;
            padding: 0;
            background: #e9dec6;
            font-family: Georgia, 'Times New Roman', serif;
            color: #1e1810;
          }
          .a4-sheet {
            width: 210mm;
            height: 297mm;
            padding: 10mm;
            margin: 0 auto 10mm;
            background: #f7eed8;
            page-break-after: always;
            break-after: page;
            overflow: hidden;
            box-shadow: 0 6px 24px rgba(0, 0, 0, 0.18);
          }
          .a4-sheet.last-sheet {
            page-break-after: auto;
            break-after: auto;
          }
          .a4-frame {
            width: 100%;
            height: 100%;
            background: #fffdf6;
            border: 2.5px solid #b88928;
            outline: 1px solid #dcc07a;
            outline-offset: -5px;
            border-radius: 6px;
            padding: 9mm 10mm 7mm;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
          }
          .sheet-body {
            flex: 1;
            display: flex;
            flex-direction: column;
            justify-content: flex-start;
          }
          .cover-sheet .a4-frame {
            justify-content: space-between;
          }
          .cover-banner {
            text-align: center;
            padding-top: 6mm;
          }
          .cover-emblem {
            font-size: 26pt;
            letter-spacing: 6px;
            margin-bottom: 4mm;
          }
          h1 {
            margin: 0 0 3mm;
            font-size: 28pt;
            color: #7c4d0f;
            letter-spacing: 0.6px;
          }
          .cover-sub {
            margin: 0;
            font-family: system-ui, -apple-system, sans-serif;
            font-size: 11pt;
            color: #5c4a30;
            font-weight: 600;
          }
          .cover-art-wrap {
            margin: 4mm 0;
          }
          .hero-img {
            width: 100%;
            max-height: 112mm;
            object-fit: cover;
            border-radius: 8px;
            border: 2px solid #c9a24b;
            display: block;
          }
          .inline-img {
            width: 100%;
            object-fit: cover;
            border-radius: 8px;
            border: 1.8px solid #d4b062;
            display: block;
            margin: 2mm 0 1.5mm;
          }
          .tall-img { max-height: 82mm; }
          .med-img { max-height: 54mm; }
          .fig-caption {
            font-size: 8.5pt;
            color: #6a5638;
            font-style: italic;
            text-align: center;
            margin: 0 0 3.5mm;
            font-family: system-ui, sans-serif;
          }
          h3 {
            margin: 0 0 2.5mm;
            color: #7c4d0f;
            border-bottom: 1.5px solid #e2c57e;
            padding-bottom: 1.5mm;
            font-size: 13.5pt;
          }
          h4 {
            margin: 0 0 2mm;
            color: #7c4d0f;
            font-size: 10.5pt;
          }
          p, li {
            font-family: system-ui, -apple-system, sans-serif;
            font-size: 9.4pt;
            line-height: 1.44;
            margin: 0;
          }
          .bullet-list, .num-list {
            padding-left: 5.5mm;
            margin: 0;
          }
          .bullet-list li, .num-list li {
            margin-bottom: 1.5mm;
          }
          .callout-box {
            background: #faf3e2;
            border: 1.2px solid #dfbe74;
            border-radius: 6px;
            padding: 3mm 4mm;
          }
          .tables-split {
            display: grid;
            grid-template-columns: 1fr 1.25fr;
            gap: 4mm;
            margin: 2mm 0;
          }
          .rb-table {
            width: 100%;
            border-collapse: collapse;
            font-family: system-ui, sans-serif;
            font-size: 8.6pt;
          }
          .rb-table th {
            background: #efe0bc;
            color: #5c3a0a;
            text-align: left;
            padding: 1.6mm 2.4mm;
            border: 1px solid #d4b062;
          }
          .rb-table td {
            padding: 1.5mm 2.4mm;
            border: 1px solid #e5d2a4;
            background: #fffdf8;
          }
          .rb-swatch {
            width: 8px;
            height: 8px;
            border-radius: 2px;
            display: inline-block;
            vertical-align: middle;
            margin-right: 4px;
          }
          .civ-grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 3mm;
            margin-top: 2mm;
          }
          .rb-civ-chip {
            border: 1.5px solid #c9a24b;
            border-radius: 6px;
            padding: 2.5mm 3.5mm;
            background: #faf4e6;
            font-family: system-ui, sans-serif;
          }
          .rb-civ-head {
            font-weight: 800;
            font-size: 10pt;
            margin-bottom: 1mm;
          }
          .rb-civ-units {
            font-size: 8.5pt;
            color: #3a3022;
          }
          .dice-callouts {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 3mm;
            margin: 1.5mm 0 3mm;
            font-family: system-ui, sans-serif;
            font-size: 8.8pt;
            font-weight: 700;
          }
          .dice-pill {
            padding: 2mm 2.5mm;
            border-radius: 6px;
            text-align: center;
            border: 1.2px solid #d4b062;
            background: #faf4e6;
          }
          .dice-pill.win { border-color: #22c55e; background: #f0fdf4; color: #14532d; }
          .dice-pill.tie { border-color: #eab308; background: #fefce8; color: #713f12; }
          .card-trio {
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            gap: 4mm;
            margin: 2mm 0 3mm;
          }
          .mini-card {
            border: 1.8px solid #c9a24b;
            border-radius: 7px;
            padding: 2mm;
            text-align: center;
            background: #faf4e6;
          }
          .mini-card img {
            width: 22mm;
            height: 22mm;
            object-fit: contain;
            display: block;
            margin: 0 auto 1mm;
          }
          .mini-card strong {
            font-size: 9pt;
            letter-spacing: 0.5px;
            color: #4a310d;
          }
          code {
            background: #f1e4c6;
            padding: 0.5px 4px;
            border-radius: 3px;
            font-weight: 700;
          }
          .a4-cards-grid {
            flex: 1;
            display: grid;
            grid-template-columns: repeat(3, 1fr);
            grid-template-rows: repeat(3, 1fr);
            gap: 4mm;
            margin-top: 2mm;
          }
          .print-card {
            border: 1.4px dashed #8a7352;
            padding: 2mm;
            border-radius: 8px;
            display: flex;
          }
          .print-card-inner {
            flex: 1;
            border: 2.2px solid var(--card-accent);
            border-radius: 6px;
            padding: 3mm 2.5mm;
            text-align: center;
            background: #fff9ec;
            display: flex;
            flex-direction: column;
            justify-content: space-between;
            align-items: center;
          }
          .print-card-top {
            width: 100%;
            display: flex;
            justify-content: space-between;
            font-size: 7.5pt;
            color: #7c674a;
            font-family: system-ui, sans-serif;
          }
          .print-card-render {
            width: 34mm;
            height: 34mm;
            object-fit: contain;
          }
          .print-card-name {
            font-weight: 900;
            font-size: 11pt;
            color: var(--card-accent);
            letter-spacing: 0.7px;
          }
          .print-card-sub {
            font-size: 7.5pt;
            color: #544530;
            font-family: system-ui, sans-serif;
            line-height: 1.25;
          }
          .a4-footer {
            border-top: 1px solid #e5d2a4;
            padding-top: 2mm;
            margin-top: 3mm;
            display: flex;
            justify-content: space-between;
            font-family: system-ui, sans-serif;
            font-size: 8pt;
            color: #7c674a;
            font-weight: 600;
          }
          @media print {
            html, body { background: #f7eed8; }
            .a4-sheet {
              margin: 0;
              box-shadow: none;
            }
          }
        </style>
      </head>
      <body>
        ${pagesHtml}
        <script>window.onload = () => setTimeout(() => window.print(), 350);</script>
      </body>
      </html>`);
    win.document.close();
  }
}

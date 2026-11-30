/**
 * Tiny Empires — 3D Ancient Strategy Board Game
 * Single Source of Truth for Topographic Heightmap World Board, Civilizations & Cards
 *
 * Units: 1 unit = 1 millimeter (mm)
 * Board: 540 mm x 360 mm, split into 6 interlocking 180 mm x 180 mm framed jigsaw plates (3 cols x 2 rows).
 * Fits standard 220x220 mm and 256x256 mm FDM printer beds (max plate ~188x188 mm with dovetails).
 */

const MAP_SCALE = 1.2; // Scales canonical 150mm design space cleanly to 180mm plates (540x360mm total!)

export const BOARD = {
  width: 540,
  height: 360,
  plateSize: 180,
  cols: 3,
  rows: 2,
  oceanBaseY: 3.8,         // Mean ocean heightmap surface (waves ripple 3.2 -> 4.4 mm)
  oceanThickness: 3.4,     // Solid flat-bottom jigsaw slab under heightmap (0.0 -> 3.4 mm)
  landPlateauY: 7.4,       // Guaranteed dead-flat meadow elevation where army pieces sit!
  flatClearingRadius: 19.5,// Guaranteed ~39 mm diameter dead-flat plaza (fits 2-4 physical pieces!)
  seaBridgeH: 0.95,        // Raised sandstone stepping-stone sea route markers
  frameRimWidth: 4.2,      // Raised decorative outer frame along outer board edges
  frameRimH: 2.6,          // Frame elevation above ocean surface
  socketDepth: 0.45,       // Subtle embossed troop pad ring
  dovetailDepth: 8.0,      // Outward/inward jigsaw tab depth (max plate ~188mm, fits 220mm bed!)
  dovetailNeck: 16.0,
  dovetailHead: 25.0,
  defaultTolerance: 0.25,
};

export const PIECE_VALUES = {
  pawn: 1,
  ship: 3,
  castle: 5,
};

export const CARD_TYPES = [
  { id: 'soldier', icon: '🛡️', color: '#cf2e2e' },
  { id: 'ship', icon: '⛵', color: '#2575e6' },
  { id: 'monument', icon: '🏛️', color: '#d9a441' },
];

export const CARD_SET_BONUS = 4;

export const CIVILIZATIONS = {
  greeks: {
    id: 'greeks',
    name: 'Ancient Greeks',
    shortName: 'Greeks',
    icon: '🏛️',
    color: '#2575e6',
    hex: 0x2575e6,
    pieces: {
      pawn: { name: 'Hoplite', icon: '🛡️', value: 1 },
      ship: { name: 'Trireme', icon: '⛵', value: 3 },
      castle: { name: 'Parthenon', icon: '🏛️', value: 5 },
    },
    thingiverseLinks: [
      { label: 'Ancient Greek Hoplite (BasilBarfly)', url: 'https://www.thingiverse.com/thing:6757653', slot: 'pawn' },
      { label: 'Age of Empires Trireme (FerriteGiant)', url: 'https://www.thingiverse.com/thing:2636248', slot: 'ship' },
      { label: 'Greek Trireme 1/1200 (Captain_Ahab_62)', url: 'https://www.thingiverse.com/thing:3084226', slot: 'ship' },
      { label: 'The Parthenon (Shadowcraft_Designs)', url: 'https://www.thingiverse.com/thing:4223157', slot: 'castle' },
    ],
  },
  romans: {
    id: 'romans',
    name: 'Roman Empire',
    shortName: 'Romans',
    icon: '🦅',
    color: '#cf2e2e',
    hex: 0xcf2e2e,
    pieces: {
      pawn: { name: 'Legionary', icon: '⚔️', value: 1 },
      ship: { name: 'War Galley', icon: '🚢', value: 3 },
      castle: { name: 'Colosseum', icon: '🏟️', value: 5 },
    },
    thingiverseLinks: [
      { label: 'Roman Player Set — Temple & Aqueduct (trevorclarke)', url: 'https://www.thingiverse.com/thing:1079138', slot: 'castle' },
      { label: 'Search Roman Legionary STLs on Thingiverse', url: 'https://www.thingiverse.com/search?q=roman+legionary+miniature&type=things', slot: 'pawn' },
      { label: 'Search Roman Galley STLs on Printables', url: 'https://www.printables.com/search/models?q=roman+galley', slot: 'ship' },
    ],
  },
  aztecs: {
    id: 'aztecs',
    name: 'Aztec Empire',
    shortName: 'Aztecs',
    icon: '☀️',
    color: '#159a74',
    hex: 0x159a74,
    pieces: {
      pawn: { name: 'Eagle Warrior', icon: '🪶', value: 1 },
      ship: { name: 'Serpent Barge', icon: '🛶', value: 3 },
      castle: { name: 'Step Pyramid', icon: '🛕', value: 5 },
    },
    thingiverseLinks: [
      { label: 'Aztec Player Set — Pyramids & Villages (trevorclarke)', url: 'https://www.thingiverse.com/thing:1074982', slot: 'castle' },
      { label: 'Search Aztec Warrior STLs on Thingiverse', url: 'https://www.thingiverse.com/search?q=aztec+warrior+miniature&type=things', slot: 'pawn' },
      { label: 'Search Aztec Pyramid STLs on Printables', url: 'https://www.printables.com/search/models?q=aztec+pyramid+board+game', slot: 'castle' },
    ],
  },
  egyptians: {
    id: 'egyptians',
    name: 'Ancient Egyptians',
    shortName: 'Egyptians',
    icon: '🐫',
    color: '#dba018',
    hex: 0xdba018,
    pieces: {
      pawn: { name: 'Pharaoh Guard', icon: '👑', value: 1 },
      ship: { name: 'Solar Barge', icon: '⛵', value: 3 },
      castle: { name: 'Giza Complex', icon: '🔺', value: 5 },
    },
    thingiverseLinks: [
      { label: 'Egypt Player Set — Monuments (trevorclarke)', url: 'https://www.thingiverse.com/thing:1074973', slot: 'castle' },
      { label: 'Search Egyptian Pharaoh STLs on Thingiverse', url: 'https://www.thingiverse.com/search?q=egyptian+pharaoh+board+game+piece&type=things', slot: 'pawn' },
      { label: 'Search Solar Barge STLs on Printables', url: 'https://www.printables.com/search/models?q=egyptian+boat+miniature', slot: 'ship' },
    ],
  },
};

export const CIVILIZATION_LIST = Object.values(CIVILIZATIONS);

export const PLAYER_PRESETS = [
  { id: 0, civId: 'greeks', name: 'Ancient Greeks', color: CIVILIZATIONS.greeks.color, hex: CIVILIZATIONS.greeks.hex, isAI: false },
  { id: 1, civId: 'romans', name: 'Roman Empire', color: CIVILIZATIONS.romans.color, hex: CIVILIZATIONS.romans.hex, isAI: true },
  { id: 2, civId: 'aztecs', name: 'Aztec Empire', color: CIVILIZATIONS.aztecs.color, hex: CIVILIZATIONS.aztecs.hex, isAI: true },
  { id: 3, civId: 'egyptians', name: 'Ancient Egyptians', color: CIVILIZATIONS.egyptians.color, hex: CIVILIZATIONS.egyptians.hex, isAI: true },
];

const scalePt = ([x, y]) => [Number((x * MAP_SCALE).toFixed(2)), Number((y * MAP_SCALE).toFixed(2))];
const scalePoly = (poly) => poly.map(scalePt);

const RAW_PLATES = [
  {
    id: 'na',
    name: 'Mesoamerica',
    col: 0,
    row: 0,
    edges: { top: 'flat', right: 'tab', bottom: 'tab', left: 'flat' },
    bonus: 2,
    color: '#6bb886',
    hex: 0x6bb886,
    filamentHint: 'Jade Green PLA',
    basePolygons: [
      [
        [-61, -44], [-48, -54], [-30, -57], [-13, -47], [4, -55], [24, -59],
        [44, -50], [58, -40], [56, -24], [59, -12], [44, -8], [36, -6],
        [52, 6], [46, 20], [31, 26], [42, 38], [46, 48], [36, 59],
        [20, 60], [4, 54], [-14, 44], [-18, 34], [-12, 24], [-34, 21],
        [-47, 13], [-48, -2], [-45, -14], [-58, -20], [-62, -31],
      ],
    ],
    mountains: [
      { x: -49, y: -44, r: 5.5, h: 4.5 },
      { x: -53, y: -35, r: 4.5, h: 3.4 },
      { x: -34, y: -2, r: 5.8, h: 5.0 },
      { x: -37, y: 8, r: 4.8, h: 3.9 },
      { x: -29, y: 14, r: 4.2, h: 3.2 },
      { x: -6, y: 40, r: 5.0, h: 4.2 },
    ],
    trees: [
      { x: 4, y: -44, s: 1.1 },
      { x: 10, y: -48, s: 0.95 },
      { x: 38, y: -43, s: 1.05 },
      { x: 44, y: -38, s: 0.9 },
      { x: 46, y: -22, s: 0.95 },
      { x: 28, y: 12, s: 1.05 },
      { x: 35, y: 15, s: 0.92 },
      { x: 33, y: 49, s: 1.0 },
    ],
    rivers: [
      [[18, -11], [16, -2], [18, 8], [16, 19]],
    ],
    islets: [
      [[-56, 36], [-48, 33], [-44, 41], [-52, 44]],
      [[52, 34], [58, 32], [60, 39], [53, 41]],
    ],
  },
  {
    id: 'eu',
    name: 'Mediterranean',
    col: 1,
    row: 0,
    edges: { top: 'flat', right: 'tab', bottom: 'slot', left: 'slot' },
    bonus: 2,
    color: '#a786c9',
    hex: 0xa786c9,
    filamentHint: 'Tyrian Purple PLA',
    basePolygons: [
      [
        [-58, -32], [-46, -44], [-28, -47], [-15, -54], [6, -59], [28, -58],
        [47, -42], [44, -26], [52, -19], [60, 4], [58, 28], [52, 49],
        [34, 52], [18, 46], [9, 51], [-4, 54], [-18, 57], [-38, 50],
        [-54, 42], [-59, 26], [-56, 8], [-54, -2], [-59, -18],
      ],
    ],
    mountains: [
      { x: 25, y: -47, r: 5.5, h: 4.6 },
      { x: 34, y: -38, r: 4.6, h: 3.6 },
      { x: -8, y: 10, r: 6.0, h: 5.2 },   // Alps
      { x: -1, y: 16, r: 4.8, h: 4.0 },
      { x: 17, y: 34, r: 5.4, h: 4.6 },   // Mt. Olympus / Balkans
      { x: 24, y: 41, r: 4.4, h: 3.5 },
    ],
    trees: [
      { x: -4, y: -48, s: 1.0 },
      { x: 3, y: -52, s: 0.9 },
      { x: -45, y: 12, s: 1.05 },
      { x: -49, y: 19, s: 0.9 },
      { x: 21, y: -6, s: 1.05 },
      { x: 28, y: -11, s: 0.92 },
      { x: 47, y: 35, s: 1.0 },
      { x: 42, y: 41, s: 0.88 },
    ],
    rivers: [
      [[-12, 16], [-10, 28], [-12, 43]],
      [[14, 4], [22, 16], [28, 32], [32, 47]],
    ],
    islets: [
      [[-56, -56], [-44, -59], [-40, -52], [-50, -49]],
      [[-4, 58], [4, 57], [5, 62], [-3, 62]],
    ],
  },
  {
    id: 'as',
    name: 'Ancient Orient',
    col: 2,
    row: 0,
    edges: { top: 'flat', right: 'flat', bottom: 'tab', left: 'slot' },
    bonus: 3,
    color: '#e07a5f',
    hex: 0xe07a5f,
    filamentHint: 'Terracotta Red PLA',
    basePolygons: [
      [
        [-59, -42], [-42, -52], [-12, -59], [20, -56], [49, -51],
        [61, -34], [59, -18], [61, 4], [58, 24], [46, 44], [36, 44],
        [22, 23], [14, 40], [5, 57], [-6, 44], [-12, 34], [-24, 43],
        [-38, 47], [-54, 34], [-59, 14], [-58, -14],
      ],
    ],
    mountains: [
      { x: -38, y: -44, r: 5.4, h: 4.2 }, // Urals
      { x: -24, y: 3, r: 5.0, h: 4.0 },   // Zagros
      { x: 2, y: 0, r: 6.4, h: 6.0 },     // Himalayas!
      { x: 11, y: 2, r: 5.6, h: 5.2 },
      { x: 18, y: -2, r: 4.8, h: 4.2 },
      { x: 35, y: -28, r: 5.2, h: 4.2 },  // Altai
    ],
    trees: [
      { x: -20, y: -44, s: 1.05 },
      { x: -13, y: -49, s: 0.92 },
      { x: 23, y: -43, s: 1.05 },
      { x: 47, y: -36, s: 0.96 },
      { x: 50, y: 28, s: 1.02 },
      { x: 42, y: 35, s: 0.9 },
      { x: 4, y: 41, s: 0.95 },
    ],
    rivers: [
      [[-44, -6], [-32, 6], [-24, 24], [-22, 37]],
      [[8, 6], [10, 18], [8, 34], [5, 49]],
      [[28, 2], [38, 0], [50, 2], [56, 8]],
    ],
    islets: [
      [[56, 36], [62, 32], [63, 44], [55, 48]],
      [[10, 56], [15, 55], [16, 61], [10, 61]],
    ],
  },
  {
    id: 'sa',
    name: 'Andean Realms',
    col: 0,
    row: 1,
    edges: { top: 'slot', right: 'tab', bottom: 'flat', left: 'flat' },
    bonus: 2,
    color: '#e8985e',
    hex: 0xe8985e,
    filamentHint: 'Sun Ochre PLA',
    basePolygons: [
      [
        [-36, -54], [-16, -59], [6, -57], [28, -50], [46, -42],
        [59, -22], [58, -6], [46, 16], [36, 26], [24, 44], [14, 58],
        [-4, 61], [-18, 52], [-28, 38], [-38, 12], [-44, 2], [-49, -16], [-46, -36],
      ],
    ],
    mountains: [
      { x: -37, y: -40, r: 5.8, h: 5.2 }, // Northern Andes
      { x: -38, y: -27, r: 5.4, h: 4.8 },
      { x: -34, y: -11, r: 5.6, h: 4.9 }, // Central Andes
      { x: -24, y: 22, r: 5.4, h: 4.6 },  // Southern Andes
      { x: -18, y: 35, r: 4.6, h: 3.8 },
    ],
    trees: [
      { x: 14, y: -38, s: 1.1 },
      { x: 21, y: -34, s: 0.96 },
      { x: 11, y: -26, s: 1.0 },
      { x: 43, y: -26, s: 1.05 },
      { x: 47, y: -17, s: 0.92 },
      { x: 37, y: 2, s: 1.0 },
      { x: 26, y: 4, s: 0.9 },
    ],
    rivers: [
      [[12, -32], [24, -30], [38, -26], [53, -20]],
      [[10, 22], [14, 34], [12, 49]],
    ],
    compassRose: { x: -46, y: 45, radius: 13.5 },
    islets: [
      [[40, 44], [48, 42], [49, 49], [41, 50]],
    ],
  },
  {
    id: 'af',
    name: 'Nile & Carthage',
    col: 1,
    row: 1,
    edges: { top: 'tab', right: 'tab', bottom: 'flat', left: 'slot' },
    bonus: 2,
    color: '#e3c068',
    hex: 0xe3c068,
    filamentHint: 'Sandstone Gold PLA',
    basePolygons: [
      [
        [-57, -38], [-44, -51], [-18, -57], [8, -50], [28, -50], [46, -44],
        [54, -26], [60, -12], [52, 4], [42, 16], [34, 36], [22, 55],
        [4, 61], [-12, 54], [-21, 42], [-22, 22], [-26, 7], [-46, 2], [-56, -12],
      ],
    ],
    mountains: [
      { x: -42, y: -42, r: 5.4, h: 4.3 }, // Atlas
      { x: -32, y: -46, r: 4.6, h: 3.6 },
      { x: 43, y: -2, r: 5.6, h: 4.8 },   // Ethiopian Highlands
      { x: 28, y: 22, r: 5.2, h: 4.3 },   // Kilimanjaro
      { x: 14, y: 48, r: 4.6, h: 3.6 },   // Drakensberg
    ],
    trees: [
      { x: -12, y: 18, s: 1.05 },
      { x: -16, y: 26, s: 0.94 },
      { x: -8, y: 47, s: 0.98 },
      { x: 22, y: 37, s: 0.98 },
      { x: -41, y: -6, s: 0.92 },
    ],
    rivers: [
      [[16, 36], [18, 18], [16, 2], [18, -16], [16, -34], [18, -48]],
    ],
    islets: [
      [[42, 34], [50, 28], [52, 44], [43, 48]],
    ],
  },
  {
    id: 'oc',
    name: 'Southern Seas',
    col: 2,
    row: 1,
    edges: { top: 'slot', right: 'flat', bottom: 'flat', left: 'slot' },
    bonus: 2,
    color: '#5ec2c6',
    hex: 0x5ec2c6,
    filamentHint: 'Turquoise PLA',
    basePolygons: [
      [[-55, -44], [-34, -53], [-12, -56], [14, -52], [32, -46], [35, -28], [12, -24], [-14, -26], [-48, -24]],
      [[-49, -10], [-24, -15], [6, -14], [22, -4], [27, 10], [23, 38], [6, 49], [-16, 50], [-42, 38], [-54, 14]],
      [[32, 12], [46, 4], [56, 8], [59, 32], [44, 56], [30, 44], [28, 24]],
    ],
    mountains: [
      { x: 14, y: 12, r: 5.2, h: 4.3 }, // Great Dividing Range
      { x: 12, y: 24, r: 4.6, h: 3.6 },
      { x: 48, y: 16, r: 5.0, h: 4.2 }, // Southern Alps (NZ)
    ],
    trees: [
      { x: -34, y: -42, s: 1.0 },
      { x: 14, y: -38, s: 1.0 },
      { x: 21, y: -36, s: 0.9 },
      { x: -37, y: 8, s: 1.0 },
      { x: -34, y: 33, s: 0.95 },
      { x: 40, y: 47, s: 0.92 },
    ],
    rivers: [
      [[8, 6], [2, 18], [0, 32], [-4, 45]],
    ],
    islets: [
      [[-8, 54], [2, 54], [0, 61], [-8, 60]],
      [[42, -44], [52, -46], [54, -36], [44, -34]],
    ],
  },
];

// Resolve scaled 180mm plate coordinates
export const PLATES = RAW_PLATES.map((p) => ({
  ...p,
  centerX: (p.col - 1) * BOARD.plateSize,
  centerY: (p.row - 0.5) * BOARD.plateSize,
  basePolygons: p.basePolygons.map(scalePoly),
  mountains: (p.mountains || []).map((m) => ({
    x: Number((m.x * MAP_SCALE).toFixed(2)),
    y: Number((m.y * MAP_SCALE).toFixed(2)),
    r: Number((m.r * MAP_SCALE).toFixed(2)),
    h: m.h,
  })),
  trees: (p.trees || []).map((tr) => ({
    x: Number((tr.x * MAP_SCALE).toFixed(2)),
    y: Number((tr.y * MAP_SCALE).toFixed(2)),
    s: tr.s,
  })),
  rivers: (p.rivers || []).map(scalePoly),
  islets: (p.islets || []).map(scalePoly),
  compassRose: p.compassRose
    ? {
        x: Number((p.compassRose.x * MAP_SCALE).toFixed(2)),
        y: Number((p.compassRose.y * MAP_SCALE).toFixed(2)),
        radius: Number((p.compassRose.radius * MAP_SCALE).toFixed(2)),
      }
    : null,
}));

export const PLATE_BY_ID = Object.fromEntries(PLATES.map((p) => [p.id, p]));

const RAW_TERRITORIES = [
  // --- Mesoamerica & Northlands (4) ---
  {
    id: 'alaska',
    name: 'Beringia',
    continent: 'na',
    localAnchor: [-36, -32],
    localPolygon: [[-61, -44], [-48, -54], [-30, -57], [-15, -47], [-17, -18], [-44, -15], [-58, -20], [-62, -31]],
    neighbors: ['canada', 'usa', 'siberia'],
  },
  {
    id: 'canada',
    name: 'Vinland',
    continent: 'na',
    localAnchor: [22, -33],
    localPolygon: [[-12, -46], [4, -55], [24, -59], [44, -50], [58, -40], [56, -24], [59, -12], [34, -9], [-13, -16]],
    neighbors: ['alaska', 'usa', 'britain'],
  },
  {
    id: 'usa',
    name: 'Cahokia',
    continent: 'na',
    localAnchor: [4, 6],
    localPolygon: [[-45, -12], [-14, -13], [33, -6], [52, 6], [46, 20], [31, 24], [-8, 22], [-34, 20], [-47, 13], [-48, -2]],
    neighbors: ['alaska', 'canada', 'mexico'],
  },
  {
    id: 'mexico',
    name: 'Tenochtitlan',
    continent: 'na',
    localAnchor: [18, 43],
    localPolygon: [[-11, 26], [30, 28], [42, 38], [46, 48], [36, 59], [20, 60], [4, 54], [-14, 44], [-18, 34]],
    neighbors: ['usa', 'andes'],
  },

  // --- Andean Realms (3) ---
  {
    id: 'andes',
    name: 'Inca Empire',
    continent: 'sa',
    localAnchor: [-18, -24],
    localPolygon: [[-36, -54], [-16, -59], [4, -57], [5, -14], [-14, 8], [-42, 3], [-49, -16], [-46, -36]],
    neighbors: ['mexico', 'brazil', 'argentina'],
  },
  {
    id: 'brazil',
    name: 'El Dorado',
    continent: 'sa',
    localAnchor: [28, -16],
    localPolygon: [[9, -56], [28, -50], [46, -42], [59, -22], [58, -6], [44, 15], [4, 12], [-11, 8], [9, -14]],
    neighbors: ['andes', 'argentina', 'sahara'],
  },
  {
    id: 'argentina',
    name: 'Patagonia',
    continent: 'sa',
    localAnchor: [2, 34],
    localPolygon: [[-37, 10], [-12, 12], [38, 19], [36, 26], [24, 44], [14, 58], [-4, 61], [-18, 52], [-28, 38]],
    neighbors: ['andes', 'brazil'],
  },

  // --- Mediterranean & Europe (4) ---
  {
    id: 'britain',
    name: 'Britannia',
    continent: 'eu',
    localAnchor: [-38, -22],
    localPolygon: [[-58, -32], [-46, -44], [-28, -47], [-18, -24], [-22, -4], [-50, -4], [-59, -18]],
    neighbors: ['canada', 'scandinavia', 'west_europe'],
  },
  {
    id: 'scandinavia',
    name: 'Nordheim',
    continent: 'eu',
    localAnchor: [10, -37],
    localPolygon: [[-14, -54], [6, -59], [28, -58], [47, -42], [44, -26], [28, -17], [-6, -17], [-15, -32]],
    neighbors: ['britain', 'west_europe', 'east_europe'],
  },
  {
    id: 'west_europe',
    name: 'Roma',
    continent: 'eu',
    localAnchor: [-28, 28],
    localPolygon: [[-54, 0], [-20, -1], [5, -1], [6, 48], [-4, 54], [-18, 57], [-38, 50], [-54, 42], [-59, 26], [-56, 8]],
    neighbors: ['britain', 'scandinavia', 'east_europe', 'sahara'],
  },
  {
    id: 'east_europe',
    name: 'Hellas',
    continent: 'eu',
    localAnchor: [36, 14],
    localPolygon: [[9, -14], [48, -20], [60, 4], [58, 28], [52, 49], [34, 52], [18, 46], [10, 50], [9, 0]],
    neighbors: ['scandinavia', 'west_europe', 'egypt', 'siberia', 'middle_east'],
  },

  // --- Nile & Carthage (3) ---
  {
    id: 'sahara',
    name: 'Carthage',
    continent: 'af',
    localAnchor: [-22, -22],
    localPolygon: [[-57, -38], [-44, -51], [-18, -57], [6, -50], [6, -2], [-26, 5], [-46, 2], [-56, -12]],
    neighbors: ['brazil', 'west_europe', 'egypt', 'south_africa'],
  },
  {
    id: 'egypt',
    name: 'Kemet (Egypt)',
    continent: 'af',
    localAnchor: [30, -24],
    localPolygon: [[9, -50], [28, -50], [46, -44], [54, -26], [60, -12], [52, 4], [43, 11], [9, 5], [9, -2]],
    neighbors: ['east_europe', 'sahara', 'south_africa', 'middle_east'],
  },
  {
    id: 'south_africa',
    name: 'Nubia & Kush',
    continent: 'af',
    localAnchor: [2, 32],
    localPolygon: [[-23, 9], [8, 9], [40, 14], [34, 36], [22, 55], [4, 61], [-12, 54], [-21, 42], [-22, 22]],
    neighbors: ['sahara', 'egypt'],
  },

  // --- Ancient Orient (4) ---
  {
    id: 'siberia',
    name: 'Scythia',
    continent: 'as',
    localAnchor: [4, -34],
    localPolygon: [[-59, -42], [-42, -52], [-12, -59], [20, -56], [49, -51], [61, -34], [59, -18], [20, -13], [-14, -13], [-56, -16]],
    neighbors: ['alaska', 'east_europe', 'middle_east', 'india', 'east_asia'],
  },
  {
    id: 'middle_east',
    name: 'Persia',
    continent: 'as',
    localAnchor: [-38, 19],
    localPolygon: [[-58, -12], [-14, -9], [-13, 34], [-24, 43], [-38, 47], [-54, 34], [-59, 14]],
    neighbors: ['east_europe', 'egypt', 'siberia', 'india'],
  },
  {
    id: 'india',
    name: 'Maurya',
    continent: 'as',
    localAnchor: [4, 22],
    localPolygon: [[-9, -9], [18, -9], [20, 22], [14, 40], [5, 57], [-6, 44], [-9, 34]],
    neighbors: ['siberia', 'middle_east', 'east_asia', 'indonesia'],
  },
  {
    id: 'east_asia',
    name: 'Han Dynasty',
    continent: 'as',
    localAnchor: [42, 14],
    localPolygon: [[22, -9], [58, -14], [61, 4], [58, 24], [46, 44], [36, 44], [23, 24]],
    neighbors: ['siberia', 'india', 'indonesia'],
  },

  // --- Southern Seas (3) ---
  {
    id: 'indonesia',
    name: 'Srivijaya',
    continent: 'oc',
    localAnchor: [-10, -39],
    localPolygon: [[-55, -44], [-34, -53], [-12, -56], [14, -52], [32, -46], [35, -28], [12, -24], [-14, -26], [-48, -24]],
    neighbors: ['india', 'east_asia', 'australia'],
  },
  {
    id: 'australia',
    name: 'Terra Australis',
    continent: 'oc',
    localAnchor: [-18, 18],
    localPolygon: [[-49, -10], [-24, -15], [6, -14], [22, -4], [27, 10], [23, 38], [6, 49], [-16, 50], [-42, 38], [-54, 14]],
    neighbors: ['indonesia', 'new_zealand'],
  },
  {
    id: 'new_zealand',
    name: 'Polynesia',
    continent: 'oc',
    localAnchor: [43, 34],
    localPolygon: [[32, 12], [46, 4], [56, 8], [59, 32], [44, 56], [30, 44], [28, 24]],
    neighbors: ['australia'],
  },
];

export const TERRITORIES = RAW_TERRITORIES.map((tr) => {
  const plate = PLATE_BY_ID[tr.continent];
  const localAnchor = scalePt(tr.localAnchor);
  const localPolygon = scalePoly(tr.localPolygon);
  return {
    ...tr,
    plate,
    localAnchor,
    localPolygon,
    anchor: [plate.centerX + localAnchor[0], plate.centerY + localAnchor[1]],
    polygon: localPolygon.map(([x, y]) => [plate.centerX + x, plate.centerY + y]),
  };
});

export const TERRITORY_BY_ID = Object.fromEntries(TERRITORIES.map((tr) => [tr.id, tr]));

const RAW_SEA_ROUTES = [
  { from: 'canada', to: 'britain', points: [[-94, -104], [-56, -101]] },
  { from: 'mexico', to: 'andes', points: [[-136, -17], [-164, 19]] },
  { from: 'brazil', to: 'sahara', points: [[-94, 58], [-54, 48]] },
  { from: 'west_europe', to: 'sahara', points: [[-22, -21], [-20, 21]] },
  { from: 'east_europe', to: 'egypt', points: [[30, -25], [28, 27]] },
  { from: 'east_europe', to: 'siberia', points: [[58, -88], [94, -102]] },
  { from: 'east_europe', to: 'middle_east', points: [[56, -46], [94, -56]] },
  { from: 'egypt', to: 'middle_east', points: [[56, 56], [98, -36]] },
  { from: 'india', to: 'indonesia', points: [[152, -20], [136, 22]] },
  { from: 'east_asia', to: 'indonesia', points: [[188, -32], [172, 27]] },
  { from: 'indonesia', to: 'australia', points: [[138, 49], [136, 62]] },
  { from: 'australia', to: 'new_zealand', points: [[172, 95], [182, 100]] },
  {
    from: 'alaska',
    to: 'siberia',
    wrap: true,
    westPoints: [[-210, -110], [-221, -110]],
    eastPoints: [[208, -108], [221, -108]],
  },
];

export const SEA_ROUTES = RAW_SEA_ROUTES.map((r) =>
  r.wrap
    ? { ...r, westPoints: r.westPoints.map(scalePt), eastPoints: r.eastPoints.map(scalePt) }
    : { ...r, points: r.points.map(scalePt) }
);

export function decomposeArmies(count) {
  let rem = Math.max(0, count);
  const castles = Math.floor(rem / 5);
  rem -= castles * 5;
  const ships = Math.floor(rem / 3);
  rem -= ships * 3;
  const pawns = rem;
  return { castles, ships, pawns };
}

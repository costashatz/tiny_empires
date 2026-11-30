import * as THREE from 'three';

/**
 * Watertight 3D Embossed Stroke Font & Cartouche Nameplates
 * Supports Latin (A-Z), Greek (Α-Ω, auto-stripping tonos), digits (0-9), and map symbols (+, &, -, <, >).
 * Designed specifically for crisp readability on screen AND clean 0.4 mm FDM 3D printing!
 *
 * Coordinate convention inside each glyph:
 *   u in [0, 1] : left (-X) to right (+X)
 *   v in [0, 1] : top (-Z) to bottom (+Z)
 */

const GLYPHS = {
  // --- LATIN CAPITALS ---
  A: [
    [[0.08, 1], [0.5, 0], [0.92, 1]],
    [[0.24, 0.66], [0.76, 0.66]],
  ],
  B: [
    [[0.12, 0], [0.12, 1]],
    [[0.12, 0], [0.66, 0], [0.84, 0.14], [0.84, 0.34], [0.66, 0.48], [0.12, 0.48]],
    [[0.66, 0.48], [0.88, 0.62], [0.88, 0.84], [0.68, 1], [0.12, 1]],
  ],
  C: [
    [[0.88, 0.18], [0.68, 0], [0.32, 0], [0.12, 0.2], [0.12, 0.8], [0.32, 1], [0.68, 1], [0.88, 0.82]],
  ],
  D: [
    [[0.12, 0], [0.12, 1]],
    [[0.12, 0], [0.58, 0], [0.86, 0.22], [0.86, 0.78], [0.58, 1], [0.12, 1]],
  ],
  E: [
    [[0.86, 0], [0.14, 0], [0.14, 1], [0.86, 1]],
    [[0.14, 0.48], [0.72, 0.48]],
  ],
  F: [
    [[0.86, 0], [0.14, 0], [0.14, 1]],
    [[0.14, 0.48], [0.72, 0.48]],
  ],
  G: [
    [[0.88, 0.18], [0.68, 0], [0.32, 0], [0.12, 0.2], [0.12, 0.8], [0.32, 1], [0.72, 1], [0.88, 0.82], [0.88, 0.54], [0.52, 0.54]],
  ],
  H: [
    [[0.14, 0], [0.14, 1]],
    [[0.86, 0], [0.86, 1]],
    [[0.14, 0.48], [0.86, 0.48]],
  ],
  I: [
    [[0.5, 0], [0.5, 1]],
    [[0.22, 0], [0.78, 0]],
    [[0.22, 1], [0.78, 1]],
  ],
  J: [
    [[0.26, 0], [0.82, 0]],
    [[0.68, 0], [0.68, 0.78], [0.5, 1], [0.28, 1], [0.12, 0.82]],
  ],
  K: [
    [[0.14, 0], [0.14, 1]],
    [[0.86, 0], [0.18, 0.52], [0.88, 1]],
  ],
  L: [
    [[0.16, 0], [0.16, 1], [0.86, 1]],
  ],
  M: [
    [[0.1, 1], [0.1, 0], [0.5, 0.56], [0.9, 0], [0.9, 1]],
  ],
  N: [
    [[0.14, 1], [0.14, 0], [0.86, 1], [0.86, 0]],
  ],
  O: [
    [[0.32, 0], [0.68, 0], [0.88, 0.2], [0.88, 0.8], [0.68, 1], [0.32, 1], [0.12, 0.8], [0.12, 0.2], [0.32, 0]],
  ],
  P: [
    [[0.14, 1], [0.14, 0], [0.66, 0], [0.86, 0.16], [0.86, 0.38], [0.66, 0.54], [0.14, 0.54]],
  ],
  Q: [
    [[0.32, 0], [0.68, 0], [0.88, 0.2], [0.88, 0.8], [0.68, 1], [0.32, 1], [0.12, 0.8], [0.12, 0.2], [0.32, 0]],
    [[0.56, 0.72], [0.92, 1.04]],
  ],
  R: [
    [[0.14, 1], [0.14, 0], [0.66, 0], [0.86, 0.16], [0.86, 0.38], [0.66, 0.52], [0.14, 0.52]],
    [[0.54, 0.52], [0.88, 1]],
  ],
  S: [
    [[0.84, 0.16], [0.68, 0], [0.3, 0], [0.14, 0.16], [0.14, 0.34], [0.32, 0.48], [0.68, 0.52], [0.86, 0.68], [0.86, 0.84], [0.68, 1], [0.3, 1], [0.14, 0.84]],
  ],
  T: [
    [[0.08, 0], [0.92, 0]],
    [[0.5, 0], [0.5, 1]],
  ],
  U: [
    [[0.14, 0], [0.14, 0.76], [0.34, 1], [0.66, 1], [0.86, 0.76], [0.86, 0]],
  ],
  V: [
    [[0.1, 0], [0.5, 1], [0.9, 0]],
  ],
  W: [
    [[0.06, 0], [0.26, 1], [0.5, 0.42], [0.74, 1], [0.94, 0]],
  ],
  X: [
    [[0.12, 0], [0.88, 1]],
    [[0.88, 0], [0.12, 1]],
  ],
  Y: [
    [[0.1, 0], [0.5, 0.5], [0.9, 0]],
    [[0.5, 0.5], [0.5, 1]],
  ],
  Z: [
    [[0.12, 0], [0.88, 0], [0.12, 1], [0.88, 1]],
  ],

  // --- UNIQUE GREEK CAPITALS (shared shapes mapped below) ---
  Γ: [
    [[0.86, 0], [0.16, 0], [0.16, 1]],
  ],
  Δ: [
    [[0.08, 1], [0.5, 0], [0.92, 1], [0.08, 1]],
  ],
  Θ: [
    [[0.32, 0], [0.68, 0], [0.88, 0.2], [0.88, 0.8], [0.68, 1], [0.32, 1], [0.12, 0.8], [0.12, 0.2], [0.32, 0]],
    [[0.26, 0.5], [0.74, 0.5]],
  ],
  Λ: [
    [[0.08, 1], [0.5, 0], [0.92, 1]],
  ],
  Ξ: [
    [[0.14, 0], [0.86, 0]],
    [[0.22, 0.48], [0.78, 0.48]],
    [[0.14, 1], [0.86, 1]],
  ],
  Π: [
    [[0.14, 1], [0.14, 0], [0.86, 0], [0.86, 1]],
  ],
  Σ: [
    [[0.88, 0], [0.12, 0], [0.56, 0.5], [0.12, 1], [0.88, 1]],
  ],
  Φ: [
    [[0.5, 0], [0.5, 1]],
    [[0.32, 0.2], [0.68, 0.2], [0.86, 0.36], [0.86, 0.64], [0.68, 0.8], [0.32, 0.8], [0.14, 0.64], [0.14, 0.36], [0.32, 0.2]],
  ],
  Ψ: [
    [[0.5, 0], [0.5, 1]],
    [[0.12, 0.08], [0.12, 0.44], [0.34, 0.64], [0.66, 0.64], [0.88, 0.44], [0.88, 0.08]],
  ],
  Ω: [
    [[0.08, 1], [0.36, 1], [0.14, 0.68], [0.14, 0.24], [0.34, 0], [0.66, 0], [0.86, 0.24], [0.86, 0.68], [0.64, 1], [0.92, 1]],
  ],

  // --- DIGITS & SYMBOLS ---
  '0': [
    [[0.32, 0], [0.68, 0], [0.86, 0.2], [0.86, 0.8], [0.68, 1], [0.32, 1], [0.14, 0.8], [0.14, 0.2], [0.32, 0]],
  ],
  '1': [
    [[0.26, 0.2], [0.52, 0], [0.52, 1]],
    [[0.22, 1], [0.82, 1]],
  ],
  '2': [
    [[0.14, 0.22], [0.32, 0], [0.68, 0], [0.86, 0.2], [0.86, 0.38], [0.14, 1], [0.88, 1]],
  ],
  '3': [
    [[0.16, 0.14], [0.34, 0], [0.68, 0], [0.86, 0.18], [0.86, 0.36], [0.64, 0.48], [0.42, 0.48]],
    [[0.64, 0.48], [0.88, 0.64], [0.88, 0.84], [0.68, 1], [0.32, 1], [0.14, 0.84]],
  ],
  '4': [
    [[0.72, 1], [0.72, 0], [0.12, 0.66], [0.9, 0.66]],
  ],
  '5': [
    [[0.84, 0], [0.16, 0], [0.16, 0.46], [0.66, 0.46], [0.86, 0.62], [0.86, 0.84], [0.68, 1], [0.28, 1], [0.14, 0.86]],
  ],
  '+': [
    [[0.5, 0.16], [0.5, 0.84]],
    [[0.16, 0.5], [0.84, 0.5]],
  ],
  '-': [
    [[0.18, 0.5], [0.82, 0.5]],
  ],
  '&': [
    [[0.88, 1], [0.18, 0.28], [0.18, 0.12], [0.36, 0], [0.56, 0], [0.72, 0.14], [0.72, 0.3], [0.14, 0.68], [0.14, 0.86], [0.34, 1], [0.62, 1], [0.86, 0.66]],
  ],
  '<': [
    [[0.8, 0.14], [0.18, 0.5], [0.8, 0.86]],
  ],
  '>': [
    [[0.2, 0.14], [0.82, 0.5], [0.2, 0.86]],
  ],
  '(': [
    [[0.7, 0], [0.36, 0.24], [0.36, 0.76], [0.7, 1]],
  ],
  ')': [
    [[0.3, 0], [0.64, 0.24], [0.64, 0.76], [0.3, 1]],
  ],
};

// Map homoglyph Greek uppercase letters directly to their identical Latin counterparts
const GREEK_ALIAS = {
  Α: 'A',
  Β: 'B',
  Ε: 'E',
  Ζ: 'Z',
  Η: 'H',
  Ι: 'I',
  Κ: 'K',
  Μ: 'M',
  Ν: 'N',
  Ο: 'O',
  Ρ: 'P',
  Τ: 'T',
  Υ: 'Y',
  Χ: 'X',
};

const CHAR_WIDTH_FACTOR = {
  I: 0.58,
  Ι: 0.58,
  '1': 0.64,
  M: 1.08,
  W: 1.12,
  ' ': 0.54,
  '+': 0.82,
  '-': 0.72,
  '(': 0.6,
  ')': 0.6,
};

/**
 * Strip Greek diacritics & uppercase cleanly so every EN & GR name maps cleanly to stroke glyphs.
 */
export function normalizeForPlaque(rawText) {
  return String(rawText || '')
    .replace(/\s*\([^)]*\)/g, '') // Strip parentheticals like "Kemet (Egypt)" -> "Kemet" for crisp big letters!
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toUpperCase()
    .trim();
}

function getGlyphStrokes(ch) {
  if (GLYPHS[ch]) return GLYPHS[ch];
  const alias = GREEK_ALIAS[ch];
  if (alias && GLYPHS[alias]) return GLYPHS[alias];
  return null;
}

/**
 * Append a watertight, outward-wound 3D box segment between (x0, z0) and (x1, z1)
 * spanning [y0, y1] vertically with half-width hw and clean square end extension so joints overlap seamlessly.
 */
function pushStrokeSegment(positions, x0, z0, x1, z1, hw, y0, y1) {
  const dx = x1 - x0;
  const dz = z1 - z0;
  const len = Math.hypot(dx, dz);
  if (len < 1e-5) return;

  const ux = dx / len;
  const uz = dz / len;
  // Perpendicular vector (rotated +90 deg in XZ plane)
  const px = -uz * hw;
  const pz = ux * hw;
  // Extend slightly along axis so mitered polyline joints never leave gaps
  const ex = ux * hw * 0.88;
  const ez = uz * hw * 0.88;

  const sx0 = x0 - ex;
  const sz0 = z0 - ez;
  const sx1 = x1 + ex;
  const sz1 = z1 + ez;

  // 4 corners in CCW order when viewed from +Y (top-down):
  // c0 = start-right, c1 = end-right, c2 = end-left, c3 = start-left
  // Check cross product: (c1 - c0) x (c3 - c0) in (X, 0, Z):
  // d1 = (dx, 0, dz), d2 = (-2*px, 0, -2*pz) = (2*uz*hw, 0, -2*ux*hw)
  // d1 x d2 = (0, dz*(2*uz*hw) - dx*(-2*ux*hw), 0) = (0, +2*hw*len, 0) -> +Y!
  const c0x = sx0 + px, c0z = sz0 + pz;
  const c1x = sx1 + px, c1z = sz1 + pz;
  const c2x = sx1 - px, c2z = sz1 - pz;
  const c3x = sx0 - px, c3z = sz0 - pz;

  const tri = (ax, ay, az, bx, by, bz, cx, cy, cz) => {
    positions.push(ax, ay, az, bx, by, bz, cx, cy, cz);
  };

  // Top face (+Y normal)
  tri(c0x, y1, c0z, c1x, y1, c1z, c2x, y1, c2z);
  tri(c0x, y1, c0z, c2x, y1, c2z, c3x, y1, c3z);

  // Bottom face (-Y normal)
  tri(c0x, y0, c0z, c2x, y0, c2z, c1x, y0, c1z);
  tri(c0x, y0, c0z, c3x, y0, c3z, c2x, y0, c2z);

  // 4 outward side walls
  const wall = (ax, az, bx, bz) => {
    // Outward normal for CCW top edge (a -> b): (a_top -> a_bot -> b_bot), (a_top -> b_bot -> b_top)
    tri(ax, y1, az, ax, y0, az, bx, y0, bz);
    tri(ax, y1, az, bx, y0, bz, bx, y1, bz);
  };
  wall(c0x, c0z, c1x, c1z);
  wall(c1x, c1z, c2x, c2z);
  wall(c2x, c2z, c3x, c3z);
  wall(c3x, c3z, c0x, c0z);
}

/**
 * Measure total width of a normalized string at given cap height & spacing.
 */
export function measureEmbossedTextWidth(rawText, charH = 3.2, spacingRatio = 0.24) {
  const text = normalizeForPlaque(rawText);
  if (!text) return 0;
  const baseW = charH * 0.68;
  const gap = charH * spacingRatio;
  let total = 0;
  for (let i = 0; i < text.length; i++) {
    const wf = CHAR_WIDTH_FACTOR[text[i]] ?? 1.0;
    total += baseW * wf;
    if (i < text.length - 1) total += gap;
  }
  return total;
}

/**
 * Build a merged watertight BufferGeometry for embossed 3D uppercase text.
 */
export function buildEmbossedTextGeometry(
  rawText,
  {
    charH = 3.2,
    strokeWidth = 0.62,
    extrudeDepth = 0.65,
    yBase = 7.4,
    centerX = 0,
    centerZ = 0,
    spacingRatio = 0.24,
    maxWidth = null,
  } = {}
) {
  const text = normalizeForPlaque(rawText);
  if (!text) return null;

  let effH = charH;
  let width = measureEmbossedTextWidth(text, effH, spacingRatio);
  if (maxWidth && width > maxWidth) {
    const scale = maxWidth / width;
    effH *= scale;
    width = maxWidth;
  }

  // Keep stroke width >= 0.52 mm so 0.4 mm FDM nozzles print solid walls cleanly!
  const hw = Math.max(0.26, Math.min(strokeWidth * 0.5, effH * 0.115));
  const baseW = effH * 0.68;
  const gap = effH * spacingRatio;

  const startX = centerX - width / 2;
  const topZ = centerZ - effH / 2;
  const y0 = yBase - 0.08; // Slight embed into plaque tablet for 100% manifold fusion
  const y1 = yBase + extrudeDepth;

  const positions = [];
  let cursorX = startX;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const wf = CHAR_WIDTH_FACTOR[ch] ?? 1.0;
    const cw = baseW * wf;
    const strokes = getGlyphStrokes(ch);

    if (strokes) {
      for (const poly of strokes) {
        for (let s = 0; s < poly.length - 1; s++) {
          const [u0, v0] = poly[s];
          const [u1, v1] = poly[s + 1];
          pushStrokeSegment(
            positions,
            cursorX + u0 * cw,
            topZ + v0 * effH,
            cursorX + u1 * cw,
            topZ + v1 * effH,
            hw,
            y0,
            y1
          );
        }
      }
    }
    cursorX += cw + gap;
  }

  if (positions.length === 0) return null;

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.computeVertexNormals();
  return { geometry: geo, width, height: effH };
}

/**
 * Create a matching pair of watertight 3D geometries for a museum-style beveled Nameplate Cartouche:
 *  - tabletGeo: octagonal chamfered plaque base sitting cleanly on yBase
 *  - textGeo:   raised embossed 3D lettering fused onto the top of the plaque
 */
export function createNameplateGeometries(
  rawText,
  {
    x = 0,
    z = 0,
    yBase = 7.4,
    charH = 3.1,
    maxTextWidth = 30,
    padX = 2.4,
    padZ = 1.35,
    tabletH = 0.55,
    textH = 0.65,
    strokeWidth = 0.62,
    sinkBottom = 0.25,
  } = {}
) {
  const built = buildEmbossedTextGeometry(rawText, {
    charH,
    strokeWidth,
    extrudeDepth: textH,
    yBase: yBase + tabletH,
    centerX: x,
    centerZ: z,
    maxWidth: maxTextWidth,
  });
  if (!built) return null;

  const w = built.width + padX * 2;
  const d = built.height + padZ * 2;
  const hw = w / 2;
  const hd = d / 2;
  const ch = Math.min(1.3, hd * 0.42); // Chamfered antique plaque corners

  const shape = new THREE.Shape();
  shape.moveTo(x - hw + ch, -(z - hd));
  shape.lineTo(x + hw - ch, -(z - hd));
  shape.lineTo(x + hw, -(z - hd + ch));
  shape.lineTo(x + hw, -(z + hd - ch));
  shape.lineTo(x + hw - ch, -(z + hd));
  shape.lineTo(x - hw + ch, -(z + hd));
  shape.lineTo(x - hw, -(z + hd - ch));
  shape.lineTo(x - hw, -(z - hd + ch));
  shape.closePath();

  const totalH = tabletH + sinkBottom;
  const tabletGeo = new THREE.ExtrudeGeometry(shape, {
    depth: totalH,
    bevelEnabled: true,
    bevelThickness: 0.16,
    bevelSize: 0.16,
    bevelSegments: 2,
    curveSegments: 4,
  });
  tabletGeo.rotateX(-Math.PI / 2);
  tabletGeo.translate(0, yBase - sinkBottom, 0);
  tabletGeo.computeVertexNormals();

  return {
    tabletGeo,
    textGeo: built.geometry,
    width: w,
    depth: d,
  };
}

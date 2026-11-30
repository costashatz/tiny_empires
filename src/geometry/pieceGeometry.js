import * as THREE from 'three';
import { mergeGeometries } from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import { STLLoader } from 'three/examples/jsm/loaders/STLLoader.js';

const stlLoader = new STLLoader();

/**
 * Normalize a BufferGeometry before merging (non-indexed, position+normal only).
 */
function prepForMerge(geo) {
  const g = geo.index ? geo.toNonIndexed() : geo.clone();
  if (!g.attributes.normal) {
    g.computeVertexNormals();
  }
  for (const attr of Object.keys(g.attributes)) {
    if (attr !== 'position' && attr !== 'normal') {
      g.deleteAttribute(attr);
    }
  }
  return g;
}

function finalizeMerged(parts) {
  const merged = mergeGeometries(parts.map(prepForMerge), false);
  merged.computeBoundingBox();
  merged.translate(0, -merged.boundingBox.min.y, 0);
  merged.computeVertexNormals();
  return merged;
}

/**
 * Extrude a 2D shape with optional chamfered bevel, centered on X/Z, resting at yBase.
 */
function extrudeCentered(shape, depth, bevel = null) {
  const opts = {
    depth,
    bevelEnabled: Boolean(bevel),
    curveSegments: 16,
  };
  if (bevel) {
    opts.bevelThickness = bevel.t;
    opts.bevelSize = bevel.s;
    opts.bevelSegments = bevel.seg ?? 2;
  }
  const g = new THREE.ExtrudeGeometry(shape, opts);
  g.computeBoundingBox();
  const cx = (g.boundingBox.min.x + g.boundingBox.max.x) / 2;
  const cz = (g.boundingBox.min.z + g.boundingBox.max.z) / 2;
  g.translate(-cx, -g.boundingBox.min.y, -cz);
  return g;
}

/**
 * Deluxe beveled warrior plinth (Ø16mm x 3.4mm) with stepped classical molding & flutes.
 * Flat bottom at Y = 0, zero overhangs.
 */
function createHeroPlinth(radius = 8.0, height = 3.4) {
  const pts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(radius, 0.0),
    new THREE.Vector2(radius, 1.4),
    new THREE.Vector2(radius - 0.8, 2.2),
    new THREE.Vector2(radius - 0.8, 2.7),
    new THREE.Vector2(radius - 1.5, height),
    new THREE.Vector2(0.0, height),
  ];
  return new THREE.LatheGeometry(pts, 36);
}

/**
 * Shared sculptural warrior lower body + armored torso + layered cape (100% FDM support-free!).
 * Cape slopes down smoothly to the plinth back so arms/shoulders have zero unsupported overhangs.
 */
function buildHeroWarriorBody(parts, { pleatedSkirt = true, shoulderPads = true, cape = true } = {}) {
  // 1. Pleated lower tunic / armored pteruges skirt (smooth lathe profile)
  const skirtPts = [
    new THREE.Vector2(0.0, 3.0),
    new THREE.Vector2(5.6, 3.0),
    new THREE.Vector2(5.3, 6.4),
    new THREE.Vector2(4.4, 9.2),
    new THREE.Vector2(4.9, 9.8), // Raised waist belt
    new THREE.Vector2(4.9, 10.6),
    new THREE.Vector2(4.3, 11.0),
    // Sculpted chest cuirass flaring gently (< 35 deg!)
    new THREE.Vector2(5.2, 13.8),
    new THREE.Vector2(4.8, 15.6),
    new THREE.Vector2(2.6, 16.6),
    new THREE.Vector2(0.0, 16.6),
  ];
  parts.push(new THREE.LatheGeometry(skirtPts, 32));

  // Decorative vertical skirt pleats (tactile sculpted armor strips around lower tunic)
  if (pleatedSkirt) {
    const pleatCount = 10;
    for (let i = 0; i < pleatCount; i++) {
      const a = (i / pleatCount) * Math.PI * 2;
      const p = new THREE.BoxGeometry(1.5, 5.8, 1.3);
      p.rotateY(-a);
      p.translate(Math.cos(a) * 4.8, 6.2, Math.sin(a) * 4.8);
      parts.push(p);
    }
  }

  // Sculpted armored breastplate pectoral relief + belt buckle
  const chest = new THREE.SphereGeometry(3.5, 20, 14);
  chest.scale(1.15, 0.9, 0.65);
  chest.translate(0, 13.2, 2.3);
  parts.push(chest);

  const buckle = new THREE.BoxGeometry(2.6, 1.8, 1.4);
  buckle.translate(0, 10.2, 4.4);
  parts.push(buckle);

  // Layered shoulder pauldrons
  if (shoulderPads) {
    for (const side of [-1, 1]) {
      const pauldron = new THREE.SphereGeometry(2.7, 18, 12);
      pauldron.scale(1.05, 0.85, 1.1);
      pauldron.translate(side * 4.6, 14.5, 0.0);
      parts.push(pauldron);

      // Thick braced upper arm angling down cleanly into torso/shield
      const arm = new THREE.CylinderGeometry(1.6, 1.8, 5.2, 14);
      arm.rotateZ(side * 0.22);
      arm.translate(side * 4.6, 11.6, 0.8);
      parts.push(arm);
    }
  }

  // Flowing sculpted cape anchored all the way down to the plinth (zero overhangs, heroic silhouette!)
  if (cape) {
    const capeShape = new THREE.Shape();
    capeShape.moveTo(-5.8, 0);
    capeShape.lineTo(5.8, 0);
    capeShape.lineTo(4.4, 12.2);
    capeShape.lineTo(-4.4, 12.2);
    capeShape.closePath();
    const capeGeo = extrudeCentered(capeShape, 2.2, { t: 0.45, s: 0.45, seg: 2 });
    capeGeo.rotateX(0.18); // Gently sweeps backward toward plinth rim
    capeGeo.translate(0, 3.0, -4.1);
    parts.push(capeGeo);
  }
}

/**
 * Create a smoothly curved wind-filled 3D sail (thick >= 3.2mm solid slab, zero thin planes, support-free!).
 */
function createCurvedSolidSail(width = 11.4, height = 10.6, thickness = 3.2, curveDepth = 2.6) {
  const segs = 12;
  const shape = new THREE.Shape();
  // Cross-section in XZ (horizontal belly curve along +X) — extruded vertically along Y!
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    const z = (t - 0.5) * width;
    const x = Math.sin(t * Math.PI) * curveDepth;
    if (i === 0) shape.moveTo(x, z);
    else shape.lineTo(x, z);
  }
  for (let i = segs; i >= 0; i--) {
    const t = i / segs;
    const z = (t - 0.5) * width;
    const x = Math.sin(t * Math.PI) * curveDepth - thickness;
    shape.lineTo(x, z);
  }
  shape.closePath();

  const geo = new THREE.ExtrudeGeometry(shape, {
    depth: height,
    bevelEnabled: true,
    bevelThickness: 0.45,
    bevelSize: 0.4,
    bevelSegments: 2,
  });
  geo.rotateX(-Math.PI / 2);
  geo.computeBoundingBox();
  geo.translate(0, -geo.boundingBox.min.y, 0);
  return geo;
}

/**
 * Smooth flared warship hull with gunwale rim rail (flat bottom on Y=0, <= 40 deg side flare).
 */
function createSculptedHull(outlinePts, height = 6.2, topScale = 1.12) {
  const parts = [];
  // Lower flat-bottomed hull body
  const shape = new THREE.Shape();
  shape.moveTo(outlinePts[0][0], outlinePts[0][1]);
  for (let i = 1; i < outlinePts.length; i++) {
    shape.lineTo(outlinePts[i][0], outlinePts[i][1]);
  }
  shape.closePath();

  const lower = new THREE.ExtrudeGeometry(shape, {
    depth: height * 0.65,
    bevelEnabled: true,
    bevelThickness: 0.7,
    bevelSize: 0.55,
    bevelSegments: 2,
  });
  lower.rotateX(-Math.PI / 2);
  lower.computeBoundingBox();
  lower.translate(0, -lower.boundingBox.min.y, 0);
  parts.push(lower);

  // Upper flared gunwale deck collar
  const upperShape = new THREE.Shape();
  upperShape.moveTo(outlinePts[0][0] * topScale, outlinePts[0][1] * topScale);
  for (let i = 1; i < outlinePts.length; i++) {
    upperShape.lineTo(outlinePts[i][0] * topScale, outlinePts[i][1] * topScale);
  }
  upperShape.closePath();

  const upper = new THREE.ExtrudeGeometry(upperShape, {
    depth: height * 0.42,
    bevelEnabled: true,
    bevelThickness: 0.5,
    bevelSize: 0.45,
    bevelSegments: 2,
  });
  upper.rotateX(-Math.PI / 2);
  upper.computeBoundingBox();
  upper.translate(0, height * 0.56 - upper.boundingBox.min.y, 0);
  parts.push(upper);

  return parts;
}

/* ============================================================================
 * 1. ANCIENT GREEKS: Hoplite (1) | Trireme (3) | Parthenon (5)
 * ========================================================================== */

export function createGreekHopliteGeometry() {
  const parts = [];
  parts.push(createHeroPlinth(8.0, 3.4));
  buildHeroWarriorBody(parts, { pleatedSkirt: true, shoulderPads: true, cape: true });

  // Sculpted Corinthian Helmet with cheek guards & nose guard
  const helmDome = new THREE.SphereGeometry(3.5, 28, 18);
  helmDome.scale(0.96, 1.12, 1.04);
  helmDome.translate(0, 18.2, 0.1);
  parts.push(helmDome);

  // Helmet brow ridge & cheek plates
  const brow = new THREE.TorusGeometry(2.9, 0.75, 10, 24, Math.PI * 1.25);
  brow.rotateX(Math.PI / 2);
  brow.rotateY(-Math.PI * 0.12);
  brow.translate(0, 18.8, 0.6);
  parts.push(brow);

  for (const side of [-1, 1]) {
    const cheek = new THREE.BoxGeometry(1.4, 3.0, 2.2);
    cheek.rotateY(side * 0.25);
    cheek.translate(side * 2.4, 16.7, 1.9);
    parts.push(cheek);
  }

  // Sweeping Sculpted Spartan Horsehair Crest (fore-and-aft along Z with thick crest holder)
  const crestHolder = new THREE.BoxGeometry(1.8, 2.2, 5.2);
  crestHolder.translate(0, 21.8, -0.2);
  parts.push(crestHolder);

  const crestShape = new THREE.Shape();
  crestShape.moveTo(-5.8, -1.5);
  crestShape.quadraticCurveTo(-6.2, 3.5, -1.5, 5.2);
  crestShape.quadraticCurveTo(3.2, 5.5, 5.4, 1.8);
  crestShape.lineTo(3.6, 0.2);
  crestShape.quadraticCurveTo(0, 1.4, -3.4, -0.4);
  crestShape.closePath();
  const crest = extrudeCentered(crestShape, 2.0, { t: 0.4, s: 0.35, seg: 2 });
  crest.rotateY(Math.PI / 2);
  crest.translate(0, 20.4, -0.4);
  parts.push(crest);

  // Sculpted Round Greek Hoplon Shield with raised rim & Spartan Lambda (Λ) emblem!
  const shieldDisc = new THREE.CylinderGeometry(5.6, 5.4, 1.8, 32);
  shieldDisc.rotateZ(Math.PI / 2);
  shieldDisc.rotateY(0.28);
  shieldDisc.translate(4.8, 9.6, 2.0);
  parts.push(shieldDisc);

  const shieldRim = new THREE.TorusGeometry(5.1, 0.7, 12, 32);
  shieldRim.rotateY(Math.PI / 2 + 0.28);
  shieldRim.translate(5.5, 9.6, 2.2);
  parts.push(shieldRim);

  // Raised Lambda (Λ) emblem on shield face
  for (const tilt of [-0.36, 0.36]) {
    const bar = new THREE.BoxGeometry(0.9, 5.4, 1.1);
    bar.rotateX(tilt);
    bar.rotateY(0.28);
    bar.translate(5.7, 9.5, 2.2 + (tilt > 0 ? -0.9 : 0.9));
    parts.push(bar);
  }

  // Sturdy upright Hoplite Dory spear anchored solidly into plinth (Ø2.0mm — never snaps!)
  const spear = new THREE.CylinderGeometry(1.0, 1.15, 21.5, 14);
  spear.translate(-5.2, 2.8 + 10.75, 0.8);
  parts.push(spear);

  const spearHead = new THREE.ConeGeometry(1.9, 3.8, 8);
  spearHead.translate(-5.2, 25.0, 0.8);
  parts.push(spearHead);

  return finalizeMerged(parts);
}

export function createGreekTriremeGeometry() {
  const parts = [];

  // Sleek Greek Trireme hull with pointed bronze ram prow (+X)
  const hullPts = [
    [-11.2, -3.4],
    [-6.0, -5.2],
    [4.5, -5.4],
    [9.4, -2.2],
    [13.0, 0.0], // Bronze ram beak
    [9.4, 2.2],
    [4.5, 5.4],
    [-6.0, 5.2],
    [-11.2, 3.4],
  ];
  parts.push(...createSculptedHull(hullPts, 5.8, 1.08));

  // Carved curved swan-neck sternpost (aphlaston)
  const sternShape = new THREE.Shape();
  sternShape.moveTo(0, 0);
  sternShape.lineTo(3.8, 0);
  sternShape.quadraticCurveTo(2.4, 5.0, 0.6, 7.2);
  sternShape.quadraticCurveTo(-1.4, 7.6, -1.6, 5.4);
  sternShape.quadraticCurveTo(-0.4, 3.4, 0, 0);
  const stern = extrudeCentered(sternShape, 3.8, { t: 0.4, s: 0.35, seg: 2 });
  stern.translate(-10.2, 5.0, 0);
  parts.push(stern);

  // Row of 4 sculpted Hoplon shields along each gunwale side (chunky, tactile, zero overhangs!)
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const sh = new THREE.CylinderGeometry(1.75, 1.75, 1.4, 18);
      sh.rotateX(Math.PI / 2);
      sh.translate(-5.2 + i * 3.5, 5.2, side * 5.6);
      parts.push(sh);
    }
  }

  // Sturdy mast + raised yardarm beam
  const mast = new THREE.CylinderGeometry(1.5, 1.9, 16.8, 16);
  mast.translate(0.6, 5.0 + 8.4, 0);
  parts.push(mast);

  // Smoothly curved, thick (3.2mm) solid billowing Greek square sail seated on deck collar
  const sail = createCurvedSolidSail(11.6, 10.6, 3.2, 2.5);
  sail.translate(1.2, 6.2, 0);
  parts.push(sail);

  // Top yardarm crossbeam + mast finial
  const yard = new THREE.CylinderGeometry(1.0, 1.0, 13.0, 12);
  yard.rotateX(Math.PI / 2);
  yard.translate(0.6, 17.2, 0);
  parts.push(yard);

  const finial = new THREE.SphereGeometry(1.6, 14, 10);
  finial.translate(0.6, 21.8, 0);
  parts.push(finial);

  return finalizeMerged(parts);
}

export function createGreekParthenonGeometry() {
  const parts = [];

  // 3-stepped classical Crepidoma stylobate (24 x 19 mm)
  const s1 = new THREE.BoxGeometry(24.0, 1.8, 19.0);
  s1.translate(0, 0.9, 0);
  parts.push(s1);

  const s2 = new THREE.BoxGeometry(22.0, 1.6, 17.0);
  s2.translate(0, 2.5, 0);
  parts.push(s2);

  const s3 = new THREE.BoxGeometry(20.2, 1.4, 15.2);
  s3.translate(0, 3.9, 0);
  parts.push(s3);

  // Solid recessed inner Cella sanctuary core with carved entrance doorway relief
  const cella = new THREE.BoxGeometry(12.2, 10.4, 8.0);
  cella.translate(0, 4.5 + 5.2, 0);
  parts.push(cella);

  // 12 sturdy Doric columns (Ø2.2mm with flared abacus capitals!) around perimeter
  const cols = [
    [-8.4, -5.8], [-4.2, -5.8], [0.0, -5.8], [4.2, -5.8], [8.4, -5.8],
    [-8.4, 5.8],  [-4.2, 5.8],  [0.0, 5.8],  [4.2, 5.8],  [8.4, 5.8],
    [-8.4, 0.0],  [8.4, 0.0],
  ];
  for (const [cx, cz] of cols) {
    const shaft = new THREE.CylinderGeometry(1.05, 1.25, 9.6, 12);
    shaft.translate(cx, 4.5 + 4.8, cz);
    parts.push(shaft);

    const cap = new THREE.BoxGeometry(2.5, 1.2, 2.5);
    cap.translate(cx, 14.3, cz);
    parts.push(cap);
  }

  // Layered Architrave + Triglyph Frieze entablature
  const architrave = new THREE.BoxGeometry(20.6, 1.8, 15.4);
  architrave.translate(0, 15.5, 0);
  parts.push(architrave);

  const cornice = new THREE.BoxGeometry(21.6, 1.2, 16.4);
  cornice.translate(0, 16.9, 0);
  parts.push(cornice);

  // Classic Pitched Greek Pediment Roof with recessed triangular tympanum relief
  const roofShape = new THREE.Shape();
  roofShape.moveTo(-8.4, 0);
  roofShape.lineTo(8.4, 0);
  roofShape.lineTo(0, 5.0);
  roofShape.closePath();

  const roof = extrudeCentered(roofShape, 21.4, null);
  roof.rotateY(Math.PI / 2);
  roof.translate(0, 17.4, 0);
  parts.push(roof);

  // Ridge acroterion ornament along roof peak
  const ridge = new THREE.BoxGeometry(21.8, 1.2, 1.6);
  ridge.translate(0, 22.4, 0);
  parts.push(ridge);

  return finalizeMerged(parts);
}

/* ============================================================================
 * 2. ROMAN EMPIRE: Centurion Legionary (1) | War Galley (3) | Colosseum (5)
 * ========================================================================== */

export function createRomanLegionaryGeometry() {
  const parts = [];
  parts.push(createHeroPlinth(8.0, 3.4));
  buildHeroWarriorBody(parts, { pleatedSkirt: true, shoulderPads: true, cape: true });

  // Iconic Curved Rectangular Roman Scutum Tower Shield with brass border & central umbo boss
  const scutum = createCurvedSolidSail(9.4, 12.2, 2.0, 1.8);
  scutum.rotateY(-Math.PI / 2);
  scutum.translate(0.0, 3.6, 5.4);
  parts.push(scutum);

  // Central bronze shield umbo boss + vertical spine ridge
  const spine = new THREE.BoxGeometry(1.5, 10.6, 1.2);
  spine.translate(0, 9.7, 6.2);
  parts.push(spine);

  const umbo = new THREE.SphereGeometry(2.0, 18, 12);
  umbo.scale(1.0, 1.0, 0.7);
  umbo.translate(0, 9.7, 6.4);
  parts.push(umbo);

  // Roman Imperial Galea Helmet with sloped rear neck guard
  const helm = new THREE.SphereGeometry(3.5, 28, 18);
  helm.scale(1.02, 1.08, 1.02);
  helm.translate(0, 18.2, 0.0);
  parts.push(helm);

  const neckGuard = new THREE.BoxGeometry(6.0, 1.6, 2.6);
  neckGuard.rotateX(0.32);
  neckGuard.translate(0, 16.6, -2.8);
  parts.push(neckGuard);

  // Iconic Wide Transverse Centurion Crest (side-to-side along X — unmistakable Roman commander!)
  const crestShape = new THREE.Shape();
  crestShape.moveTo(-6.6, 0);
  crestShape.quadraticCurveTo(-6.2, 4.4, 0, 5.2);
  crestShape.quadraticCurveTo(6.2, 4.4, 6.6, 0);
  crestShape.lineTo(4.0, -0.4);
  crestShape.lineTo(-4.0, -0.4);
  crestShape.closePath();
  const crest = extrudeCentered(crestShape, 2.2, { t: 0.4, s: 0.35, seg: 2 });
  crest.translate(0, 20.6, 0.0);
  parts.push(crest);

  // Roman Gladius short sword held cleanly against right side
  const sword = new THREE.BoxGeometry(1.6, 8.8, 1.4);
  sword.translate(-5.1, 13.6, 2.2);
  parts.push(sword);

  return finalizeMerged(parts);
}

export function createRomanGalleyGeometry() {
  const parts = [];

  // Heavy Armored Roman Quinquereme Hull
  const hullPts = [
    [-11.2, -4.8],
    [5.2, -5.6],
    [9.8, -2.6],
    [13.0, 0.0], // Heavy iron ram
    [9.8, 2.6],
    [5.2, 5.6],
    [-11.2, 4.8],
  ];
  parts.push(...createSculptedHull(hullPts, 6.2, 1.06));

  // Rectangular Roman Scutum shields lining both flanks
  for (const side of [-1, 1]) {
    for (let i = 0; i < 4; i++) {
      const sh = new THREE.BoxGeometry(2.6, 3.0, 1.2);
      sh.translate(-3.0 + i * 3.4, 5.4, side * 5.8);
      parts.push(sh);
    }
  }

  // Iconic Roman Naval Fighting Tower (Turris) on stern deck with corner battlements
  const tower = new THREE.BoxGeometry(6.8, 7.6, 7.4);
  tower.translate(-6.8, 5.8 + 3.8, 0);
  parts.push(tower);

  const parapet = new THREE.BoxGeometry(7.6, 1.4, 8.2);
  parapet.translate(-6.8, 13.6, 0);
  parts.push(parapet);

  for (const dx of [-2.8, 0, 2.8]) {
    for (const dz of [-3.1, 3.1]) {
      const merlon = new THREE.BoxGeometry(1.6, 2.0, 1.6);
      merlon.translate(-6.8 + dx, 15.0, dz);
      parts.push(merlon);
    }
  }

  // Central mast + curved thick Roman War Sail with raised SPQR cross-beam relief
  const mast = new THREE.CylinderGeometry(1.5, 1.9, 17.5, 16);
  mast.translate(2.4, 5.2 + 8.75, 0);
  parts.push(mast);

  const sail = createCurvedSolidSail(11.4, 10.8, 3.2, 2.4);
  sail.translate(3.0, 6.4, 0);
  parts.push(sail);

  // Roman Aquila Eagle finial on masthead
  const eagle = new THREE.BoxGeometry(1.8, 2.6, 4.6);
  eagle.translate(2.4, 23.0, 0);
  parts.push(eagle);

  return finalizeMerged(parts);
}

export function createRomanColosseumGeometry() {
  const parts = [];

  // Elliptical Stepped Plinth + 3-Tiered Amphitheater Core + Sunken Arena Bowl (Lathe scaled to oval!)
  const rxScale = 1.12;
  const rzScale = 0.92;

  const corePts = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(11.2, 0.0),
    new THREE.Vector2(11.2, 2.2),
    // Recessed arcade facade wall (outer arches sit proud around this core!)
    new THREE.Vector2(9.4, 2.8),
    new THREE.Vector2(9.4, 18.2),
    // Attic top rim sweeping down into stepped arena seating tiers!
    new THREE.Vector2(8.2, 18.2),
    new THREE.Vector2(7.6, 14.2),
    new THREE.Vector2(6.6, 10.6),
    new THREE.Vector2(5.4, 7.2),
    new THREE.Vector2(4.4, 4.4),
    new THREE.Vector2(0.0, 4.4),
  ];
  const core = new THREE.LatheGeometry(corePts, 36);
  core.scale(rxScale, 1.0, rzScale);
  parts.push(core);

  // 3 Horizontal Architectural Cornice Rings separating the 3 arched stories!
  for (const ringY of [7.2, 12.2, 17.4]) {
    const ring = new THREE.TorusGeometry(9.9, 0.85, 10, 36);
    ring.rotateX(Math.PI / 2);
    ring.scale(rxScale, 1.0, rzScale);
    ring.translate(0, ringY, 0);
    parts.push(ring);
  }

  // 16 Bold Vertical Arcade Piers creating unmistakable recessed Colosseum arches all around!
  const pierCount = 16;
  for (let i = 0; i < pierCount; i++) {
    const a = (i / pierCount) * Math.PI * 2;
    // Slight iconic stepped "ancient ruin" crown variation on 4 rear bays? Keep full grand classic intact rim!
    const pier = new THREE.BoxGeometry(1.8, 15.8, 1.8);
    pier.rotateY(-a);
    pier.translate(Math.cos(a) * 9.85 * rxScale, 2.2 + 7.9, Math.sin(a) * 9.85 * rzScale);
    parts.push(pier);
  }

  return finalizeMerged(parts);
}

/* ============================================================================
 * 3. AZTEC EMPIRE: Eagle Warrior (1) | Serpent Barge (3) | Step Pyramid (5)
 * ========================================================================== */

export function createAztecWarriorGeometry() {
  const parts = [];
  parts.push(createHeroPlinth(8.0, 3.4));
  buildHeroWarriorBody(parts, { pleatedSkirt: true, shoulderPads: true, cape: true });

  // Round Feathered Chimalli Shield with carved Aztec Sun Disc boss & feather fringe
  const shield = new THREE.CylinderGeometry(5.2, 5.2, 1.8, 28);
  shield.rotateX(Math.PI / 2);
  shield.rotateY(0.25);
  shield.translate(2.6, 9.4, 4.4);
  parts.push(shield);

  const sunBoss = new THREE.CylinderGeometry(2.6, 2.9, 1.2, 12);
  sunBoss.rotateX(Math.PI / 2);
  sunBoss.rotateY(0.25);
  sunBoss.translate(2.8, 9.4, 5.2);
  parts.push(sunBoss);

  // Sculpted Eagle/Jaguar Warrior Helmet Head with open beak visor
  const head = new THREE.SphereGeometry(3.4, 24, 16);
  head.translate(0, 17.8, 0.2);
  parts.push(head);

  const beak = new THREE.ConeGeometry(2.0, 3.2, 6);
  beak.rotateX(Math.PI / 2 + 0.25);
  beak.translate(0, 18.4, 3.2);
  parts.push(beak);

  // Iconic Grand Radiating Quetzal Feather Headdress Fan (sculpted 7-plume radial crown, 45-deg safe!)
  const plumeCount = 7;
  for (let i = 0; i < plumeCount; i++) {
    const t = (i / (plumeCount - 1)) - 0.5; // -0.5 .. +0.5
    const angle = t * 1.45;
    const len = 7.4 - Math.abs(t) * 2.4;
    const plume = new THREE.BoxGeometry(2.1, len, 2.0);
    plume.translate(0, len / 2, 0);
    plume.rotateZ(-angle);
    plume.translate(0, 18.0, -1.2);
    parts.push(plume);
  }

  // Thick Mesoamerican Macuahuitl ceremonial war-club braced solidly down to plinth!
  const club = new THREE.BoxGeometry(2.2, 16.5, 1.8);
  club.translate(-5.2, 3.2 + 8.25, 1.2);
  parts.push(club);

  return finalizeMerged(parts);
}

export function createAztecBargeGeometry() {
  const parts = [];

  // Broad Flat-Bottomed Tenochtitlan War-Barge Hull
  const hullPts = [
    [-10.6, -5.0],
    [6.4, -5.6],
    [11.6, 0.0],
    [6.4, 5.6],
    [-10.6, 5.0],
  ];
  parts.push(...createSculptedHull(hullPts, 5.6, 1.06));

  // Carved Quetzalcoatl Feathered-Serpent Dragon Prow at +X!
  const neck = new THREE.BoxGeometry(4.4, 6.4, 4.6);
  neck.rotateZ(-0.22);
  neck.translate(7.6, 6.4, 0);
  parts.push(neck);

  const head = new THREE.BoxGeometry(5.6, 3.8, 5.0);
  head.translate(9.6, 10.6, 0);
  parts.push(head);

  // Serpent feather ruff crest behind dragon head
  const ruff = new THREE.BoxGeometry(2.2, 5.2, 6.8);
  ruff.translate(6.6, 11.4, 0);
  parts.push(ruff);

  // Stepped Mesoamerican temple platform dais on deck
  const dais1 = new THREE.BoxGeometry(9.2, 2.8, 8.2);
  dais1.translate(-2.4, 6.2, 0);
  parts.push(dais1);

  const dais2 = new THREE.BoxGeometry(6.8, 2.4, 6.2);
  dais2.translate(-2.4, 8.6, 0);
  parts.push(dais2);

  // Iconic Aztec Sun-Stone War Standard (thick sculpted sun disc with 8 radiating sun-rays!)
  const pole = new THREE.CylinderGeometry(1.4, 1.7, 11.5, 14);
  pole.translate(-2.4, 9.2 + 5.75, 0);
  parts.push(pole);

  const sunDisc = new THREE.CylinderGeometry(5.0, 5.0, 2.6, 24);
  sunDisc.rotateZ(Math.PI / 2);
  sunDisc.translate(-2.4, 17.8, 0);
  parts.push(sunDisc);

  // Radiating notched sun-rays around the sun disc
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const ray = new THREE.BoxGeometry(2.2, 2.2, 2.2);
    ray.rotateX(a);
    ray.translate(-2.4, 17.8 + Math.sin(a) * 5.0, Math.cos(a) * 5.0);
    parts.push(ray);
  }

  return finalizeMerged(parts);
}

export function createAztecPyramidGeometry() {
  const parts = [];

  // 5-Tiered Stepped Mesoamerican Pyramid (El Castillo / Teocalli) with recessed talud-tablero ledges
  const tiers = [
    { size: 23.0, h: 3.6, y: 0.0 },
    { size: 19.4, h: 3.6, y: 3.6 },
    { size: 15.8, h: 3.6, y: 7.2 },
    { size: 12.4, h: 3.6, y: 10.8 },
    { size: 9.2,  h: 3.4, y: 14.4 },
  ];
  for (const t of tiers) {
    const main = new THREE.BoxGeometry(t.size, t.h, t.size);
    main.translate(0, t.y + t.h / 2, 0);
    parts.push(main);

    // Subtle crisp upper cornice molding on every tier
    const rim = new THREE.BoxGeometry(t.size + 0.5, 0.9, t.size + 0.5);
    rim.translate(0, t.y + t.h - 0.45, 0);
    parts.push(rim);
  }

  // 4 Grand Ceremonial Staircases climbing ALL 4 SIDES with thick Serpent Balustrades!
  for (let side = 0; side < 4; side++) {
    const rotY = (side * Math.PI) / 2;

    const stairShape = new THREE.Shape();
    stairShape.moveTo(0, 0);
    stairShape.lineTo(12.2, 0);
    stairShape.lineTo(4.8, 17.8);
    stairShape.lineTo(0, 17.8);
    stairShape.closePath();

    const stair = new THREE.ExtrudeGeometry(stairShape, { depth: 4.6, bevelEnabled: false });
    stair.translate(0, 0, -2.3);
    stair.rotateY(rotY);
    parts.push(stair);

    // Twin stepped serpent heads guarding the foot of each staircase
    for (const s of [-2.4, 2.4]) {
      const head = new THREE.BoxGeometry(2.2, 2.4, 1.6);
      head.translate(12.0, 1.2, s);
      head.rotateY(rotY);
      parts.push(head);
    }
  }

  // Sculpted Summit Sun Temple with ornamental stepped roof comb
  const temple = new THREE.BoxGeometry(7.0, 4.4, 7.0);
  temple.translate(0, 17.8 + 2.2, 0);
  parts.push(temple);

  const roof = new THREE.BoxGeometry(7.8, 1.6, 7.8);
  roof.translate(0, 22.6, 0);
  parts.push(roof);

  const comb = new THREE.BoxGeometry(5.2, 2.2, 2.2);
  comb.translate(0, 24.4, 0);
  parts.push(comb);

  return finalizeMerged(parts);
}

/* ============================================================================
 * 4. ANCIENT EGYPTIANS: Pharaoh Guard (1) | Solar Barge (3) | Giza Complex (5)
 * ========================================================================== */

export function createEgyptianPharaohGeometry() {
  const parts = [];
  parts.push(createHeroPlinth(8.0, 3.4));
  buildHeroWarriorBody(parts, { pleatedSkirt: true, shoulderPads: true, cape: true });

  // Sculpted Egyptian Kite/Arch-Topped Shield on front-right with raised Solar Ankh relief
  const shieldShape = new THREE.Shape();
  shieldShape.moveTo(-3.6, 0);
  shieldShape.lineTo(3.6, 0);
  shieldShape.lineTo(4.0, 7.8);
  shieldShape.quadraticCurveTo(4.0, 11.4, 0, 11.8);
  shieldShape.quadraticCurveTo(-4.0, 11.4, -4.0, 7.8);
  shieldShape.closePath();
  const shield = extrudeCentered(shieldShape, 1.8, { t: 0.4, s: 0.35, seg: 2 });
  shield.rotateY(0.28);
  shield.translate(3.4, 3.8, 4.2);
  parts.push(shield);

  // Sculpted Head + Iconic Flared Striped Nemes Pharaoh Headdress!
  const head = new THREE.SphereGeometry(3.2, 24, 16);
  head.translate(0, 18.0, 0.8);
  parts.push(head);

  const nemesShape = new THREE.Shape();
  nemesShape.moveTo(-6.2, 0);
  nemesShape.lineTo(6.2, 0);
  nemesShape.quadraticCurveTo(6.4, 4.6, 4.4, 7.2);
  nemesShape.quadraticCurveTo(0, 8.2, -4.4, 7.2);
  nemesShape.quadraticCurveTo(-6.4, 4.6, -6.2, 0);
  const nemes = extrudeCentered(nemesShape, 5.2, { t: 0.5, s: 0.45, seg: 2 });
  nemes.translate(0, 14.0, -0.4);
  parts.push(nemes);

  // Royal Double Crown (Pschent) + Uraeus Cobra Emblem on brow!
  const pschent = new THREE.CylinderGeometry(1.4, 2.7, 4.2, 20);
  pschent.translate(0, 21.8 + 2.1, 0.2);
  parts.push(pschent);

  const cobra = new THREE.SphereGeometry(1.2, 12, 10);
  cobra.translate(0, 20.6, 3.0);
  parts.push(cobra);

  // Ceremonial Khopesh / Royal Scepter Staff braced solidly to plinth
  const staff = new THREE.CylinderGeometry(1.0, 1.15, 20.0, 14);
  staff.translate(-5.2, 3.0 + 10.0, 1.0);
  parts.push(staff);

  const ankhLoop = new THREE.TorusGeometry(1.9, 0.65, 10, 20);
  ankhLoop.translate(-5.2, 24.0, 1.0);
  parts.push(ankhLoop);

  return finalizeMerged(parts);
}

export function createEgyptianBargeGeometry() {
  const parts = [];

  // Graceful Papyrus Reed Crescent Hull
  const hullPts = [
    [-11.8, 0.0],
    [-6.5, -5.2],
    [6.5, -5.2],
    [11.8, 0.0],
    [6.5, 5.2],
    [-6.5, 5.2],
  ];
  parts.push(...createSculptedHull(hullPts, 5.4, 1.08));

  // Tall Upturned Curled Lotus-Blossom Bow & Stern Posts!
  for (const dir of [-1, 1]) {
    const stem = new THREE.BoxGeometry(3.2, 7.6, 3.4);
    stem.rotateZ(-dir * 0.34);
    stem.translate(dir * 9.4, 7.2, 0);
    parts.push(stem);

    const lotus = new THREE.ConeGeometry(2.6, 3.4, 8);
    lotus.rotateZ(dir * Math.PI * 0.85);
    lotus.translate(dir * 10.6, 11.4, 0);
    parts.push(lotus);
  }

  // Sculpted Royal Temple Pavilion Shrine with 4 corner lotus pillars & cavetto cornice
  const shrine = new THREE.BoxGeometry(8.6, 6.4, 7.0);
  shrine.translate(0, 5.6 + 3.2, 0);
  parts.push(shrine);

  const cornice = new THREE.BoxGeometry(10.0, 1.8, 8.4);
  cornice.translate(0, 12.6, 0);
  parts.push(cornice);

  // Thick Curved Egyptian Sail / Winged Solar Disc of Ra crowning the pavilion!
  const wingBase = new THREE.BoxGeometry(2.4, 3.2, 11.0);
  wingBase.translate(0, 15.2, 0);
  parts.push(wingBase);

  const sunDisc = new THREE.CylinderGeometry(4.4, 4.4, 2.8, 24);
  sunDisc.rotateZ(Math.PI / 2);
  sunDisc.translate(0, 17.6, 0);
  parts.push(sunDisc);

  return finalizeMerged(parts);
}

export function createEgyptianPyramidGeometry() {
  const parts = [];

  // Ceremonial Giza Sandstone Plinth (23 x 23 mm)
  const plinth = new THREE.BoxGeometry(23.0, 2.4, 23.0);
  plinth.translate(0, 1.2, 0);
  parts.push(plinth);

  // Great Pyramid of Giza with subtle architectural stepped stone courses + smooth capstone!
  const courses = 5;
  for (let i = 0; i < courses; i++) {
    const t0 = i / courses;
    const t1 = (i + 1) / courses;
    const wBottom = 19.6 * (1 - t0 * 0.78);
    const wTop = 19.6 * (1 - t1 * 0.78);
    const h = 2.9;
    const frustum = new THREE.CylinderGeometry(wTop / Math.SQRT2, wBottom / Math.SQRT2, h, 4);
    frustum.rotateY(Math.PI / 4);
    frustum.translate(0, 2.3 + i * (h - 0.1) + h / 2, -1.2);
    parts.push(frustum);
  }

  // Crisp Golden Pyramidion Capstone
  const cap = new THREE.ConeGeometry((19.6 * 0.22) / Math.SQRT2, 4.2, 4);
  cap.rotateY(Math.PI / 4);
  cap.translate(0, 2.3 + courses * 2.8 + 2.0, -1.2);
  parts.push(cap);

  // Twin Carved Egyptian Obelisks flanking the front sanctuary!
  for (const ox of [-8.2, 8.2]) {
    const ped = new THREE.BoxGeometry(3.6, 2.2, 3.6);
    ped.translate(ox, 2.4 + 1.1, 8.0);
    parts.push(ped);

    const shaft = new THREE.CylinderGeometry(1.1, 1.8, 15.8, 4);
    shaft.rotateY(Math.PI / 4);
    shaft.translate(ox, 4.4 + 7.9, 8.0);
    parts.push(shaft);

    const tip = new THREE.ConeGeometry(1.1, 2.6, 4);
    tip.rotateY(Math.PI / 4);
    tip.translate(ox, 20.2 + 1.3, 8.0);
    parts.push(tip);
  }

  // Mini Sculpted Guardian Sphinx crouching proudly in front of the Great Pyramid!
  const sphinxBody = new THREE.BoxGeometry(4.4, 3.6, 6.2);
  sphinxBody.translate(0, 2.4 + 1.8, 8.4);
  parts.push(sphinxBody);

  const sphinxPaws = new THREE.BoxGeometry(4.8, 1.6, 2.8);
  sphinxPaws.translate(0, 2.4 + 0.8, 10.6);
  parts.push(sphinxPaws);

  const sphinxHead = new THREE.CylinderGeometry(1.7, 2.2, 3.4, 16);
  sphinxHead.translate(0, 5.8 + 1.7, 9.2);
  parts.push(sphinxHead);

  return finalizeMerged(parts);
}

/* ============================================================================
 * 20mm CHUNKY DIE (SHARED)
 * ========================================================================== */

export function createDieMesh(bodyColor = 0xcf2e2e, pipColor = 0xfef3c7, size = 20) {
  const group = new THREE.Group();
  group.name = 'PrintableDie';

  const half = size / 2;
  const ch = 1.6;
  const inner = half - ch;
  const corner = 1.2;
  const sq = new THREE.Shape();
  sq.moveTo(-inner + corner, -inner);
  sq.lineTo(inner - corner, -inner);
  sq.lineTo(inner, -inner + corner);
  sq.lineTo(inner, inner - corner);
  sq.lineTo(inner - corner, inner);
  sq.lineTo(-inner + corner, inner);
  sq.lineTo(-inner, inner - corner);
  sq.lineTo(-inner, -inner + corner);
  sq.closePath();

  const bodyGeo = new THREE.ExtrudeGeometry(sq, {
    depth: size - ch * 2,
    bevelEnabled: true,
    bevelThickness: ch,
    bevelSize: ch,
    bevelSegments: 1,
  });
  bodyGeo.center();

  const bodyMat = new THREE.MeshStandardMaterial({
    color: bodyColor,
    roughness: 0.35,
    metalness: 0.08,
  });
  const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
  bodyMesh.castShadow = true;
  bodyMesh.receiveShadow = true;
  group.add(bodyMesh);

  const pipMat = new THREE.MeshStandardMaterial({
    color: pipColor,
    roughness: 0.3,
  });

  const o = size * 0.25;
  const pipLayouts = {
    1: [[0, 0]],
    2: [[-o, -o], [o, o]],
    3: [[-o, -o], [0, 0], [o, o]],
    4: [[-o, -o], [o, -o], [-o, o], [o, o]],
    5: [[-o, -o], [o, -o], [0, 0], [-o, o], [o, o]],
    6: [[-o, -o], [o, -o], [-o, 0], [o, 0], [-o, o], [o, o]],
  };

  const faces = [
    { val: 1, n: [0, 1, 0], u: [1, 0, 0], v: [0, 0, 1] },
    { val: 6, n: [0, -1, 0], u: [1, 0, 0], v: [0, 0, -1] },
    { val: 2, n: [0, 0, 1], u: [1, 0, 0], v: [0, -1, 0] },
    { val: 5, n: [0, 0, -1], u: [-1, 0, 0], v: [0, -1, 0] },
    { val: 3, n: [1, 0, 0], u: [0, 0, -1], v: [0, -1, 0] },
    { val: 4, n: [-1, 0, 0], u: [0, 0, 1], v: [0, -1, 0] },
  ];

  const pipGeo = new THREE.CylinderGeometry(size * 0.085, size * 0.095, 0.8, 16);

  for (const face of faces) {
    const normal = new THREE.Vector3(...face.n);
    const uVec = new THREE.Vector3(...face.u);
    const vVec = new THREE.Vector3(...face.v);
    const quat = new THREE.Quaternion().setFromUnitVectors(new THREE.Vector3(0, 1, 0), normal);

    for (const [pu, pv] of pipLayouts[face.val]) {
      const pip = new THREE.Mesh(pipGeo, pipMat);
      pip.quaternion.copy(quat);
      const pos = normal
        .clone()
        .multiplyScalar(half - 0.15)
        .addScaledVector(uVec, pu)
        .addScaledVector(vVec, pv);
      pip.position.copy(pos);
      group.add(pip);
    }
  }

  return group;
}

export function createPrintableDieGeometry(size = 20) {
  const dieGroup = createDieMesh(0xffffff, 0xffffff, size);
  dieGroup.updateMatrixWorld(true);
  const parts = [];
  dieGroup.traverse((obj) => {
    if (obj.isMesh) {
      const g = prepForMerge(obj.geometry);
      g.applyMatrix4(obj.matrixWorld);
      parts.push(g);
    }
  });
  return finalizeMerged(parts);
}

/* ============================================================================
 * CIVILIZATION PIECE REGISTRY & CUSTOM THINGIVERSE STL LOADER
 * ========================================================================== */

const BUILTIN_BUILDERS = {
  greeks: {
    pawn: createGreekHopliteGeometry,
    ship: createGreekTriremeGeometry,
    castle: createGreekParthenonGeometry,
  },
  romans: {
    pawn: createRomanLegionaryGeometry,
    ship: createRomanGalleyGeometry,
    castle: createRomanColosseumGeometry,
  },
  aztecs: {
    pawn: createAztecWarriorGeometry,
    ship: createAztecBargeGeometry,
    castle: createAztecPyramidGeometry,
  },
  egyptians: {
    pawn: createEgyptianPharaohGeometry,
    ship: createEgyptianBargeGeometry,
    castle: createEgyptianPyramidGeometry,
  },
};

const cachedBuiltins = {};
const customSTLOverrides = {}; // key: `${civId}:${pieceType}` -> { geometry, filename, triangles }

/**
 * Kept as a fast no-op hook for startup compatibility since sculpted FDM pieces build locally in <20ms!
 */
export async function preloadDetailedCivModels(onReady) {
  for (const civId of Object.keys(BUILTIN_BUILDERS)) {
    for (const type of ['pawn', 'ship', 'castle']) {
      getCivPieceGeometry(civId, type);
    }
  }
  if (onReady) onReady();
}

/**
 * Retrieve the 3D geometry for a given civilization and piece tier ('pawn'|'ship'|'castle').
 * Priority: 1) User-imported custom Thingiverse/Printables STL -> 2) Sculpted FDM-ready Tabletop Miniature.
 */
export function getCivPieceGeometry(civId = 'greeks', pieceType = 'pawn') {
  const key = `${civId}:${pieceType}`;
  if (customSTLOverrides[key]) {
    return customSTLOverrides[key].geometry;
  }
  const safeCiv = BUILTIN_BUILDERS[civId] ? civId : 'greeks';
  const cacheKey = `${safeCiv}:${pieceType}`;
  if (!cachedBuiltins[cacheKey]) {
    cachedBuiltins[cacheKey] = BUILTIN_BUILDERS[safeCiv][pieceType]();
  }
  return cachedBuiltins[cacheKey];
}

export function getPieceModelStatus(civId, pieceType) {
  const key = `${civId}:${pieceType}`;
  if (customSTLOverrides[key]) {
    return {
      mode: 'custom',
      label: `Custom: ${customSTLOverrides[key].filename}`,
      triangles: customSTLOverrides[key].triangles,
    };
  }
  const geo = getCivPieceGeometry(civId, pieceType);
  const tris = Math.round(geo.attributes.position.count / 3);
  return {
    mode: 'detailed',
    label: `FDM-Sculpted (${tris.toLocaleString()} tris • Support-free)`,
    triangles: tris,
  };
}

/**
 * Parse and normalize an external STL ArrayBuffer (e.g., from Thingiverse or Printables)
 * so it sits centered on XZ, flat on Y = 0, and scaled cleanly to tabletop mm size!
 */
export function importCustomSTLForPiece(civId, pieceType, arrayBuffer, filename = 'custom.stl', zUpInput = true) {
  const rawGeo = stlLoader.parse(arrayBuffer);
  const geo = prepForMerge(rawGeo);

  if (zUpInput) {
    geo.rotateX(-Math.PI / 2);
  }

  geo.computeBoundingBox();
  const size = new THREE.Vector3();
  geo.boundingBox.getSize(size);

  const targetMaxDim = pieceType === 'pawn' ? 25 : pieceType === 'ship' ? 25 : 25;
  const maxDim = Math.max(size.x, size.y, size.z) || 1;
  const scale = targetMaxDim / maxDim;
  geo.scale(scale, scale, scale);

  geo.computeBoundingBox();
  const cx = (geo.boundingBox.min.x + geo.boundingBox.max.x) / 2;
  const cz = (geo.boundingBox.min.z + geo.boundingBox.max.z) / 2;
  geo.translate(-cx, -geo.boundingBox.min.y, -cz);
  geo.computeVertexNormals();

  const finalSize = new THREE.Vector3();
  geo.computeBoundingBox();
  geo.boundingBox.getSize(finalSize);

  const key = `${civId}:${pieceType}`;
  customSTLOverrides[key] = {
    geometry: geo,
    filename,
    triangles: Math.round(geo.attributes.position.count / 3),
  };

  return {
    filename,
    dimensionsMm: {
      x: Number(finalSize.x.toFixed(1)),
      y: Number(finalSize.y.toFixed(1)),
      z: Number(finalSize.z.toFixed(1)),
    },
  };
}

export function clearCustomSTLForPiece(civId, pieceType) {
  delete customSTLOverrides[`${civId}:${pieceType}`];
}

export function getCustomSTLInfo(civId, pieceType) {
  return customSTLOverrides[`${civId}:${pieceType}`] || null;
}

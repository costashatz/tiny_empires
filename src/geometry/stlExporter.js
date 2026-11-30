import * as THREE from 'three';
import { STLExporter } from 'three/examples/jsm/exporters/STLExporter.js';
import { BOARD, PLATE_BY_ID, TERRITORIES, CIVILIZATION_LIST } from '../data/mapData.js';
import {
  BOARD_QUALITY,
  createOceanPlateGeometries,
  createContinentHeightmapGeometry,
  createOuterFrameGeometriesForPlate,
  createCompassRoseGeometries,
  createIsletGeometriesForPlate,
  createTreeGeometriesForPlate,
  createTroopPadGeometry,
  createLandRoadGeometriesForPlate,
  createTerritoryNameplatesForPlate,
  createOceanPlaquesForPlate,
  createSeaSteppingStonesForPlate,
} from './boardGeometry.js';
import {
  getCivPieceGeometry,
  createPrintableDieGeometry,
} from './pieceGeometry.js';

const exporter = new STLExporter();

/**
 * Convert a Three.js Y-up Group/Mesh into a Slicer-ready Z-up Group
 * centered at X=0, Y=0 with its flat bottom resting exactly on Z = 0.
 */
export function prepareForSlicer(sourceObject) {
  const clone = sourceObject.clone(true);
  clone.position.set(0, 0, 0);
  clone.rotation.set(0, 0, 0);
  clone.scale.set(1, 1, 1);

  const wrapper = new THREE.Group();
  clone.rotation.x = Math.PI / 2;
  wrapper.add(clone);
  wrapper.updateMatrixWorld(true);

  const box = new THREE.Box3().setFromObject(wrapper);
  const centerX = (box.min.x + box.max.x) / 2;
  const centerY = (box.min.y + box.max.y) / 2;
  const minZ = box.min.z;

  wrapper.position.set(-centerX, -centerY, -minZ);
  wrapper.updateMatrixWorld(true);

  const finalBox = new THREE.Box3().setFromObject(wrapper);
  const dims = new THREE.Vector3();
  finalBox.getSize(dims);

  return {
    object: wrapper,
    dimensionsMm: {
      x: Number(dims.x.toFixed(2)),
      y: Number(dims.y.toFixed(2)),
      z: Number(dims.z.toFixed(2)),
    },
    minZ: Number(finalBox.min.z.toFixed(4)),
  };
}

/**
 * Build a standalone watertight Three.js group for a single 180x180mm topographic plate ready for STL export.
 * @param {string} plateId - 'na' | 'eu' | 'as' | 'sa' | 'af' | 'oc'
 * @param {'combined' | 'ocean' | 'continent'} partType
 * @param {number} tolerance - FDM clearance in mm
 */
export function buildExportablePlateGroup(plateId, partType = 'combined', tolerance = BOARD.defaultTolerance) {
  const plate = PLATE_BY_ID[plateId];
  if (!plate) throw new Error(`Unknown plate: ${plateId}`);

  const group = new THREE.Group();
  const mat = new THREE.MeshStandardMaterial();

  const includeOcean = partType === 'combined' || partType === 'ocean';
  const includeContinent = partType === 'combined' || partType === 'continent';
  const withPocket = partType === 'ocean';

  if (includeOcean) {
    // Ultra-smooth 160x160 ocean wave heightmap (1.10 mm mesh spacing) for silky 3D printing!
    for (const geo of createOceanPlateGeometries(plate, tolerance, withPocket, BOARD_QUALITY.ultra)) {
      group.add(new THREE.Mesh(geo, mat));
    }
    for (const fGeo of createOuterFrameGeometriesForPlate(plate)) {
      group.add(new THREE.Mesh(fGeo, mat));
    }
    if (plate.compassRose) {
      const { x, y, radius } = plate.compassRose;
      for (const cGeo of createCompassRoseGeometries(x, y, radius, BOARD.oceanThickness)) {
        group.add(new THREE.Mesh(cGeo, mat));
      }
    }
    for (const iGeo of createIsletGeometriesForPlate(plate)) {
      group.add(new THREE.Mesh(iGeo, mat));
    }
    for (const sGeo of createSeaSteppingStonesForPlate(plate)) {
      group.add(new THREE.Mesh(sGeo, mat));
    }
    const oceanPlaques = createOceanPlaquesForPlate(plate);
    for (const tGeo of oceanPlaques.tablets) group.add(new THREE.Mesh(tGeo, mat));
    for (const lGeo of oceanPlaques.letters) group.add(new THREE.Mesh(lGeo, mat));
  }

  if (includeContinent) {
    // Ultra-smooth 220x220 topographic land heightmap (0.78 mm precision!) for museum-grade FDM prints!
    const yBottom = partType === 'continent' ? BOARD.oceanThickness - 1.0 : BOARD.oceanThickness - 0.5;
    const landGeo = createContinentHeightmapGeometry(plate, yBottom, BOARD_QUALITY.ultra);
    if (landGeo) {
      group.add(new THREE.Mesh(landGeo, mat));
    }

    const plateTerritories = TERRITORIES.filter((tr) => tr.continent === plate.id);
    for (const terr of plateTerritories) {
      group.add(new THREE.Mesh(createTroopPadGeometry(terr, BOARD.landPlateauY), mat));
    }
    for (const rGeo of createLandRoadGeometriesForPlate(plate)) {
      group.add(new THREE.Mesh(rGeo, mat));
    }
    for (const trGeo of createTreeGeometriesForPlate(plate, 0, BOARD_QUALITY.ultra.treeSegs)) {
      group.add(new THREE.Mesh(trGeo, mat));
    }
    const terrPlaques = createTerritoryNameplatesForPlate(plate);
    for (const tGeo of terrPlaques.tablets) group.add(new THREE.Mesh(tGeo, mat));
    for (const lGeo of terrPlaques.letters) group.add(new THREE.Mesh(lGeo, mat));
  }

  return group;
}

export function buildExportablePieceMesh(pieceType, civId = 'greeks') {
  const geo =
    pieceType === 'dice'
      ? createPrintableDieGeometry(20)
      : getCivPieceGeometry(civId, pieceType);
  return new THREE.Mesh(geo, new THREE.MeshStandardMaterial());
}

export function exportObjectToBinarySTL(object) {
  const prepared = prepareForSlicer(object);
  const dataView = exporter.parse(prepared.object, { binary: true });
  return {
    buffer: dataView.buffer,
    byteLength: dataView.byteLength,
    dimensionsMm: prepared.dimensionsMm,
    minZ: prepared.minZ,
  };
}

export function downloadBinarySTL(object, filename) {
  const result = exportObjectToBinarySTL(object);
  const blob = new Blob([result.buffer], { type: 'application/octet-stream' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename.endsWith('.stl') ? filename : `${filename}.stl`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
  return result;
}

export function generatePrintAndRulesGuide(tolerance = BOARD.defaultTolerance) {
  const civLines = CIVILIZATION_LIST.map((c) => {
    const links = c.thingiverseLinks.map((l) => `     - ${l.label}: ${l.url}`).join('\n');
    return `   ${c.name} (${c.color}):
     1-Army: ${c.pieces.pawn.name} (print 14x)
     3-Army: ${c.pieces.ship.name} (print 6x)
     5-Army: ${c.pieces.castle.name} (print 6x)
     Total: 26 pieces = 62 army power per empire
     Optional Community STLs:
${links}`;
  }).join('\n\n');

  return `====================================================================
TINY EMPIRES — 3D PRINTING & TABLETOP GUIDE
====================================================================

1. PHYSICAL TOPOGRAPHIC BOARD SPECIFICATIONS
   - Assembled Board Size: 540 mm x 360 mm (6 interlocking 180x180 mm plates)
   - Max Plate Footprint (with dovetails): ~188 x 188 mm (fits 220x220 mm+ beds)
   - Sculpted Topographic Relief: Rippled ocean waves, sandy coasts, carved rivers,
     3D pine forests, mountain ridges, & guaranteed Ø30 mm flat clearings for pieces!
   - Jigsaw Clearance Used: ${tolerance.toFixed(2)} mm
   - Supports Required: NONE (flat bottom on Z = 0, support-free geometry)

2. RECOMMENDED FDM SLICER SETTINGS & BOARD ASSEMBLY
   - Nozzle: 0.4 mm | Layer Height: 0.16–0.20 mm | 3 walls | 15% Gyroid infill
   - Recommended Print Mode: COMBINED plates (continents fused directly onto ocean tiles!).
     Pause-at-Height Color Swap:
       0.0 mm -> 4.4 mm: Aegean Ocean Blue PLA (rippled ocean heightmap)
       4.4 mm -> 10.5 mm: Ancient Realm Color (meadows, roads, nameplates & forests)
       10.5 mm+: Optional White PLA swap for snow-capped mountain summits!
   - Optional SPLIT Mode (Multi-Color Continents):
     If you print Ocean and Continent STLs separately, glue each continent permanently
     into its matching ocean tile (CA superglue / PLA glue) before playing so the 6
     interlocking map tiles simply snap together like a jigsaw puzzle during setup!

3. ANCIENT CIVILIZATIONS PIECE SETS (104 Miniatures Total for 4 Players)
${civLines}

   Dice: Print 2 Crimson (Attacker) + 2 Ivory White (Defender) 20mm Dice.
`;
}

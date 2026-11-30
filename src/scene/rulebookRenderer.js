import * as THREE from 'three';
import {
  BOARD,
  PLATES,
  CIVILIZATIONS,
  CIVILIZATION_LIST,
  TERRITORY_BY_ID,
} from '../data/mapData.js';
import { buildBoardSceneGroup } from '../geometry/boardGeometry.js';
import { getCivPieceGeometry, createDieMesh } from '../geometry/pieceGeometry.js';

const FACE_UP_EULER = {
  1: new THREE.Euler(0, 0, 0),
  2: new THREE.Euler(-Math.PI / 2, 0, 0),
  3: new THREE.Euler(0, 0, Math.PI / 2),
  4: new THREE.Euler(0, 0, -Math.PI / 2),
  5: new THREE.Euler(Math.PI / 2, 0, 0),
  6: new THREE.Euler(Math.PI, 0, 0),
};

let cachedSnapshots = null;

export function invalidateRulebookSnapshots() {
  cachedSnapshots = null;
}

function createStudioScene(bgHex = 0xf6ecd6) {
  const scene = new THREE.Scene();
  if (bgHex !== null) {
    scene.background = new THREE.Color(bgHex);
  }

  const hemi = new THREE.HemisphereLight(0xfff9eb, 0x7c6f5b, 1.05);
  scene.add(hemi);

  const key = new THREE.DirectionalLight(0xfff4df, 1.45);
  key.position.set(160, 290, 210);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.camera.left = -280;
  key.shadow.camera.right = 280;
  key.shadow.camera.top = 240;
  key.shadow.camera.bottom = -240;
  key.shadow.bias = -0.0005;
  scene.add(key);

  const fill = new THREE.DirectionalLight(0x93c5fd, 0.5);
  fill.position.set(-180, 140, -160);
  scene.add(fill);

  return scene;
}

function renderShot(renderer, scene, camera, width, height, clearAlpha = 1) {
  renderer.setSize(width, height, false);
  renderer.setClearAlpha(clearAlpha);
  camera.aspect = width / height;
  camera.updateProjectionMatrix();
  renderer.render(scene, camera);
  return renderer.domElement.toDataURL('image/png');
}

function placeMiniature(parent, civId, type, x, y, z, scale = 1, rotY = 0) {
  const civ = CIVILIZATIONS[civId];
  const mat = new THREE.MeshStandardMaterial({
    color: civ.hex,
    roughness: 0.34,
    metalness: 0.14,
  });
  const mesh = new THREE.Mesh(getCivPieceGeometry(civId, type), mat);
  mesh.scale.setScalar(scale);
  mesh.position.set(x, y, z);
  mesh.rotation.y = rotY;
  mesh.castShadow = true;
  mesh.receiveShadow = true;
  parent.add(mesh);
  return mesh;
}

/**
 * Render crisp studio-lit 3D PNG snapshots directly from our actual Three.js board
 * and 3D-printable pieces! Cached in memory until a custom STL is imported.
 */
export function generateRulebookSnapshots() {
  if (cachedSnapshots) return cachedSnapshots;

  const renderer = new THREE.WebGLRenderer({
    antialias: true,
    alpha: true,
    preserveDrawingBuffer: true,
  });
  renderer.setPixelRatio(1);
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.08;

  const surfaceY = BOARD.landPlateauY + 0.12;

  // --------------------------------------------------------------------------
  // 1. BOARD OVERVIEW SHOT (Actual 450x300mm framed world board + sample 4-civ armies)
  // --------------------------------------------------------------------------
  const boardOverview = (() => {
    const scene = createStudioScene(0xf5ead2);
    const { root } = buildBoardSceneGroup(BOARD.defaultTolerance, false);
    scene.add(root);

    // Subtle warm studio table floor for crisp soft board shadow
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(1200, 1200),
      new THREE.ShadowMaterial({ opacity: 0.22 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.position.y = -0.2;
    floor.receiveShadow = true;
    scene.add(floor);

    // Populate iconic starting realms with all 4 civilizations' actual pieces
    const samples = [
      { terr: 'east_europe', civ: 'greeks', items: [['castle', 0, 0], ['pawn', -9, 6]] },
      { terr: 'scandinavia', civ: 'greeks', items: [['ship', 0, 0]] },
      { terr: 'west_europe', civ: 'romans', items: [['castle', 0, 0], ['pawn', 9, 5]] },
      { terr: 'britain', civ: 'romans', items: [['ship', 0, 0]] },
      { terr: 'mexico', civ: 'aztecs', items: [['castle', 0, 0], ['pawn', -8, 5]] },
      { terr: 'usa', civ: 'aztecs', items: [['ship', 0, 0]] },
      { terr: 'andes', civ: 'aztecs', items: [['pawn', -5, 0], ['pawn', 6, 3]] },
      { terr: 'egypt', civ: 'egyptians', items: [['castle', 0, 0], ['pawn', 8, 6]] },
      { terr: 'sahara', civ: 'egyptians', items: [['ship', 0, 0]] },
      { terr: 'middle_east', civ: 'greeks', items: [['pawn', -6, 0], ['pawn', 6, 2]] },
      { terr: 'india', civ: 'egyptians', items: [['ship', 0, 0]] },
      { terr: 'east_asia', civ: 'romans', items: [['castle', 0, 0]] },
      { terr: 'australia', civ: 'aztecs', items: [['ship', 0, 0], ['pawn', 9, 4]] },
      { terr: 'brazil', civ: 'romans', items: [['pawn', 0, 0]] },
    ];
    for (const s of samples) {
      const [ax, az] = TERRITORY_BY_ID[s.terr].anchor;
      for (const [type, ox, oz] of s.items) {
        placeMiniature(scene, s.civ, type, ax + ox, surfaceY, az + oz, 0.82, 0.4);
      }
    }

    const cam = new THREE.PerspectiveCamera(36, 960 / 500, 10, 2000);
    cam.position.set(18, 405, 385);
    cam.lookAt(0, 7, 10);
    return renderShot(renderer, scene, cam, 960, 500, 1);
  })();

  // --------------------------------------------------------------------------
  // 2. ALL 12 PIECES LINEUP (4 Civilizations × 3 Tiers on studio pedestals)
  // --------------------------------------------------------------------------
  const piecesLineup = (() => {
    const scene = createStudioScene(0xf7efe0);

    // Warm marble display floor
    const floor = new THREE.Mesh(
      new THREE.PlaneGeometry(600, 400),
      new THREE.MeshStandardMaterial({ color: 0xefe3c8, roughness: 0.72 })
    );
    floor.rotation.x = -Math.PI / 2;
    floor.receiveShadow = true;
    scene.add(floor);

    const civOrder = ['greeks', 'romans', 'aztecs', 'egyptians'];
    const colSpacing = 44;

    civOrder.forEach((civId, cIdx) => {
      const cx = (cIdx - 1.5) * colSpacing;
      const civ = CIVILIZATIONS[civId];

      // Subtle color-accented base strip under each civilization column
      const strip = new THREE.Mesh(
        new THREE.BoxGeometry(36, 2.2, 84),
        new THREE.MeshStandardMaterial({ color: civ.hex, roughness: 0.5 })
      );
      strip.position.set(cx, 1.1, 0);
      strip.receiveShadow = true;
      scene.add(strip);

      // Front: 1-Army Pawn | Middle: 3-Army Warship | Back: 5-Army Monument
      placeMiniature(scene, civId, 'pawn', cx, 2.2, 26, 1.0, 0.35);
      placeMiniature(scene, civId, 'ship', cx, 2.2, 0, 0.96, -0.45);
      placeMiniature(scene, civId, 'castle', cx, 2.2, -26, 0.98, 0.35);
    });

    const cam = new THREE.PerspectiveCamera(34, 960 / 480, 5, 1000);
    cam.position.set(0, 88, 152);
    cam.lookAt(0, 14, 0);
    return renderShot(renderer, scene, cam, 960, 480, 1);
  })();

  // --------------------------------------------------------------------------
  // 3. BATTLE & DICE EXAMPLE SHOT (Actual Hellas vs Roma + 3D 20mm Dice: Red 6,3 vs White 5,3)
  // --------------------------------------------------------------------------
  const battleScene = (() => {
    const scene = createStudioScene(0xf5ead2);
    const { root } = buildBoardSceneGroup(BOARD.defaultTolerance, false);
    scene.add(root);

    // Highlight Hellas (Greeks) & Roma (Romans) with actual pieces + glowing attack arc
    const [hx, hz] = TERRITORY_BY_ID.east_europe.anchor;
    const [rx, rz] = TERRITORY_BY_ID.west_europe.anchor;

    placeMiniature(scene, 'greeks', 'castle', hx + 5, surfaceY, hz - 4, 0.85, -0.6);
    placeMiniature(scene, 'greeks', 'pawn', hx - 7, surfaceY, hz + 6, 0.9, -1.0);
    placeMiniature(scene, 'greeks', 'ship', hx - 12, surfaceY, hz - 9, 0.82, 2.6);

    placeMiniature(scene, 'romans', 'pawn', rx + 5, surfaceY, rz + 4, 0.9, 0.9);
    placeMiniature(scene, 'romans', 'pawn', rx - 7, surfaceY, rz - 4, 0.9, 1.1);
    placeMiniature(scene, 'romans', 'castle', rx - 4, surfaceY, rz + 10, 0.82, 0.4);

    // Curved glowing crimson attack arrow arc between Hellas & Roma
    const p0 = new THREE.Vector3(hx - 4, surfaceY + 10, hz);
    const p2 = new THREE.Vector3(rx + 4, surfaceY + 10, rz);
    const mid = p0.clone().lerp(p2, 0.5);
    mid.y += 28;
    const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
    const tube = new THREE.Mesh(
      new THREE.TubeGeometry(curve, 24, 1.25, 10, false),
      new THREE.MeshStandardMaterial({ color: 0xe11d48, emissive: 0x9f1239, emissiveIntensity: 0.4 })
    );
    scene.add(tube);

    // Actual 3D-printable 20mm Dice resting on the Mediterranean ocean right in front!
    // Attacker (Red): 6 and 3 | Defender (White): 5 and 3
    const diceSpecs = [
      { val: 6, color: 0xcf2e2e, pip: 0xfef3c7, x: -34, z: -2, yaw: 0.18 },
      { val: 3, color: 0xcf2e2e, pip: 0xfef3c7, x: -10, z: 3, yaw: -0.22 },
      { val: 5, color: 0xf8f4e8, pip: 0x1e293b, x: 18, z: 2, yaw: 0.15 },
      { val: 3, color: 0xf8f4e8, pip: 0x1e293b, x: 42, z: -3, yaw: -0.18 },
    ];
    for (const d of diceSpecs) {
      const die = createDieMesh(d.color, d.pip, 18);
      const qFace = new THREE.Quaternion().setFromEuler(FACE_UP_EULER[d.val]);
      const qYaw = new THREE.Quaternion().setFromAxisAngle(new THREE.Vector3(0, 1, 0), d.yaw);
      die.quaternion.copy(qYaw.multiply(qFace));
      die.position.set(d.x, BOARD.oceanThickness + 10.5, d.z);
      scene.add(die);
    }

    const cam = new THREE.PerspectiveCamera(34, 960 / 480, 5, 1000);
    cam.position.set(5, 150, 145);
    cam.lookAt(5, 10, -40);
    return renderShot(renderer, scene, cam, 960, 480, 1);
  })();

  // --------------------------------------------------------------------------
  // 4. EXPLODED 6-PLATE JIGSAW ASSEMBLY DIAGRAM (Actual 3D-printed dovetail joints!)
  // --------------------------------------------------------------------------
  const assemblyView = (() => {
    const scene = createStudioScene(0xf5ead2);
    const { root, plateGroups } = buildBoardSceneGroup(BOARD.defaultTolerance, true);
    scene.add(root);

    // Explode plates horizontally and lift continents slightly to illustrate snap-together assembly
    for (const plate of PLATES) {
      const grp = plateGroups[plate.id];
      const oc = plate.col - 1;
      const or = plate.row - 0.5;
      grp.position.set(plate.centerX + oc * 26, 0, plate.centerY + or * 24);
      if (grp.userData.continentGroup) {
        grp.userData.continentGroup.position.y = 14;
      }
    }

    const cam = new THREE.PerspectiveCamera(36, 960 / 450, 10, 2000);
    cam.position.set(48, 425, 430);
    cam.lookAt(0, 8, 10);
    return renderShot(renderer, scene, cam, 960, 450, 1);
  })();

  // --------------------------------------------------------------------------
  // 5-7. CRISP TRANSPARENT 3D ICON RENDERS FOR THE PRINTABLE 18-CARD EMPIRE DECK!
  // --------------------------------------------------------------------------
  const renderPieceIcon = (civId, type, rotY, camPos, lookY) => {
    const scene = createStudioScene(null);
    placeMiniature(scene, civId, type, 0, 0, 0, 1.0, rotY);
    const cam = new THREE.PerspectiveCamera(32, 1, 2, 400);
    cam.position.set(...camPos);
    cam.lookAt(0, lookY, 0);
    return renderShot(renderer, scene, cam, 320, 320, 0);
  };

  const cardSoldier = renderPieceIcon('romans', 'pawn', 0.45, [0, 22, 54], 13);
  const cardShip = renderPieceIcon('greeks', 'ship', -0.58, [0, 26, 56], 11);
  const cardMonument = renderPieceIcon('aztecs', 'castle', 0.55, [0, 28, 58], 12);

  // Clean up temporary WebGL context immediately so we never leak GPU contexts
  renderer.dispose();
  renderer.forceContextLoss();

  cachedSnapshots = {
    boardOverview,
    piecesLineup,
    battleScene,
    assemblyView,
    cardSoldier,
    cardShip,
    cardMonument,
  };
  return cachedSnapshots;
}

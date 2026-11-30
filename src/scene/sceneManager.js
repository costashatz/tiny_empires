import * as THREE from 'three';
import { OrbitControls } from 'three/examples/jsm/controls/OrbitControls.js';
import {
  BOARD,
  PLATES,
  TERRITORIES,
  TERRITORY_BY_ID,
  CIVILIZATIONS,
  decomposeArmies,
} from '../data/mapData.js';
import { buildBoardSceneGroup } from '../geometry/boardGeometry.js';
import { getCivPieceGeometry, createDieMesh } from '../geometry/pieceGeometry.js';
import { getTerritoryName } from '../i18n.js';

/**
 * Create a crisp high-DPI canvas sprite badge displaying ancient realm name & army count.
 */
function createBadgeTexture(name, count, ownerColor) {
  const canvas = document.createElement('canvas');
  canvas.width = 272;
  canvas.height = 96;
  const ctx = canvas.getContext('2d');

  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(18, 22, 34, 0.90)';
  ctx.beginPath();
  ctx.roundRect(8, 10, 256, 76, 18);
  ctx.fill();

  ctx.lineWidth = 4;
  ctx.strokeStyle = ownerColor;
  ctx.stroke();

  // Inner subtle antique gold trim
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(218, 180, 96, 0.55)';
  ctx.beginPath();
  ctx.roundRect(13, 15, 246, 66, 14);
  ctx.stroke();

  // Army count emblem circle
  ctx.fillStyle = ownerColor;
  ctx.beginPath();
  ctx.arc(46, 48, 25, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#ffffff';
  ctx.font = '900 30px Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(count), 46, 50);

  // Realm name
  ctx.fillStyle = '#f8f2e4';
  ctx.font = '700 21px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const displayName = name.length > 14 ? name.slice(0, 13) + '…' : name;
  ctx.fillText(displayName, 82, 49);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export class SceneManager {
  constructor(container, { onHoverTerritory, onClickTerritory }) {
    this.container = container;
    this.onHoverTerritory = onHoverTerritory;
    this.onClickTerritory = onClickTerritory;

    // Renderer
    this.renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    this.renderer.setSize(container.clientWidth, container.clientHeight);
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.1;
    container.appendChild(this.renderer.domElement);

    // Scene — deep Aegean twilight sky
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color(0x101c2c);
    this.scene.fog = new THREE.FogExp2(0x101c2c, 0.00048);

    // Camera (true mm scale: 450 x 300 mm board)
    this.camera = new THREE.PerspectiveCamera(
      42,
      container.clientWidth / container.clientHeight,
      5,
      2500
    );
    this.resetCamera();

    // OrbitControls
    this.controls = new OrbitControls(this.camera, this.renderer.domElement);
    this.controls.enableDamping = true;
    this.controls.dampingFactor = 0.07;
    this.controls.maxPolarAngle = Math.PI / 2 - 0.06;
    this.controls.minDistance = 90;
    this.controls.maxDistance = 860;
    this.controls.target.set(0, 5, 10);

    // Warm Mediterranean sun + soft lapis fill
    const hemi = new THREE.HemisphereLight(0xfff3d6, 0x22334a, 0.95);
    this.scene.add(hemi);

    const sun = new THREE.DirectionalLight(0xfff1d6, 1.5);
    sun.position.set(195, 360, 215);
    sun.castShadow = true;
    sun.shadow.mapSize.set(2048, 2048);
    sun.shadow.camera.left = -380;
    sun.shadow.camera.right = 380;
    sun.shadow.camera.top = 300;
    sun.shadow.camera.bottom = -300;
    sun.shadow.camera.near = 40;
    sun.shadow.camera.far = 1000;
    sun.shadow.bias = -0.0005;
    this.scene.add(sun);

    const rim = new THREE.DirectionalLight(0x93c5fd, 0.42);
    rim.position.set(-220, 150, -180);
    this.scene.add(rim);

    // Warm carved walnut tabletop + brass inlay rim underneath the 540x360mm board
    const tableGeo = new THREE.CylinderGeometry(620, 645, 14, 48);
    const tableMat = new THREE.MeshStandardMaterial({
      color: 0x3b281c,
      roughness: 0.76,
      metalness: 0.06,
    });
    this.tableMesh = new THREE.Mesh(tableGeo, tableMat);
    this.tableMesh.position.y = -7.2;
    this.tableMesh.receiveShadow = true;
    this.scene.add(this.tableMesh);

    const trimGeo = new THREE.TorusGeometry(356, 2.5, 10, 64);
    trimGeo.rotateX(Math.PI / 2);
    const trimMat = new THREE.MeshStandardMaterial({
      color: 0xc9a24b,
      roughness: 0.35,
      metalness: 0.65,
    });
    this.tableTrim = new THREE.Mesh(trimGeo, trimMat);
    this.tableTrim.position.y = -0.4;
    this.scene.add(this.tableTrim);

    // Scene groups
    this.boardGroup = null;
    this.plateGroups = {};
    this.territoryMeshes = {};

    this.piecesGroup = new THREE.Group();
    this.piecesGroup.name = 'ArmyPiecesGroup';
    this.scene.add(this.piecesGroup);

    this.badgesGroup = new THREE.Group();
    this.badgesGroup.name = 'TerritoryBadgesGroup';
    this.scene.add(this.badgesGroup);

    this.highlightsGroup = new THREE.Group();
    this.highlightsGroup.name = 'AttackArcsGroup';
    this.scene.add(this.highlightsGroup);

    this.bedGuideGroup = new THREE.Group();
    this.bedGuideGroup.name = 'PrinterBedGuide';
    this.scene.add(this.bedGuideGroup);

    // 3D Print Workshop: Hero Marble Pedestal showcasing the selected Civilization's 3 pieces + Die at 1:1 mm scale!
    this.showcaseGroup = new THREE.Group();
    this.showcaseGroup.name = 'CivShowcasePedestal';
    this.showcaseGroup.visible = false;
    this.scene.add(this.showcaseGroup);
    this.showcasePieces = [];
    this.currentShowcaseCiv = 'greeks';

    this.explodeFactor = 0;
    this.isPrintMode = false;
    this.hoveredTerritoryId = null;

    this.rebuildBoard(BOARD.defaultTolerance, false);

    // Raycasting
    this.raycaster = new THREE.Raycaster();
    this.pointer = new THREE.Vector2();
    this.pointerDownPos = { x: 0, y: 0 };

    this.renderer.domElement.addEventListener('pointerdown', (e) => {
      this.pointerDownPos = { x: e.clientX, y: e.clientY };
    });
    this.renderer.domElement.addEventListener('pointermove', (e) => this.handlePointerMove(e));
    this.renderer.domElement.addEventListener('pointerup', (e) => this.handlePointerUp(e));
    window.addEventListener('resize', () => this.handleResize());
  }

  resetCamera() {
    this.camera.position.set(0, 425, 355);
    if (this.controls) {
      this.controls.target.set(0, 6, 12);
      this.controls.update();
    }
  }

  focusShowcaseCamera() {
    this.camera.position.set(-45, 118, 338);
    if (this.controls) {
      this.controls.target.set(-45, 14, 232);
      this.controls.update();
    }
  }

  rebuildBoard(tolerance = BOARD.defaultTolerance, splitMode = false, qualityId = 'fast') {
    if (this.boardGroup) {
      this.scene.remove(this.boardGroup);
      this.boardGroup.traverse((obj) => {
        if (obj.isMesh && obj.geometry) obj.geometry.dispose();
      });
    }

    const built = buildBoardSceneGroup(tolerance, splitMode, qualityId);
    this.boardGroup = built.root;
    this.plateGroups = built.plateGroups;
    this.territoryMeshes = built.territoryMeshes;
    this.scene.add(this.boardGroup);
    this.applyExplodeView(this.explodeFactor);
  }

  /**
   * Build the 1:1 mm hero turntable showcase in front of the board during 3D Print Workshop mode
   * so the user can inspect all 3 pieces of a civilization (including any imported Thingiverse STL!).
   */
  updatePieceShowcase(civId = 'greeks') {
    this.currentShowcaseCiv = civId;
    while (this.showcaseGroup.children.length > 0) {
      this.showcaseGroup.remove(this.showcaseGroup.children[0]);
    }
    this.showcasePieces = [];

    const civ = CIVILIZATIONS[civId] || CIVILIZATIONS.greeks;

    // Marble display plinth positioned cleanly in front of the board (+Z = 195)
    const plinthGeo = new THREE.BoxGeometry(156, 4, 44);
    const plinthMat = new THREE.MeshStandardMaterial({
      color: 0xe7dfd1,
      roughness: 0.45,
      metalness: 0.05,
    });
    const plinth = new THREE.Mesh(plinthGeo, plinthMat);
    plinth.position.set(-45, 2, 232);
    plinth.receiveShadow = true;
    plinth.castShadow = true;
    this.showcaseGroup.add(plinth);

    const pieceMat = new THREE.MeshStandardMaterial({
      color: civ.hex,
      roughness: 0.34,
      metalness: 0.14,
    });

    const slots = [
      { type: 'pawn', x: -95 },
      { type: 'ship', x: -60 },
      { type: 'castle', x: -22 },
    ];

    for (const s of slots) {
      const geo = getCivPieceGeometry(civ.id, s.type);
      const mesh = new THREE.Mesh(geo, pieceMat);
      mesh.position.set(s.x, 4, 232);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      this.showcaseGroup.add(mesh);
      this.showcasePieces.push(mesh);
    }

    // 20mm Die next to the 3 civilization pieces
    const die = createDieMesh(0xcf2e2e, 0xfef3c7, 20);
    die.position.set(12, 14, 232);
    this.showcaseGroup.add(die);
    this.showcasePieces.push(die);
  }

  setPrintMode(enabled, bedSizeMm = 180, civId = 'greeks') {
    this.isPrintMode = enabled;
    this.piecesGroup.visible = !enabled;
    this.badgesGroup.visible = !enabled;
    this.highlightsGroup.visible = !enabled;
    this.tableMesh.visible = !enabled;
    this.tableTrim.visible = !enabled;
    this.showcaseGroup.visible = enabled;

    if (enabled) {
      this.updateBedGuide(bedSizeMm);
      this.updatePieceShowcase(civId);
    } else {
      this.applyExplodeView(0);
      this.updateBedGuide(0);
    }
  }

  applyExplodeView(factor) {
    this.explodeFactor = factor;
    const spreadX = 36 * factor;
    const spreadZ = 34 * factor;
    const liftContinentY = 26 * factor;

    for (const plate of PLATES) {
      const grp = this.plateGroups[plate.id];
      if (!grp) continue;
      const offsetCol = plate.col - 1;
      const offsetRow = plate.row - 0.5;
      grp.position.set(
        plate.centerX + offsetCol * spreadX,
        0,
        plate.centerY + offsetRow * spreadZ
      );
      if (grp.userData.continentGroup) {
        grp.userData.continentGroup.position.y = liftContinentY;
      }
    }
  }

  updateBedGuide(sizeMm) {
    while (this.bedGuideGroup.children.length > 0) {
      const c = this.bedGuideGroup.children[0];
      this.bedGuideGroup.remove(c);
      if (c.geometry) c.geometry.dispose();
    }
    if (!sizeMm || sizeMm <= 0) return;

    const cx = 0;
    const cz = -BOARD.plateSize / 2;

    const grid = new THREE.GridHelper(sizeMm, Math.round(sizeMm / 15), 0xe6be5c, 0x3b4d6b);
    grid.position.set(cx, -0.3, cz);
    this.bedGuideGroup.add(grid);

    const frameGeo = new THREE.EdgesGeometry(new THREE.BoxGeometry(sizeMm, 0.8, sizeMm));
    const frameMat = new THREE.LineBasicMaterial({ color: 0xe6be5c });
    const frame = new THREE.LineSegments(frameGeo, frameMat);
    frame.position.set(cx, 0.2, cz);
    this.bedGuideGroup.add(frame);
  }

  /**
   * Synchronize all 3D territory tints, civilization-specific army pieces, badges, and arcs.
   */
  syncGameState(game) {
    while (this.piecesGroup.children.length > 0) {
      this.piecesGroup.remove(this.piecesGroup.children[0]);
    }
    while (this.badgesGroup.children.length > 0) {
      const sprite = this.badgesGroup.children[0];
      this.badgesGroup.remove(sprite);
      if (sprite.material?.map) sprite.material.map.dispose();
      if (sprite.material) sprite.material.dispose();
    }
    while (this.highlightsGroup.children.length > 0) {
      const obj = this.highlightsGroup.children[0];
      this.highlightsGroup.remove(obj);
      if (obj.geometry) obj.geometry.dispose();
      if (obj.material) obj.material.dispose();
    }

    const validTargets = new Set(
      game.selectedFrom && !game.selectedTo && !game.currentPlayer.isAI
        ? game.phase === 'attack'
          ? game.getValidAttackTargets(game.selectedFrom)
          : game.phase === 'fortify'
          ? game.getValidFortifyTargets(game.selectedFrom)
          : []
        : []
    );

    const surfaceY = BOARD.landPlateauY + 0.12;

    for (const terr of TERRITORIES) {
      const state = game.territories[terr.id];
      const owner = game.players[state.owner];
      const hitMesh = this.territoryMeshes[terr.id];

      if (hitMesh?.userData) {
        const { ringMesh, discMesh } = hitMesh.userData;
        const ownerColor = new THREE.Color(owner.hex);

        if (ringMesh && discMesh) {
          ringMesh.material.color.copy(ownerColor);
          discMesh.material.color.copy(ownerColor);

          if (game.selectedFrom === terr.id) {
            ringMesh.material.emissive.setHex(0xfde047);
            ringMesh.material.emissiveIntensity = 0.85;
            discMesh.material.emissive.setHex(0xe6be5c);
            discMesh.material.emissiveIntensity = 0.5;
            discMesh.material.opacity = 0.72;
          } else if (game.selectedTo === terr.id) {
            const targetCol = game.phase === 'fortify' ? 0x4ade80 : 0xf43f5e;
            ringMesh.material.emissive.setHex(targetCol);
            ringMesh.material.emissiveIntensity = 0.9;
            discMesh.material.emissive.setHex(targetCol);
            discMesh.material.emissiveIntensity = 0.6;
            discMesh.material.opacity = 0.78;
          } else if (validTargets.has(terr.id)) {
            const hl = game.phase === 'attack' ? 0xfb7185 : 0x4ade80;
            ringMesh.material.emissive.setHex(hl);
            ringMesh.material.emissiveIntensity = 0.75;
            discMesh.material.emissive.setHex(hl);
            discMesh.material.emissiveIntensity = 0.42;
            discMesh.material.opacity = 0.68;
          } else if (this.hoveredTerritoryId === terr.id) {
            ringMesh.material.emissive.setHex(0xfff3d6);
            ringMesh.material.emissiveIntensity = 0.45;
            discMesh.material.emissive.setHex(0xfff3d6);
            discMesh.material.emissiveIntensity = 0.25;
            discMesh.material.opacity = 0.58;
          } else {
            ringMesh.material.emissive.setHex(0x000000);
            ringMesh.material.emissiveIntensity = 0;
            discMesh.material.emissive.setHex(0x000000);
            discMesh.material.emissiveIntensity = 0;
            discMesh.material.opacity = 0.36;
          }
        }
      }

      // Render civilization-specific 3D pieces on the guaranteed Ø30mm dead-flat clearing!
      const { castles, ships, pawns } = decomposeArmies(state.armies);
      const pieceList = [
        ...Array(castles).fill('castle'),
        ...Array(ships).fill('ship'),
        ...Array(pawns).fill('pawn'),
      ];
      const shown = pieceList.slice(0, 5);

      const pieceMat = new THREE.MeshStandardMaterial({
        color: owner.hex,
        roughness: 0.34,
        metalness: 0.14,
      });

      const [ax, az] = terr.anchor;
      shown.forEach((type, idx) => {
        const geo = getCivPieceGeometry(owner.civId, type);
        const pMesh = new THREE.Mesh(geo, pieceMat);
        const visualScale = 0.85;
        pMesh.scale.setScalar(visualScale);
        pMesh.castShadow = true;
        pMesh.receiveShadow = true;

        let ox = 0;
        let oz = 0;
        if (shown.length === 2) {
          ox = idx === 0 ? -8.2 : 8.2;
        } else if (shown.length >= 3) {
          const angle = (idx / shown.length) * Math.PI * 2 - Math.PI / 2;
          const r = shown.length === 3 ? 9.2 : 10.6;
          ox = Math.cos(angle) * r;
          oz = Math.sin(angle) * r;
        }

        pMesh.position.set(ax + ox, surfaceY, az + oz);
        if (type === 'ship') {
          pMesh.rotation.y = (idx * 1.1 + ax * 0.05) % (Math.PI * 2);
        }
        pMesh.userData = { territoryId: terr.id };
        this.piecesGroup.add(pMesh);
      });

      const tex = createBadgeTexture(getTerritoryName(terr.id), state.armies, owner.color);
      const spriteMat = new THREE.SpriteMaterial({ map: tex, depthTest: false, transparent: true });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.position.set(ax, surfaceY + 30, az);
      sprite.scale.set(38, 13.5, 1);
      sprite.renderOrder = 10;
      this.badgesGroup.add(sprite);
    }

    const arcTargets =
      game.selectedFrom && game.selectedTo
        ? [game.selectedTo]
        : game.selectedFrom && validTargets.size > 0
        ? [...validTargets]
        : [];

    if (game.selectedFrom && arcTargets.length > 0) {
      const fromMeta = TERRITORY_BY_ID[game.selectedFrom];
      const isFocused = Boolean(game.selectedTo);
      const arcColor = game.phase === 'fortify' ? 0x4ade80 : 0xfb7185;

      for (const targetId of arcTargets) {
        const toMeta = TERRITORY_BY_ID[targetId];
        if (!toMeta) continue;
        const p0 = new THREE.Vector3(fromMeta.anchor[0], surfaceY + 4, fromMeta.anchor[1]);
        const p2 = new THREE.Vector3(toMeta.anchor[0], surfaceY + 4, toMeta.anchor[1]);
        const mid = p0.clone().lerp(p2, 0.5);
        mid.y += Math.min(58, p0.distanceTo(p2) * 0.3 + 16);

        const curve = new THREE.QuadraticBezierCurve3(p0, mid, p2);
        if (isFocused) {
          // Thick glowing 3D tube arc so kids immediately spot the active attack or fortify path!
          const tubeGeo = new THREE.TubeGeometry(curve, 28, 1.35, 8, false);
          const tubeMat = new THREE.MeshStandardMaterial({
            color: arcColor,
            emissive: arcColor,
            emissiveIntensity: 0.7,
            roughness: 0.3,
          });
          this.highlightsGroup.add(new THREE.Mesh(tubeGeo, tubeMat));
        } else {
          const pts = curve.getPoints(24);
          const lineGeo = new THREE.BufferGeometry().setFromPoints(pts);
          const lineMat = new THREE.LineBasicMaterial({ color: arcColor, linewidth: 2 });
          this.highlightsGroup.add(new THREE.Line(lineGeo, lineMat));
        }
      }
    }
  }

  updateHoverVisual(prevId, nextId, game) {
    if (!game) return;
    if (prevId !== nextId) {
      this.hoveredTerritoryId = nextId;
      this.syncGameState(game);
    }
  }

  getHitTerritoryId(event) {
    if (this.isPrintMode) return null;
    const rect = this.renderer.domElement.getBoundingClientRect();
    this.pointer.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
    this.pointer.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;

    this.raycaster.setFromCamera(this.pointer, this.camera);
    const pickables = [
      ...Object.values(this.territoryMeshes),
      ...this.piecesGroup.children,
    ];
    const hits = this.raycaster.intersectObjects(pickables, false);
    if (hits.length > 0 && hits[0].object.userData?.territoryId) {
      return hits[0].object.userData.territoryId;
    }
    return null;
  }

  handlePointerMove(event) {
    const id = this.getHitTerritoryId(event);
    this.renderer.domElement.style.cursor = id ? 'pointer' : 'grab';
    if (id !== this.hoveredTerritoryId) {
      const prev = this.hoveredTerritoryId;
      this.hoveredTerritoryId = id;
      if (this.onHoverTerritory) this.onHoverTerritory(id, prev);
    }
  }

  handlePointerUp(event) {
    const dist = Math.hypot(
      event.clientX - this.pointerDownPos.x,
      event.clientY - this.pointerDownPos.y
    );
    if (dist > 6) return;

    const id = this.getHitTerritoryId(event);
    if (id && this.onClickTerritory) {
      this.onClickTerritory(id);
    }
  }

  handleResize() {
    const w = this.container.clientWidth;
    const h = this.container.clientHeight;
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
    this.renderer.setSize(w, h);
  }

  render(dt = 0.016) {
    if (this.isPrintMode && this.showcasePieces.length > 0) {
      for (const p of this.showcasePieces) {
        p.rotation.y += dt * 0.55;
      }
    }
    this.controls.update();
    this.renderer.render(this.scene, this.camera);
  }
}

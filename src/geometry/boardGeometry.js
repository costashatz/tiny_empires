import * as THREE from 'three';
import { BOARD, PLATES, TERRITORIES, TERRITORY_BY_ID, SEA_ROUTES } from '../data/mapData.js';
import { getTerritoryName, getPlateName } from '../i18n.js';
import { createNameplateGeometries } from './embossedText.js';

/**
 * Two Board Quality Presets:
 * - FAST:  Snappy 60fps gameplay (~0.35s build, smooth vertex normals + smoothed coastlines)
 * - ULTRA: Sub-millimeter precision (0.78 mm land mesh!) for Print Preview & STL Export
 */
export const BOARD_QUALITY = {
  fast: {
    id: 'fast',
    landGrid: 96,
    oceanGrid: 72,
    smoothPasses: 2,
    treeSegs: 16,
  },
  ultra: {
    id: 'ultra',
    landGrid: 220,
    oceanGrid: 160,
    smoothPasses: 3,
    treeSegs: 24,
  },
};

/* ============================================================================
 * FAST 2D POLYGON & SIGNED-DISTANCE HELPERS (Float64, ZERO DOUBLE-COUNTING)
 * ========================================================================== */

export function polygonToShape(points) {
  const shape = new THREE.Shape();
  if (!points || points.length === 0) return shape;
  shape.moveTo(points[0][0], -points[0][1]);
  for (let i = 1; i < points.length; i++) {
    shape.lineTo(points[i][0], -points[i][1]);
  }
  shape.closePath();
  return shape;
}

export function offsetPolygon(points, delta) {
  const n = points.length;
  let area2 = 0;
  for (let i = 0; i < n; i++) {
    const [x1, y1] = points[i];
    const [x2, y2] = points[(i + 1) % n];
    area2 += x1 * y2 - x2 * y1;
  }
  const sign = area2 >= 0 ? 1 : -1;

  const result = [];
  for (let i = 0; i < n; i++) {
    const prev = points[(i - 1 + n) % n];
    const curr = points[i];
    const next = points[(i + 1) % n];

    const dx1 = curr[0] - prev[0];
    const dy1 = curr[1] - prev[1];
    const len1 = Math.hypot(dx1, dy1) || 1;
    const nx1 = (sign * dy1) / len1;
    const ny1 = (-sign * dx1) / len1;

    const dx2 = next[0] - curr[0];
    const dy2 = next[1] - curr[1];
    const len2 = Math.hypot(dx2, dy2) || 1;
    const nx2 = (sign * dy2) / len2;
    const ny2 = (-sign * dx2) / len2;

    let mx = nx1 + nx2;
    let my = ny1 + ny2;
    const mLen = Math.hypot(mx, my);
    if (mLen < 1e-4) {
      result.push([curr[0] + nx1 * delta, curr[1] + ny1 * delta]);
    } else {
      mx /= mLen;
      my /= mLen;
      const dot = Math.max(0.45, mx * nx1 + my * ny1);
      const dist = delta / dot;
      result.push([curr[0] + mx * dist, curr[1] + my * dist]);
    }
  }
  return result;
}

function compilePoly(poly) {
  const n = poly.length;
  let minX = Infinity, maxX = -Infinity, minY = Infinity, maxY = -Infinity;
  const ax = new Float64Array(n);
  const ay = new Float64Array(n);
  const bx = new Float64Array(n);
  const by = new Float64Array(n);
  const dx = new Float64Array(n);
  const dy = new Float64Array(n);
  const invLenSq = new Float64Array(n);

  for (let i = 0; i < n; i++) {
    const j = (i + 1) % n;
    const x0 = poly[i][0], y0 = poly[i][1];
    const x1 = poly[j][0], y1 = poly[j][1];
    ax[i] = x0;
    ay[i] = y0;
    bx[i] = x1;
    by[i] = y1;
    dx[i] = x1 - x0;
    dy[i] = y1 - y0;
    const lsq = dx[i] * dx[i] + dy[i] * dy[i];
    invLenSq[i] = lsq > 1e-10 ? 1 / lsq : 0;
    if (x0 < minX) minX = x0;
    if (x0 > maxX) maxX = x0;
    if (y0 < minY) minY = y0;
    if (y0 > maxY) maxY = y0;
  }
  return { n, ax, ay, bx, by, dx, dy, invLenSq, minX, maxX, minY, maxY };
}

function signedDistCompiled(px, py, cp) {
  const { n, ax, ay, bx, by, dx, dy, invLenSq } = cp;
  let minDistSq = Infinity;
  let inside = false;

  for (let i = 0; i < n; i++) {
    const x0 = ax[i], y0 = ay[i];
    const x1 = bx[i], y1 = by[i];
    const ex = dx[i], ey = dy[i];

    if ((y0 > py) !== (y1 > py) && px < ((x1 - x0) * (py - y0)) / (y1 - y0) + x0) {
      inside = !inside;
    }

    let t = ((px - x0) * ex + (py - y0) * ey) * invLenSq[i];
    if (t < 0) t = 0;
    else if (t > 1) t = 1;
    const rx = px - (x0 + t * ex);
    const ry = py - (y0 + t * ey);
    const dSq = rx * rx + ry * ry;
    if (dSq < minDistSq) minDistSq = dSq;
  }

  const d = Math.sqrt(minDistSq);
  return inside ? d : -d;
}

function signedDistCompiledList(px, py, list) {
  let best = -Infinity;
  for (let i = 0; i < list.length; i++) {
    const sd = signedDistCompiled(px, py, list[i]);
    if (sd > best) best = sd;
  }
  return best;
}

function distToSegmentSq(px, py, ax, ay, bx, by) {
  const dx = bx - ax;
  const dy = by - ay;
  const lenSq = dx * dx + dy * dy;
  if (lenSq < 1e-10) {
    const rx = px - ax, ry = py - ay;
    return rx * rx + ry * ry;
  }
  let t = ((px - ax) * dx + (py - ay) * dy) / lenSq;
  if (t < 0) t = 0;
  else if (t > 1) t = 1;
  const rx = px - (ax + t * dx);
  const ry = py - (ay + t * dy);
  return rx * rx + ry * ry;
}

function smoothstep(edge0, edge1, x) {
  const t = Math.max(0, Math.min(1, (x - edge0) / (edge1 - edge0)));
  return t * t * (3 - 2 * t);
}

/* ============================================================================
 * PRECOMPILED PLATE CACHE & SMOOTH TOPOGRAPHIC SAMPLERS
 * ========================================================================== */

const plateCache = {};

const SEA_PAIR_SET = new Set(
  SEA_ROUTES.map((r) => [r.from, r.to].sort().join('|'))
);

// Open-ocean anchor coordinates (local plate mm) for each plate's Continent + Bonus plaque
const CONTINENT_PLAQUE_POS = {
  na: [-48, 76],
  eu: [-54, 76],
  as: [-36, 72],
  sa: [54, -76],
  af: [-54, 76],
  oc: [-54, 76],
};

function computePlazaRadius(localAnchor, compiledPoly) {
  const clearance = signedDistCompiled(localAnchor[0], localAnchor[1], compiledPoly);
  return Math.max(12.5, Math.min(17.5, clearance - 2.0));
}

function getPlateData(plate) {
  if (!plateCache[plate.id]) {
    const baseCompiled = plate.basePolygons.map(compilePoly);
    const terrs = TERRITORIES.filter((tr) => tr.continent === plate.id).map((tr) => {
      const compiled = compilePoly(tr.localPolygon);
      const plazaR = computePlazaRadius(tr.localAnchor, compiled);
      const [ax, ay] = tr.localAnchor;
      const southY = ay + plazaR - 0.8;
      const northY = ay - plazaR + 0.8;
      const sdS = signedDistCompiledList(ax, southY, baseCompiled);
      const sdN = signedDistCompiledList(ax, northY, baseCompiled);
      const plaquePos = sdS < 6.0 && sdN > sdS ? [ax, northY] : [ax, southY];
      return { ...tr, compiled, plazaR, plaquePos };
    });
    const terrById = Object.fromEntries(terrs.map((tr) => [tr.id, tr]));
    const plaqueBoxes = terrs.map((tr) => ({
      x: tr.plaquePos[0],
      y: tr.plaquePos[1],
      hw: 18.5,
      hd: 3.9,
    }));

    const rivers = (plate.rivers || []).map((pts) => {
      const curve = new THREE.CatmullRomCurve3(pts.map(([x, y]) => new THREE.Vector3(x, 0, y)));
      return curve.getPoints(32).map((v) => [v.x, v.z]);
    });

    // 1. All same-plate land connections (Plaza A rim -> Plaza B rim)
    const landRoads = [];
    const seen = new Set();
    for (const a of terrs) {
      for (const bId of a.neighbors) {
        const b = terrById[bId];
        if (!b) continue;
        const key = [a.id, bId].sort().join('|');
        if (seen.has(key) || SEA_PAIR_SET.has(key)) continue;
        seen.add(key);

        const [ax, ay] = a.localAnchor;
        const [bx, by] = b.localAnchor;
        const dx = bx - ax;
        const dy = by - ay;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;
        const startOff = a.plazaR + 0.8;
        const endOff = b.plazaR + 0.8;
        if (dist > startOff + endOff + 2.0) {
          landRoads.push({
            kind: 'land',
            fromId: a.id,
            toId: b.id,
            p0: [ax + ux * startOff, ay + uy * startOff],
            p1: [bx - ux * endOff, by - uy * endOff],
          });
        }
      }
    }

    // 2. All coastal harbor approaches on this plate (Plaza rim -> Sea Route coastal dock)
    const harborRoads = [];
    for (const route of SEA_ROUTES) {
      const endpoints = route.wrap
        ? [
            { terrId: route.from, globalPt: route.westPoints[0] },
            { terrId: route.to, globalPt: route.eastPoints[0] },
          ]
        : [
            { terrId: route.from, globalPt: route.points[0] },
            { terrId: route.to, globalPt: route.points[1] },
          ];
      for (const ep of endpoints) {
        const tr = terrById[ep.terrId];
        if (!tr) continue;
        const hx = ep.globalPt[0] - plate.centerX;
        const hy = ep.globalPt[1] - plate.centerY;
        const [ax, ay] = tr.localAnchor;
        const dx = hx - ax;
        const dy = hy - ay;
        const dist = Math.hypot(dx, dy) || 1;
        const ux = dx / dist;
        const uy = dy / dist;
        const startOff = tr.plazaR + 0.8;
        if (dist > startOff + 1.5) {
          harborRoads.push({
            kind: 'harbor',
            terrId: tr.id,
            p0: [ax + ux * startOff, ay + uy * startOff],
            p1: [hx, hy],
            dock: [hx, hy],
          });
        } else {
          harborRoads.push({
            kind: 'harbor',
            terrId: tr.id,
            p0: [ax + ux * tr.plazaR, ay + uy * tr.plazaR],
            p1: [hx, hy],
            dock: [hx, hy],
          });
        }
      }
    }

    const allRoads = [...landRoads, ...harborRoads];
    plateCache[plate.id] = { baseCompiled, terrs, terrById, plaqueBoxes, rivers, landRoads, harborRoads, allRoads };
  }
  return plateCache[plate.id];
}

function distToRoads(px, py, roads) {
  let minSq = Infinity;
  for (let i = 0; i < roads.length; i++) {
    const { p0, p1 } = roads[i];
    const dSq = distToSegmentSq(px, py, p0[0], p0[1], p1[0], p1[1]);
    if (dSq < minSq) minSq = dSq;
  }
  return Math.sqrt(minSq);
}

function distToRivers(px, py, rivers) {
  let minSq = Infinity;
  for (let r = 0; r < rivers.length; r++) {
    const pts = rivers[r];
    for (let i = 0; i < pts.length - 1; i++) {
      const dSq = distToSegmentSq(px, py, pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1]);
      if (dSq < minSq) minSq = dSq;
    }
  }
  return Math.sqrt(minSq);
}

export function sampleOceanHeight(plate, lx, ly) {
  const { baseCompiled } = getPlateData(plate);
  const gx = plate.centerX + lx;
  const gy = plate.centerY + ly;
  const half = BOARD.plateSize / 2;

  const edgeDist = Math.min(half - Math.abs(lx), half - Math.abs(ly));
  const edgeDamp = smoothstep(4.5, 14.0, edgeDist);

  let compassDamp = 1.0;
  if (plate.compassRose) {
    const dc = Math.hypot(lx - plate.compassRose.x, ly - plate.compassRose.y);
    compassDamp = smoothstep(plate.compassRose.radius + 1.0, plate.compassRose.radius + 9.0, dc);
  }

  // Smooth multi-octave ocean swells
  const w1 = Math.sin(gx * 0.064 + gy * 0.024) * 0.36;
  const w2 = Math.cos(gy * 0.088 - gx * 0.036) * 0.25;
  const w3 = Math.sin((gx - gy) * 0.135) * 0.12;
  const w4 = Math.cos((gx + gy * 1.25) * 0.19) * 0.05;
  const wave = (w1 + w2 + w3 + w4 + 0.62) * 0.56;

  const sdLand = signedDistCompiledList(lx, ly, baseCompiled);
  const shallowT = sdLand < 0 ? smoothstep(-18, 0, sdLand) : 1.0;
  const surfRipple = sdLand < 0 && sdLand > -12 ? Math.sin(sdLand * 1.05) * 0.12 * shallowT : 0;
  const shallowRise = shallowT * 0.42 + surfRipple;

  return {
    height: BOARD.oceanThickness + Math.max(0, wave + shallowRise) * edgeDamp * compassDamp,
    shallowT,
    waveNorm: Math.max(0, Math.min(1, (w1 + w2 + w3 + 0.65) / 1.3)),
    isLockedFlat: edgeDamp < 0.01 || compassDamp < 0.01,
  };
}

export function sampleLandTerrain(plate, _unused, lx, ly) {
  const { baseCompiled, terrs, plaqueBoxes, rivers, allRoads } = getPlateData(plate);
  const gx = plate.centerX + lx;
  const gy = plate.centerY + ly;

  const sdCoast = signedDistCompiledList(lx, ly, baseCompiled);
  const coastT = smoothstep(0.0, 5.2, sdCoast);

  let minAnchorDist = Infinity;
  let bestTerrSd = -Infinity;
  let secondTerrSd = -Infinity;
  let owningTerr = terrs[0];

  for (let i = 0; i < terrs.length; i++) {
    const tr = terrs[i];
    const dA = Math.hypot(lx - tr.localAnchor[0], ly - tr.localAnchor[1]);
    if (dA < minAnchorDist) minAnchorDist = dA;

    const sdT = signedDistCompiled(lx, ly, tr.compiled);
    if (sdT > bestTerrSd) {
      secondTerrSd = bestTerrSd;
      bestTerrSd = sdT;
      owningTerr = tr;
    } else if (sdT > secondTerrSd) {
      secondTerrSd = sdT;
    }
  }

  // Guarantee a dead-flat terrace directly beneath EVERY territory nameplate so mountains & hills NEVER cover text!
  let minPlaqueDist = Infinity;
  for (let i = 0; i < plaqueBoxes.length; i++) {
    const pb = plaqueBoxes[i];
    const ex = Math.max(0, Math.abs(lx - pb.x) - pb.hw);
    const ey = Math.max(0, Math.abs(ly - pb.y) - pb.hd);
    const dP = Math.hypot(ex, ey);
    if (dP < minPlaqueDist) minPlaqueDist = dP;
  }
  const plaqueMask = smoothstep(0.6, 6.0, minPlaqueDist);

  const flatR = BOARD.flatClearingRadius - 0.5;
  const reliefMask = smoothstep(flatR, flatR + 8.0, minAnchorDist) * plaqueMask;

  const borderGap = bestTerrSd - secondTerrSd;
  const isInteriorBorder = sdCoast > 3.5 && terrs.length > 1;
  const borderGroove = isInteriorBorder ? (1 - smoothstep(0.0, 3.8, Math.max(0, borderGap))) * 1.15 : 0;

  // Velvety rolling hills
  const h1 = Math.sin(gx * 0.052 + gy * 0.03) * Math.cos(gy * 0.058 - gx * 0.026);
  const h2 = Math.sin(gx * 0.11 - gy * 0.088) * 0.4;
  const h3 = Math.cos(gx * 0.19 + gy * 0.16) * 0.14;
  const hills = Math.max(0, 0.5 + h1 * 0.45 + h2 + h3) * 1.45 * reliefMask * coastT;

  // Smooth sculpted alpine mountain ridges (carve gentle mountain passes where stone roads cross!)
  const dRoad = distToRoads(lx, ly, allRoads);
  const roadPassMask = 0.25 + 0.75 * smoothstep(2.0, 6.2, dRoad);
  let mtnHeight = 0;
  const ridgeDetail =
    0.84 +
    0.20 * (0.5 + 0.5 * Math.cos(gx * 0.22 + gy * 0.17)) +
    0.10 * (0.5 + 0.5 * Math.sin(gx * 0.32 - gy * 0.27));
  for (let i = 0; i < (plate.mountains?.length || 0); i++) {
    const m = plate.mountains[i];
    const dm = Math.hypot(lx - m.x, ly - m.y);
    const sigma = m.r * 1.08;
    const contrib = m.h * 1.28 * ridgeDetail * Math.exp(-(dm * dm) / (2 * sigma * sigma));
    mtnHeight = Math.max(mtnHeight, contrib) + Math.min(mtnHeight, contrib) * 0.24;
  }
  const mountainRelief = mtnHeight * reliefMask * roadPassMask * smoothstep(0.4, 4.5, sdCoast);

  let forestT = 0;
  for (let i = 0; i < (plate.trees?.length || 0); i++) {
    const tr = plate.trees[i];
    const dt = Math.hypot(lx - tr.x, ly - tr.y);
    const ft = Math.exp(-(dt * dt) / (2 * 9.5 * 9.5));
    if (ft > forestT) forestT = ft;
  }
  const forestBump = forestT * 0.85 * reliefMask * coastT;

  const dRiver = distToRivers(lx, ly, rivers);
  const riverMask =
    smoothstep(flatR - 2.0, flatR + 2.5, minAnchorDist) *
    smoothstep(0.8, 4.0, sdCoast) *
    plaqueMask;
  const riverCarve = dRiver < 6.0 ? 1.4 * Math.exp(-(dRiver * dRiver) / (2 * 1.9 * 1.9)) * riverMask : 0;
  const riverWaterT = (1 - smoothstep(1.1, 2.7, dRiver)) * riverMask;

  const baseElevation = BOARD.oceanBaseY + 0.3 + (BOARD.landPlateauY - (BOARD.oceanBaseY + 0.3)) * coastT;
  const totalHeight = baseElevation + hills + forestBump + mountainRelief - borderGroove - riverCarve;

  return {
    height: totalHeight,
    coastT,
    reliefMask,
    mountainRelief,
    forestT,
    borderGroove,
    riverWaterT,
    riverCarve,
    isLockedFlat: minAnchorDist <= flatR || minPlaqueDist <= 0.6,
    territoryId: owningTerr?.id,
  };
}

/* ============================================================================
 * SMOOTH WATERTIGHT HEIGHTMAP SOLID GENERATOR
 * (Smooth analytical vertex normals + Laplacian coastline & height smoothing!)
 * ========================================================================== */

function buildWatertightHeightmapSolid({
  gridN,
  spanHalf,
  yBottom,
  smoothPasses = 2,
  cellActiveFn,
  sampleVertexFn,
  colorFn,
  snapBoundaryFn = null,
}) {
  const step = (spanHalf * 2) / gridN;
  const vertsX = gridN + 1;

  const active = new Uint8Array(gridN * gridN);
  let activeCount = 0;
  for (let j = 0; j < gridN; j++) {
    const cy = -spanHalf + (j + 0.5) * step;
    const rowOff = j * gridN;
    for (let i = 0; i < gridN; i++) {
      const cx = -spanHalf + (i + 0.5) * step;
      if (cellActiveFn(cx, cy)) {
        active[rowOff + i] = 1;
        activeCount++;
      }
    }
  }
  if (activeCount === 0) return null;

  const vTotal = vertsX * vertsX;
  const vUsed = new Uint8Array(vTotal);
  const vBoundary = new Uint8Array(vTotal);
  const vLocked = new Uint8Array(vTotal);
  const vx = new Float32Array(vTotal);
  const vz = new Float32Array(vTotal);
  const vy = new Float32Array(vTotal);
  const vr = new Float32Array(vTotal);
  const vg = new Float32Array(vTotal);
  const vb = new Float32Array(vTotal);

  for (let j = 0; j < vertsX; j++) {
    const vRow = j * vertsX;
    for (let i = 0; i < vertsX; i++) {
      let hasIn = false;
      let hasOut = false;
      for (let dj = -1; dj <= 0; dj++) {
        const cj = j + dj;
        for (let di = -1; di <= 0; di++) {
          const ci = i + di;
          if (cj >= 0 && cj < gridN && ci >= 0 && ci < gridN && active[cj * gridN + ci]) {
            hasIn = true;
          } else {
            hasOut = true;
          }
        }
      }
      if (!hasIn) continue;

      const idx = vRow + i;
      vUsed[idx] = 1;
      if (hasOut) vBoundary[idx] = 1;

      let x = -spanHalf + i * step;
      let z = -spanHalf + j * step;
      if (snapBoundaryFn && hasOut) {
        const snapped = snapBoundaryFn(x, z, step * 0.45);
        x = snapped[0];
        z = snapped[1];
      }
      vx[idx] = x;
      vz[idx] = z;
    }
  }

  // Smooth coastline boundary XZ vertices tangentially (removes grid stair-stepping!)
  if (snapBoundaryFn && smoothPasses > 0) {
    const tmpX = new Float32Array(vx);
    const tmpZ = new Float32Array(vz);
    for (let pass = 0; pass < smoothPasses; pass++) {
      for (let j = 1; j < vertsX - 1; j++) {
        const vRow = j * vertsX;
        for (let i = 1; i < vertsX - 1; i++) {
          const idx = vRow + i;
          if (!vBoundary[idx]) continue;
          let sumX = 0, sumZ = 0, cnt = 0;
          const nbs = [idx - 1, idx + 1, idx - vertsX, idx + vertsX];
          for (let k = 0; k < 4; k++) {
            const nb = nbs[k];
            if (vBoundary[nb]) {
              sumX += vx[nb];
              sumZ += vz[nb];
              cnt++;
            }
          }
          if (cnt >= 2) {
            tmpX[idx] = vx[idx] * 0.55 + (sumX / cnt) * 0.45;
            tmpZ[idx] = vz[idx] * 0.55 + (sumZ / cnt) * 0.45;
          }
        }
      }
      vx.set(tmpX);
      vz.set(tmpZ);
    }
  }

  // Sample heights & vertex colors at smoothed positions
  for (let idx = 0; idx < vTotal; idx++) {
    if (!vUsed[idx]) continue;
    const sample = sampleVertexFn(vx[idx], vz[idx]);
    const col = colorFn(sample, vx[idx], vz[idx]);
    vy[idx] = Math.max(yBottom + 0.35, sample.height);
    if (sample.isLockedFlat) vLocked[idx] = 1;
    vr[idx] = col.r;
    vg[idx] = col.g;
    vb[idx] = col.b;
  }

  // Laplacian height smoothing pass (strictly preserves dead-flat plazas & plate edges!)
  if (smoothPasses > 0) {
    const tmpY = new Float32Array(vy);
    for (let pass = 0; pass < smoothPasses; pass++) {
      for (let j = 1; j < vertsX - 1; j++) {
        const vRow = j * vertsX;
        for (let i = 1; i < vertsX - 1; i++) {
          const idx = vRow + i;
          if (!vUsed[idx] || vLocked[idx] || vBoundary[idx]) continue;
          let sumY = vy[idx] * 2.0;
          let wSum = 2.0;
          const nbs = [idx - 1, idx + 1, idx - vertsX, idx + vertsX];
          for (let k = 0; k < 4; k++) {
            const nb = nbs[k];
            if (vUsed[nb]) {
              sumY += vy[nb];
              wSum += 1.0;
            }
          }
          tmpY[idx] = sumY / wSum;
        }
      }
      vy.set(tmpY);
    }
  }

  // Compute SILKY-SMOOTH vertex normals for the entire top surface!
  const vnx = new Float32Array(vTotal);
  const vny = new Float32Array(vTotal);
  const vnz = new Float32Array(vTotal);

  for (let j = 0; j < vertsX; j++) {
    const vRow = j * vertsX;
    for (let i = 0; i < vertsX; i++) {
      const idx = vRow + i;
      if (!vUsed[idx]) continue;

      const iL = i > 0 && vUsed[idx - 1] ? idx - 1 : idx;
      const iR = i < vertsX - 1 && vUsed[idx + 1] ? idx + 1 : idx;
      const iU = j > 0 && vUsed[idx - vertsX] ? idx - vertsX : idx;
      const iD = j < vertsX - 1 && vUsed[idx + vertsX] ? idx + vertsX : idx;

      const tx = vx[iR] - vx[iL];
      const ty = vy[iR] - vy[iL];
      const tz = vz[iR] - vz[iL];

      const bx = vx[iD] - vx[iU];
      const by = vy[iD] - vy[iU];
      const bz = vz[iD] - vz[iU];

      // Cross(B, T) points +Y upward!
      let nx = by * tz - bz * ty;
      let ny = bz * tx - bx * tz;
      let nz = bx * ty - by * tx;
      const len = Math.hypot(nx, ny, nz);
      if (len > 1e-6) {
        vnx[idx] = nx / len;
        vny[idx] = ny / len;
        vnz[idx] = nz / len;
      } else {
        vnx[idx] = 0;
        vny[idx] = 1;
        vnz[idx] = 0;
      }
    }
  }

  // Preallocate exact output buffers (position + smooth normal + color)
  let wallQuads = 0;
  for (let j = 0; j < gridN; j++) {
    const rowOff = j * gridN;
    for (let i = 0; i < gridN; i++) {
      if (!active[rowOff + i]) continue;
      if (j === 0 || !active[(j - 1) * gridN + i]) wallQuads++;
      if (j === gridN - 1 || !active[(j + 1) * gridN + i]) wallQuads++;
      if (i === 0 || !active[rowOff + (i - 1)]) wallQuads++;
      if (i === gridN - 1 || !active[rowOff + (i + 1)]) wallQuads++;
    }
  }

  const totalTris = activeCount * 4 + wallQuads * 2;
  const positions = new Float32Array(totalTris * 9);
  const normals = new Float32Array(totalTris * 9);
  const colors = new Float32Array(totalTris * 9);
  let pOff = 0;

  const pushTriSmooth = (iA, iB, iC) => {
    positions[pOff] = vx[iA]; positions[pOff + 1] = vy[iA]; positions[pOff + 2] = vz[iA];
    positions[pOff + 3] = vx[iB]; positions[pOff + 4] = vy[iB]; positions[pOff + 5] = vz[iB];
    positions[pOff + 6] = vx[iC]; positions[pOff + 7] = vy[iC]; positions[pOff + 8] = vz[iC];

    normals[pOff] = vnx[iA]; normals[pOff + 1] = vny[iA]; normals[pOff + 2] = vnz[iA];
    normals[pOff + 3] = vnx[iB]; normals[pOff + 4] = vny[iB]; normals[pOff + 5] = vnz[iB];
    normals[pOff + 6] = vnx[iC]; normals[pOff + 7] = vny[iC]; normals[pOff + 8] = vnz[iC];

    colors[pOff] = vr[iA]; colors[pOff + 1] = vg[iA]; colors[pOff + 2] = vb[iA];
    colors[pOff + 3] = vr[iB]; colors[pOff + 4] = vg[iB]; colors[pOff + 5] = vb[iB];
    colors[pOff + 6] = vr[iC]; colors[pOff + 7] = vg[iC]; colors[pOff + 8] = vb[iC];
    pOff += 9;
  };

  const pushTriFlat = (ax, ay, az, ar, ag, ab, bx, by, bz, br, bg, bb, cx, cy, cz, cr, cg, cb, nx, ny, nz) => {
    positions[pOff] = ax; positions[pOff + 1] = ay; positions[pOff + 2] = az;
    positions[pOff + 3] = bx; positions[pOff + 4] = by; positions[pOff + 5] = bz;
    positions[pOff + 6] = cx; positions[pOff + 7] = cy; positions[pOff + 8] = cz;

    normals[pOff] = nx; normals[pOff + 1] = ny; normals[pOff + 2] = nz;
    normals[pOff + 3] = nx; normals[pOff + 4] = ny; normals[pOff + 5] = nz;
    normals[pOff + 6] = nx; normals[pOff + 7] = ny; normals[pOff + 8] = nz;

    colors[pOff] = ar; colors[pOff + 1] = ag; colors[pOff + 2] = ab;
    colors[pOff + 3] = br; colors[pOff + 4] = bg; colors[pOff + 5] = bb;
    colors[pOff + 6] = cr; colors[pOff + 7] = cg; colors[pOff + 8] = cb;
    pOff += 9;
  };

  const pushQuadWall = (iA, iB) => {
    const ax = vx[iA], az = vz[iA], ay = vy[iA];
    const bx = vx[iB], bz = vz[iB], by = vy[iB];
    const ar = vr[iA] * 0.85, ag = vg[iA] * 0.85, ab = vb[iA] * 0.85;
    const br = vr[iB] * 0.85, bg = vg[iB] * 0.85, bb = vb[iB] * 0.85;

    const ex = bx - ax, ez = bz - az;
    const wLen = Math.hypot(ex, ez) || 1;
    // Outward horizontal wall normal for CCW perimeter edge A -> B (looking from +Y)
    const wnX = -ez / wLen;
    const wnZ = ex / wLen;

    // Outward CCW winding: (A_top -> A_bot -> B_bot) and (A_top -> B_bot -> B_top)
    pushTriFlat(ax, ay, az, ar, ag, ab, ax, yBottom, az, ar, ag, ab, bx, yBottom, bz, br, bg, bb, wnX, 0, wnZ);
    pushTriFlat(ax, ay, az, ar, ag, ab, bx, yBottom, bz, br, bg, bb, bx, by, bz, br, bg, bb, wnX, 0, wnZ);
  };

  for (let j = 0; j < gridN; j++) {
    const rowOff = j * gridN;
    const vRow0 = j * vertsX;
    const vRow1 = (j + 1) * vertsX;
    for (let i = 0; i < gridN; i++) {
      if (!active[rowOff + i]) continue;

      const i00 = vRow0 + i;
      const i10 = vRow0 + i + 1;
      const i01 = vRow1 + i;
      const i11 = vRow1 + i + 1;

      // Top sculpted surface with smooth interpolated vertex normals!
      pushTriSmooth(i00, i01, i11);
      pushTriSmooth(i00, i11, i10);

      // Flat bottom cap (exact downward normal)
      pushTriFlat(
        vx[i00], yBottom, vz[i00], vr[i00], vg[i00], vb[i00],
        vx[i11], yBottom, vz[i11], vr[i11], vg[i11], vb[i11],
        vx[i01], yBottom, vz[i01], vr[i01], vg[i01], vb[i01],
        0, -1, 0
      );
      pushTriFlat(
        vx[i00], yBottom, vz[i00], vr[i00], vg[i00], vb[i00],
        vx[i10], yBottom, vz[i10], vr[i10], vg[i10], vb[i10],
        vx[i11], yBottom, vz[i11], vr[i11], vg[i11], vb[i11],
        0, -1, 0
      );

      if (j === 0 || !active[(j - 1) * gridN + i]) pushQuadWall(i10, i00);
      if (j === gridN - 1 || !active[(j + 1) * gridN + i]) pushQuadWall(i01, i11);
      if (i === 0 || !active[rowOff + (i - 1)]) pushQuadWall(i00, i01);
      if (i === gridN - 1 || !active[rowOff + (i + 1)]) pushQuadWall(i11, i10);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  geo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  geo.setAttribute('color', new THREE.BufferAttribute(colors, 3));
  return geo;
}

/* ============================================================================
 * JIGSAW BASEPLATE, OCEAN & LAND GENERATORS, TREES, COMPASS & FRAME
 * ========================================================================== */

function addJigsawEdge(shape, x0, y0, x1, y1, edgeType, tolerance) {
  if (edgeType === 'flat') {
    shape.lineTo(x1, y1);
    return;
  }

  const dx = x1 - x0;
  const dy = y1 - y0;
  const len = Math.hypot(dx, dy);
  const tx = dx / len;
  const ty = dy / len;
  const nx = ty;
  const ny = -tx;

  const isTab = edgeType === 'tab';
  const dir = isTab ? 1 : -1;

  const halfNeck = isTab ? BOARD.dovetailNeck / 2 - tolerance : BOARD.dovetailNeck / 2;
  const halfHead = isTab ? BOARD.dovetailHead / 2 - tolerance : BOARD.dovetailHead / 2;
  const depth = isTab ? BOARD.dovetailDepth - tolerance : BOARD.dovetailDepth + tolerance;

  const mid = len / 2;
  const pt = (along, out) => [
    x0 + tx * along + nx * out * dir,
    y0 + ty * along + ny * out * dir,
  ];

  const pA = pt(mid - halfNeck, 0);
  const pB = pt(mid - halfHead, depth);
  const pC = pt(mid + halfHead, depth);
  const pD = pt(mid + halfNeck, 0);

  shape.lineTo(pA[0], pA[1]);
  shape.lineTo(pB[0], pB[1]);
  shape.lineTo(pC[0], pC[1]);
  shape.lineTo(pD[0], pD[1]);
  shape.lineTo(x1, y1);
}

export function createOceanPlateShape(plate, tolerance = BOARD.defaultTolerance) {
  const half = BOARD.plateSize / 2;
  const shape = new THREE.Shape();
  shape.moveTo(-half, -half);
  addJigsawEdge(shape, -half, -half, half, -half, plate.edges.bottom, tolerance);
  addJigsawEdge(shape, half, -half, half, half, plate.edges.right, tolerance);
  addJigsawEdge(shape, half, half, -half, half, plate.edges.top, tolerance);
  addJigsawEdge(shape, -half, half, -half, -half, plate.edges.left, tolerance);
  shape.closePath();
  return shape;
}

export function extrudeVertical(shape, height, yStart = 0, bevel = null) {
  const options = {
    depth: height,
    bevelEnabled: Boolean(bevel),
    curveSegments: 20,
  };
  if (bevel) {
    options.bevelThickness = bevel.thickness;
    options.bevelSize = bevel.size;
    options.bevelSegments = bevel.segments ?? 2;
  }
  const geo = new THREE.ExtrudeGeometry(shape, options);
  geo.rotateX(-Math.PI / 2);
  geo.computeBoundingBox();
  geo.translate(0, yStart - geo.boundingBox.min.y, 0);
  return geo;
}

export function createOceanPlateGeometries(
  plate,
  tolerance = BOARD.defaultTolerance,
  withPocket = false,
  quality = BOARD_QUALITY.fast
) {
  const q = typeof quality === 'string' ? BOARD_QUALITY[quality] || BOARD_QUALITY.fast : quality;
  const geos = [];
  const baseShape = createOceanPlateShape(plate, tolerance);
  geos.push(extrudeVertical(baseShape, BOARD.oceanThickness, 0));

  const deepSea = new THREE.Color(0x0d4370);
  const crestSea = new THREE.Color(0x1c6ba1);
  const shallowSea = new THREE.Color(0x31a6ca);
  const tmpCol = new THREE.Color();

  const expandedCompiled = withPocket
    ? plate.basePolygons.map((poly) => compilePoly(offsetPolygon(poly, tolerance)))
    : null;

  const waveGeo = buildWatertightHeightmapSolid({
    gridN: q.oceanGrid,
    spanHalf: BOARD.plateSize / 2 - 2.0,
    yBottom: BOARD.oceanThickness - 0.8,
    smoothPasses: q.smoothPasses,
    cellActiveFn: (x, y) => {
      if (expandedCompiled && signedDistCompiledList(x, y, expandedCompiled) > 0) {
        return false;
      }
      return true;
    },
    sampleVertexFn: (x, y) => sampleOceanHeight(plate, x, y),
    colorFn: (s) => {
      tmpCol.copy(deepSea).lerp(crestSea, s.waveNorm).lerp(shallowSea, s.shallowT * 0.74);
      return tmpCol;
    },
  });

  if (waveGeo) geos.push(waveGeo);
  return geos;
}

export function createContinentHeightmapGeometry(
  plate,
  yBottom = BOARD.oceanThickness - 0.5,
  quality = BOARD_QUALITY.fast
) {
  const q = typeof quality === 'string' ? BOARD_QUALITY[quality] || BOARD_QUALITY.fast : quality;
  const { baseCompiled } = getPlateData(plate);
  const landColor = new THREE.Color(plate.hex);
  const beachColor = new THREE.Color(0xe8d5a8);
  const forestColor = new THREE.Color(0x368248);
  const rockColor = new THREE.Color(0x9b8e7c);
  const snowColor = new THREE.Color(0xf8f5ee);
  const riverColor = new THREE.Color(0x2fa8de);
  const grooveColor = landColor.clone().multiplyScalar(0.6);
  const tmp = new THREE.Color();

  const snapToCoast = (x, y, maxStep) => {
    const sd = signedDistCompiledList(x, y, baseCompiled);
    const eps = 0.6;
    const gx = (signedDistCompiledList(x + eps, y, baseCompiled) - signedDistCompiledList(x - eps, y, baseCompiled)) / (2 * eps);
    const gy = (signedDistCompiledList(x, y + eps, baseCompiled) - signedDistCompiledList(x, y - eps, baseCompiled)) / (2 * eps);
    const gLen = Math.hypot(gx, gy) || 1;
    const shift = Math.max(-maxStep, Math.min(maxStep, -sd));
    return [x + (gx / gLen) * shift, y + (gy / gLen) * shift];
  };

  return buildWatertightHeightmapSolid({
    gridN: q.landGrid,
    spanHalf: BOARD.plateSize / 2 - 4.0,
    yBottom,
    smoothPasses: q.smoothPasses,
    cellActiveFn: (x, y) => signedDistCompiledList(x, y, baseCompiled) >= -0.35,
    sampleVertexFn: (x, y) => sampleLandTerrain(plate, null, x, y),
    snapBoundaryFn: snapToCoast,
    colorFn: (s) => {
      tmp.copy(landColor);

      if (s.coastT < 0.78) {
        tmp.lerp(beachColor, (1 - s.coastT / 0.78) * 0.74);
      }
      if (s.forestT > 0.12 && s.reliefMask > 0.08) {
        tmp.lerp(forestColor, Math.min(0.7, s.forestT * 0.76 * s.reliefMask));
      }
      if (s.mountainRelief > 0.65) {
        const rockT = smoothstep(0.65, 2.3, s.mountainRelief);
        tmp.lerp(rockColor, rockT * 0.86);
        if (s.mountainRelief > 2.9) {
          const snowT = smoothstep(2.9, 4.5, s.mountainRelief);
          tmp.lerp(snowColor, snowT * 0.95);
        }
      }
      if (s.borderGroove > 0.14) {
        tmp.lerp(grooveColor, Math.min(0.78, s.borderGroove * 0.72));
      }
      if (s.riverWaterT > 0.02) {
        tmp.lerp(riverColor, Math.min(1, s.riverWaterT * 1.15));
      }
      return tmp;
    },
  });
}

export function createOuterFrameGeometriesForPlate(plate) {
  const half = BOARD.plateSize / 2;
  const w = BOARD.frameRimWidth;
  const h = BOARD.frameRimH;
  const y = BOARD.oceanThickness + h / 2 - 0.1;
  const geos = [];

  if (plate.edges.top === 'flat') {
    const g = new THREE.BoxGeometry(BOARD.plateSize, h, w);
    g.translate(0, y, -half + w / 2);
    geos.push(g);
  }
  if (plate.edges.bottom === 'flat') {
    const g = new THREE.BoxGeometry(BOARD.plateSize, h, w);
    g.translate(0, y, half - w / 2);
    geos.push(g);
  }
  if (plate.edges.left === 'flat') {
    const g = new THREE.BoxGeometry(w, h, BOARD.plateSize);
    g.translate(-half + w / 2, y, 0);
    geos.push(g);
  }
  if (plate.edges.right === 'flat') {
    const g = new THREE.BoxGeometry(w, h, BOARD.plateSize);
    g.translate(half - w / 2, y, 0);
    geos.push(g);
  }
  return geos;
}

export function createCompassRoseGeometries(cx, cy, radius = 16.0, yStart = BOARD.oceanThickness) {
  const geos = [];
  const ring = new THREE.Shape();
  ring.absarc(cx, -cy, radius, 0, Math.PI * 2, false);
  const inner = new THREE.Path();
  inner.absarc(cx, -cy, radius - 2.0, 0, Math.PI * 2, true);
  ring.holes.push(inner);
  geos.push(extrudeVertical(ring, 1.0, yStart));

  const star = new THREE.Shape();
  const points = 16;
  for (let i = 0; i < points; i++) {
    const a = (i / points) * Math.PI * 2 - Math.PI / 2;
    const r = i % 4 === 0 ? radius * 0.92 : i % 2 === 0 ? radius * 0.62 : radius * 0.28;
    const px = cx + Math.cos(a) * r;
    const py = -cy + Math.sin(a) * r;
    if (i === 0) star.moveTo(px, py);
    else star.lineTo(px, py);
  }
  star.closePath();
  geos.push(extrudeVertical(star, 1.4, yStart));

  const hub = new THREE.CylinderGeometry(2.5, 2.9, 1.8, 28);
  hub.translate(cx, yStart + 0.9, cy);
  geos.push(hub);

  return geos;
}

export function createIsletGeometriesForPlate(plate) {
  if (!plate.islets || plate.islets.length === 0) return [];
  return plate.islets.map((poly) => {
    const shape = polygonToShape(poly);
    return extrudeVertical(shape, 1.65, BOARD.oceanThickness, {
      thickness: 0.4,
      size: 0.4,
      segments: 2,
    });
  });
}

export function getTerritoryNameplatePos(territory, plate = territory.plate) {
  const { baseCompiled } = getPlateData(plate);
  const outerR = getTerritoryPlazaRadius(territory);
  const [ax, ay] = territory.localAnchor;
  const southY = ay + outerR - 0.8;
  const northY = ay - outerR + 0.8;
  const sdS = signedDistCompiledList(ax, southY, baseCompiled);
  const sdN = signedDistCompiledList(ax, northY, baseCompiled);
  if (sdS < 6.0 && sdN > sdS) {
    return [ax, northY];
  }
  return [ax, southY];
}

export function createTreeGeometriesForPlate(plate, yOffset = 0, segs = 16) {
  if (!plate.trees || plate.trees.length === 0) return [];
  const { allRoads, terrs } = getPlateData(plate);
  const plaques = terrs.map((tr) => getTerritoryNameplatePos(tr, plate));
  const geos = [];

  plate.trees.forEach((tr, idx) => {
    // Keep stone roads & embossed territory nameplates completely clear of trees!
    if (distToRoads(tr.x, tr.y, allRoads) < 4.4) return;
    if (plaques.some(([px, py]) => Math.abs(tr.x - px) < 17 && Math.abs(tr.y - py) < 5.5)) return;

    const s = tr.s ?? 1.0;
    const terrainY = sampleLandTerrain(plate, null, tr.x, tr.y).height + yOffset;

    const lowerH = 2.9 * s;
    const lower = new THREE.ConeGeometry(2.25 * s, lowerH, segs);
    lower.rotateY(idx * 0.7);
    lower.translate(tr.x, terrainY + lowerH / 2 - 0.45, tr.y);
    geos.push(lower);

    const upperH = 2.8 * s;
    const upper = new THREE.ConeGeometry(1.62 * s, upperH, segs);
    upper.rotateY(idx * 0.7 + 0.45);
    upper.translate(tr.x, terrainY + 1.85 * s + upperH / 2 - 0.45, tr.y);
    geos.push(upper);
  });
  return geos;
}

export function getTerritoryPlazaRadius(territory) {
  const cp = compilePoly(territory.localPolygon);
  const clearance = signedDistCompiled(territory.localAnchor[0], territory.localAnchor[1], cp);
  return Math.max(12.5, Math.min(17.5, clearance - 2.0));
}

export function createTroopPadGeometry(territory, yStart = BOARD.landPlateauY) {
  const outerR = getTerritoryPlazaRadius(territory);
  const innerR = outerR - 1.6;
  const [ax, ay] = territory.localAnchor;
  const ring = new THREE.Shape();
  ring.absarc(ax, -ay, outerR, 0, Math.PI * 2, false);
  const hole = new THREE.Path();
  hole.absarc(ax, -ay, innerR, 0, Math.PI * 2, true);
  ring.holes.push(hole);
  return extrudeVertical(ring, BOARD.socketDepth, yStart - 0.05);
}

/**
 * Sculpt raised ancient cobblestone paver roads connecting EVERY legal land neighbor pair
 * AND connecting coastal plazas directly to their sea-route harbors!
 * Makes legal moves 100% unmistakable on the physical 3D-printed board.
 */
export function createLandRoadGeometriesForPlate(plate) {
  const { baseCompiled, allRoads } = getPlateData(plate);
  const geometries = [];
  const paverLen = 3.7;
  const paverWidth = 2.35;
  const paverStep = 5.4;
  const paverRaise = 0.62;
  const paverEmbed = 0.85;

  for (const road of allRoads) {
    const [p0, p1] = [road.p0, road.p1];
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dist = Math.hypot(dx, dy);
    if (dist < 1.5) continue;

    const angle = Math.atan2(dy, dx);
    const steps = Math.max(1, Math.round(dist / paverStep));

    for (let i = 0; i <= steps; i++) {
      const f = steps === 0 ? 0.5 : i / steps;
      const lx = p0[0] + dx * f;
      const ly = p0[1] + dy * f;
      const sdCoast = signedDistCompiledList(lx, ly, baseCompiled);
      if (sdCoast < -0.5) continue;

      const sample = sampleLandTerrain(plate, null, lx, ly);
      // Bridge cleanly over carved river valleys & border grooves!
      const topY = Math.max(BOARD.landPlateauY + 0.15, sample.height + paverRaise);
      const totalH = paverRaise + paverEmbed;
      const geo = new THREE.BoxGeometry(paverLen, totalH, paverWidth);
      geo.rotateY(-angle);
      geo.translate(lx, topY - totalH / 2, ly);
      geometries.push(geo);
    }

    // Add a sculpted circular stone harbor pier where each harbor road meets the coastline
    if (road.kind === 'harbor' && road.dock) {
      // Walk backward slightly from dock until on/near coast
      let pierX = road.dock[0];
      let pierY = road.dock[1];
      for (let k = 0; k <= 8; k++) {
        const f = 1 - k * 0.1;
        const tx = p0[0] + dx * f;
        const ty = p0[1] + dy * f;
        if (signedDistCompiledList(tx, ty, baseCompiled) >= 0.5) {
          pierX = tx;
          pierY = ty;
          break;
        }
      }
      const pierSample = sampleLandTerrain(plate, null, pierX, pierY);
      const pierTop = Math.max(BOARD.landPlateauY + 0.25, pierSample.height + 0.72);
      const pierH = 2.0;
      const pierGeo = new THREE.CylinderGeometry(2.15, 2.65, pierH, 16);
      pierGeo.translate(pierX, pierTop - pierH / 2, pierY);
      geometries.push(pierGeo);
    }
  }

  return geometries;
}

/**
 * Build raised 3D embossed cartouche nameplates for every territory on this plate
 * (automatically rendered in the active EN / EL language!).
 */
export function createTerritoryNameplatesForPlate(plate) {
  const { terrs } = getPlateData(plate);
  const tablets = [];
  const letters = [];

  for (const terr of terrs) {
    const [px, py] = getTerritoryNameplatePos(terr, plate);
    const label = getTerritoryName(terr.id);
    const built = createNameplateGeometries(label, {
      x: px,
      z: py,
      yBase: BOARD.landPlateauY + 0.04,
      charH: 3.1,
      maxTextWidth: 31,
      padX: 2.3,
      padZ: 1.3,
      tabletH: 0.52,
      textH: 0.65,
      strokeWidth: 0.62,
      sinkBottom: 0.9,
    });
    if (built) {
      tablets.push(built.tabletGeo);
      letters.push(built.textGeo);
    }
  }

  return { tablets, letters };
}

/**
 * Build raised 3D ocean plaques for this plate:
 *  - Continent Name + Bonus (e.g. "MEDITERRANEAN +2", "ANCIENT ORIENT +3")
 *  - Bering Strait world-wrap markers ("< SCYTHIA" on west edge, "BERINGIA >" on east edge)
 */
export function createOceanPlaquesForPlate(plate) {
  const tablets = [];
  const letters = [];

  const pos = CONTINENT_PLAQUE_POS[plate.id];
  if (pos) {
    const [cx, cz] = pos;
    const oceanY = sampleOceanHeight(plate, cx, cz).height;
    const label = `${getPlateName(plate.id)} +${plate.bonus}`;
    const built = createNameplateGeometries(label, {
      x: cx,
      z: cz,
      yBase: Math.max(BOARD.oceanThickness + 0.25, oceanY),
      charH: 2.75,
      maxTextWidth: 42,
      padX: 2.2,
      padZ: 1.25,
      tabletH: 0.58,
      textH: 0.65,
      strokeWidth: 0.58,
      sinkBottom: 0.9,
    });
    if (built) {
      tablets.push(built.tabletGeo);
      letters.push(built.textGeo);
    }
  }

  // World-wrap Bering Strait directional signs on outer west (Plate NA) and east (Plate AS) edges!
  if (plate.id === 'na') {
    const cx = -63;
    const cz = -64;
    const oceanY = sampleOceanHeight(plate, cx, cz).height;
    const built = createNameplateGeometries(`< ${getTerritoryName('siberia')}`, {
      x: cx,
      z: cz,
      yBase: Math.max(BOARD.oceanThickness + 0.25, oceanY),
      charH: 2.6,
      maxTextWidth: 32,
      padX: 2.0,
      padZ: 1.15,
      tabletH: 0.55,
      textH: 0.62,
      strokeWidth: 0.56,
      sinkBottom: 0.9,
    });
    if (built) {
      tablets.push(built.tabletGeo);
      letters.push(built.textGeo);
    }
  } else if (plate.id === 'as') {
    const cx = 63;
    const cz = -64;
    const oceanY = sampleOceanHeight(plate, cx, cz).height;
    const built = createNameplateGeometries(`${getTerritoryName('alaska')} >`, {
      x: cx,
      z: cz,
      yBase: Math.max(BOARD.oceanThickness + 0.25, oceanY),
      charH: 2.6,
      maxTextWidth: 32,
      padX: 2.0,
      padZ: 1.15,
      tabletH: 0.55,
      textH: 0.62,
      strokeWidth: 0.56,
      sinkBottom: 0.9,
    });
    if (built) {
      tablets.push(built.tabletGeo);
      letters.push(built.textGeo);
    }
  }

  return { tablets, letters };
}

export function createSeaSteppingStonesForPlate(plate) {
  const half = BOARD.plateSize / 2;
  const margin = 3.6;
  const minX = plate.centerX - half + margin;
  const maxX = plate.centerX + half - margin;
  const minY = plate.centerY - half + margin;
  const maxY = plate.centerY + half - margin;

  const segments = [];
  for (const route of SEA_ROUTES) {
    if (route.wrap) segments.push(route.westPoints, route.eastPoints);
    else segments.push(route.points);
  }

  const geometries = [];
  const dashLen = 5.0;
  const dashWidth = 3.0;
  const stepSpacing = 8.2;

  for (const [p0, p1] of segments) {
    const dx = p1[0] - p0[0];
    const dy = p1[1] - p0[1];
    const dist = Math.hypot(dx, dy);
    const angle = Math.atan2(dy, dx);
    const steps = Math.max(2, Math.floor(dist / stepSpacing));

    for (let i = 0; i <= steps; i++) {
      const t = steps === 0 ? 0.5 : i / steps;
      const gx = p0[0] + dx * t;
      const gy = p0[1] + dy * t;

      if (gx >= minX && gx <= maxX && gy >= minY && gy <= maxY) {
        const lx = gx - plate.centerX;
        const ly = gy - plate.centerY;
        const oceanY = sampleOceanHeight(plate, lx, ly).height;
        const isMid = steps >= 4 && i === Math.round(steps / 2);
        const geo = isMid
          ? new THREE.BoxGeometry(4.2, BOARD.seaBridgeH + 0.55, 4.2)
          : new THREE.BoxGeometry(dashLen, BOARD.seaBridgeH + 0.45, dashWidth);
        geo.rotateY(isMid ? -angle + Math.PI / 4 : -angle);
        geo.translate(lx, oceanY + BOARD.seaBridgeH / 2 - 0.15, ly);
        geometries.push(geo);
      }
    }
  }

  return geometries;
}

/**
 * Build the smooth Topographic 3D World Board in either 'fast' (play) or 'ultra' (print preview) quality!
 */
export function buildBoardSceneGroup(
  tolerance = BOARD.defaultTolerance,
  splitMode = false,
  qualityId = 'fast'
) {
  const q = BOARD_QUALITY[qualityId] || BOARD_QUALITY.fast;
  const root = new THREE.Group();
  root.name = 'RiskKidsBoard';

  const oceanBaseMat = new THREE.MeshStandardMaterial({
    color: 0x0d4370,
    roughness: 0.42,
    metalness: 0.1,
  });

  const oceanWaveMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.24,
    metalness: 0.16,
  });

  const landHeightmapMat = new THREE.MeshStandardMaterial({
    vertexColors: true,
    roughness: 0.58,
    metalness: 0.04,
  });

  const seaStoneMat = new THREE.MeshStandardMaterial({
    color: 0xf2d07b,
    roughness: 0.44,
    metalness: 0.14,
  });

  const landRoadMat = new THREE.MeshStandardMaterial({
    color: 0xe8dcc2,
    roughness: 0.56,
    metalness: 0.06,
  });

  const plaqueTabletMat = new THREE.MeshStandardMaterial({
    color: 0x2c2620,
    roughness: 0.48,
    metalness: 0.22,
  });

  const plaqueLetterMat = new THREE.MeshStandardMaterial({
    color: 0xf8e7b8,
    roughness: 0.34,
    metalness: 0.36,
  });

  const frameMat = new THREE.MeshStandardMaterial({
    color: 0xb88b3a,
    roughness: 0.42,
    metalness: 0.48,
  });

  const compassMat = new THREE.MeshStandardMaterial({
    color: 0xe6be5c,
    roughness: 0.36,
    metalness: 0.52,
  });

  const treeMat = new THREE.MeshStandardMaterial({
    color: 0x266e3f,
    roughness: 0.65,
    metalness: 0.04,
  });

  const plateGroups = {};
  const territoryMeshes = {};

  for (const plate of PLATES) {
    const plateGroup = new THREE.Group();
    plateGroup.name = `plate_${plate.id}`;
    plateGroup.position.set(plate.centerX, 0, plate.centerY);
    plateGroup.userData = {
      plateId: plate.id,
      basePosition: new THREE.Vector3(plate.centerX, 0, plate.centerY),
      col: plate.col,
      row: plate.row,
    };

    const oceanGroup = new THREE.Group();
    oceanGroup.name = `ocean_${plate.id}`;

    const oceanGeos = createOceanPlateGeometries(plate, tolerance, splitMode, q);
    oceanGeos.forEach((geo, idx) => {
      const mat = idx === 0 ? oceanBaseMat : oceanWaveMat;
      const mesh = new THREE.Mesh(geo, mat);
      mesh.receiveShadow = true;
      mesh.castShadow = true;
      oceanGroup.add(mesh);
    });

    for (const fGeo of createOuterFrameGeometriesForPlate(plate)) {
      const fMesh = new THREE.Mesh(fGeo, frameMat);
      fMesh.receiveShadow = true;
      fMesh.castShadow = true;
      oceanGroup.add(fMesh);
    }

    if (plate.compassRose) {
      const { x, y, radius } = plate.compassRose;
      for (const cGeo of createCompassRoseGeometries(x, y, radius, BOARD.oceanThickness)) {
        const cMesh = new THREE.Mesh(cGeo, compassMat);
        cMesh.receiveShadow = true;
        cMesh.castShadow = true;
        oceanGroup.add(cMesh);
      }
    }

    const baseColor = new THREE.Color(plate.hex);
    const isletMat = new THREE.MeshStandardMaterial({
      color: baseColor.clone().multiplyScalar(0.86),
      roughness: 0.55,
    });
    for (const iGeo of createIsletGeometriesForPlate(plate)) {
      const iMesh = new THREE.Mesh(iGeo, isletMat);
      iMesh.receiveShadow = true;
      iMesh.castShadow = true;
      oceanGroup.add(iMesh);
    }

    for (const sGeo of createSeaSteppingStonesForPlate(plate)) {
      const sMesh = new THREE.Mesh(sGeo, seaStoneMat);
      sMesh.receiveShadow = true;
      sMesh.castShadow = true;
      oceanGroup.add(sMesh);
    }

    const oceanPlaques = createOceanPlaquesForPlate(plate);
    for (const tGeo of oceanPlaques.tablets) {
      const tMesh = new THREE.Mesh(tGeo, plaqueTabletMat);
      tMesh.receiveShadow = true;
      tMesh.castShadow = true;
      oceanGroup.add(tMesh);
    }
    for (const lGeo of oceanPlaques.letters) {
      const lMesh = new THREE.Mesh(lGeo, plaqueLetterMat);
      lMesh.receiveShadow = true;
      lMesh.castShadow = true;
      oceanGroup.add(lMesh);
    }
    plateGroup.add(oceanGroup);

    const continentGroup = new THREE.Group();
    continentGroup.name = `continent_${plate.id}`;

    const landGeo = createContinentHeightmapGeometry(plate, BOARD.oceanThickness - 0.5, q);
    if (landGeo) {
      const landMesh = new THREE.Mesh(landGeo, landHeightmapMat);
      landMesh.castShadow = true;
      landMesh.receiveShadow = true;
      continentGroup.add(landMesh);
    }

    for (const rGeo of createLandRoadGeometriesForPlate(plate)) {
      const rMesh = new THREE.Mesh(rGeo, landRoadMat);
      rMesh.castShadow = true;
      rMesh.receiveShadow = true;
      continentGroup.add(rMesh);
    }

    for (const trGeo of createTreeGeometriesForPlate(plate, 0, q.treeSegs)) {
      const trMesh = new THREE.Mesh(trGeo, treeMat);
      trMesh.castShadow = true;
      trMesh.receiveShadow = true;
      continentGroup.add(trMesh);
    }

    const terrPlaques = createTerritoryNameplatesForPlate(plate);
    for (const tGeo of terrPlaques.tablets) {
      const tMesh = new THREE.Mesh(tGeo, plaqueTabletMat);
      tMesh.receiveShadow = true;
      tMesh.castShadow = true;
      continentGroup.add(tMesh);
    }
    for (const lGeo of terrPlaques.letters) {
      const lMesh = new THREE.Mesh(lGeo, plaqueLetterMat);
      lMesh.receiveShadow = true;
      lMesh.castShadow = true;
      continentGroup.add(lMesh);
    }

    const plateTerritories = TERRITORIES.filter((tr) => tr.continent === plate.id);
    for (const terr of plateTerritories) {
      const plazaR = getTerritoryPlazaRadius(terr);
      const ringGeo = createTroopPadGeometry(terr, BOARD.landPlateauY);
      const ringMat = new THREE.MeshStandardMaterial({
        color: plate.hex,
        roughness: 0.38,
        metalness: 0.14,
        emissive: 0x000000,
        emissiveIntensity: 0,
      });
      const ringMesh = new THREE.Mesh(ringGeo, ringMat);
      ringMesh.name = `territory_ring_${terr.id}`;
      ringMesh.receiveShadow = true;
      ringMesh.userData = {
        territoryId: terr.id,
        baseHex: plate.hex,
      };
      continentGroup.add(ringMesh);

      const discGeo = new THREE.CylinderGeometry(plazaR - 1.5, plazaR - 1.5, 0.2, 40);
      discGeo.translate(terr.localAnchor[0], BOARD.landPlateauY + 0.06, terr.localAnchor[1]);
      const discMat = new THREE.MeshStandardMaterial({
        color: plate.hex,
        roughness: 0.55,
        metalness: 0.05,
        transparent: true,
        opacity: 0.42,
        emissive: 0x000000,
        emissiveIntensity: 0,
      });
      const discMesh = new THREE.Mesh(discGeo, discMat);
      discMesh.receiveShadow = true;
      discMesh.userData = { territoryId: terr.id, baseHex: plate.hex };
      continentGroup.add(discMesh);

      const hitShape = polygonToShape(terr.localPolygon);
      const hitGeo = extrudeVertical(hitShape, 6.5, BOARD.oceanThickness + 1.0);
      const hitMat = new THREE.MeshBasicMaterial({ visible: false });
      const hitMesh = new THREE.Mesh(hitGeo, hitMat);
      hitMesh.userData = {
        territoryId: terr.id,
        baseHex: plate.hex,
        ringMesh,
        discMesh,
      };
      continentGroup.add(hitMesh);

      territoryMeshes[terr.id] = hitMesh;
    }

    plateGroup.add(continentGroup);
    plateGroup.userData.oceanGroup = oceanGroup;
    plateGroup.userData.continentGroup = continentGroup;

    root.add(plateGroup);
    plateGroups[plate.id] = plateGroup;
  }

  return { root, plateGroups, territoryMeshes };
}

/**
 * The Spiral — Cartographic Geometry Engine
 * Deterministic Archimedean spiral math, Elder Wood biomes, Mirror Lake river,
 * King's Road & mountain approaches, and travel distance estimation.
 */

export function mulberry32(seed) {
  let a = seed >>> 0;
  return function () {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function createSpiralEngine(config) {
  const sp = config.spiral;
  const b = sp.turnSpacing / (2 * Math.PI);

  /**
   * Convert spiral angle (theta) and radial delta from the mountain spine into SVG coordinates.
   */
  function getSpiralPoint(theta, radialDelta = 0) {
    const r = sp.r0 + b * theta + radialDelta;
    return {
      x: sp.cx + r * sp.scaleX * Math.cos(theta),
      y: sp.cy + r * sp.scaleY * Math.sin(theta),
      r,
    };
  }

  /**
   * Resolve a location's SVG (x, y) from its spiral spec or explicit override.
   */
  function resolveLocationPoint(loc) {
    if (typeof loc.x === 'number' && typeof loc.y === 'number') {
      return { x: loc.x, y: loc.y };
    }
    const s = loc.spiral;
    if (!s) return { x: sp.cx, y: sp.cy };
    if (s.mode === 'eye') {
      return {
        x: sp.cx + (s.xOffset || 0),
        y: sp.cy + (s.yOffset || 0),
      };
    }
    let delta = s.offset || 0;
    if (s.mode === 'valley') {
      delta += sp.turnSpacing / 2;
    }
    const pt = getSpiralPoint(s.theta, delta);
    return { x: Math.round(pt.x * 10) / 10, y: Math.round(pt.y * 10) / 10 };
  }

  /**
   * Invert an SVG (x, y) coordinate back to approximate spiral parameters for the Author's Pin Tool.
   */
  function inverseSpiral(x, y) {
    const dx = (x - sp.cx) / sp.scaleX;
    const dy = (y - sp.cy) / sp.scaleY;
    const r = Math.hypot(dx, dy);

    if (r < sp.eyeRadius) {
      return {
        mode: 'eye',
        turn: 'eye',
        theta: 0,
        xOffset: Math.round(x - sp.cx),
        yOffset: Math.round(y - sp.cy),
        radialFromRidge: 0,
      };
    }

    let baseAngle = Math.atan2(dy, dx);
    if (baseAngle < 0) baseAngle += 2 * Math.PI;

    let bestTheta = sp.thetaStart;
    let bestDiff = Infinity;
    for (let k = 0; k <= 4; k++) {
      const candidate = baseAngle + k * 2 * Math.PI;
      if (candidate < sp.thetaStart - 0.3 || candidate > sp.thetaEnd + 1.0) continue;
      const rRidge = sp.r0 + b * candidate;
      const diff = r - rRidge;
      if (diff >= -22 && diff < sp.turnSpacing - 12) {
        if (Math.abs(diff - sp.turnSpacing / 2) < bestDiff) {
          bestDiff = Math.abs(diff - sp.turnSpacing / 2);
          bestTheta = candidate;
        }
      }
    }

    const rRidge = sp.r0 + b * bestTheta;
    const radialFromRidge = Math.round(r - rRidge);
    const isRidge = Math.abs(radialFromRidge) < 20 || Math.abs(radialFromRidge - sp.turnSpacing) < 20;
    const mode = bestTheta > 19.1 ? 'mouth' : isRidge ? 'ridge' : 'valley';

    let turn = 'heartland';
    if (bestTheta >= 19.1) turn = 'outer-beyond';
    else if (bestTheta >= 13.4) turn = 'third-arm';
    else if (bestTheta >= 8.9) turn = 'second-arm';
    else if (bestTheta >= 3.0) turn = 'first-arm';

    const offset = mode === 'valley' ? Math.round(radialFromRidge - sp.turnSpacing / 2) : radialFromRidge;

    return {
      mode,
      turn,
      theta: Math.round(bestTheta * 100) / 100,
      offset,
      radialFromRidge,
    };
  }

  /**
   * Build an SVG path string along the spiral between two angles.
   */
  function buildSpiralPath(thetaA, thetaB, radialDeltaFn = () => 0, step = 0.08) {
    const pts = [];
    for (let t = thetaA; t <= thetaB; t += step) {
      pts.push(getSpiralPoint(t, radialDeltaFn(t)));
    }
    pts.push(getSpiralPoint(thetaB, radialDeltaFn(thetaB)));
    return pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
  }

  /**
   * Build a closed ribbon polygon path along a spiral corridor segment (for territory bands).
   */
  function buildSpiralRibbon(thetaA, thetaB, innerDelta, outerDelta, step = 0.1) {
    const outerPts = [];
    const innerPts = [];
    for (let t = thetaA; t <= thetaB; t += step) {
      outerPts.push(getSpiralPoint(t, outerDelta));
      innerPts.push(getSpiralPoint(t, innerDelta));
    }
    outerPts.push(getSpiralPoint(thetaB, outerDelta));
    innerPts.push(getSpiralPoint(thetaB, innerDelta));
    const all = [...outerPts, ...innerPts.reverse()];
    return all.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ') + ' Z';
  }

  /**
   * Generate deterministic mountain peaks along the coiled spine, dipping slightly near Shadowcliff's approach.
   */
  function generateMountains() {
    const rng = mulberry32(421973);
    const peaks = [];
    const approachAngles = [5.95, 7.35];

    const stepBase = 0.24;
    for (let t = sp.thetaStart; t <= sp.thetaEnd; t += stepBase) {
      const jitterT = t + (rng() - 0.5) * 0.06;
      const distToPass = Math.min(...approachAngles.map((pa) => Math.abs(jitterT - pa)));
      const passFactor = distToPass < 0.2 ? 0.58 : distToPass < 0.36 ? 0.8 : 1.0;

      const centerJitter = (rng() - 0.5) * 14;
      const p = getSpiralPoint(jitterT, centerJitter);
      const tNorm = (jitterT - sp.thetaStart) / (sp.thetaEnd - sp.thetaStart);
      const height = (20 + rng() * 17 + (1 - tNorm) * 8) * passFactor;
      const halfW = (17 + rng() * 13) * (0.72 + 0.28 * passFactor);

      peaks.push({
        x: p.x,
        y: p.y,
        height,
        halfW,
        snow: height > 26 && tNorm < 0.72,
        skew: (rng() - 0.5) * 6,
      });

      if (rng() > 0.38 && distToPass > 0.24) {
        const side = rng() > 0.5 ? 1 : -1;
        const shoulder = getSpiralPoint(jitterT + (rng() - 0.5) * 0.08, side * (16 + rng() * 12));
        peaks.push({
          x: shoulder.x,
          y: shoulder.y,
          height: (12 + rng() * 11) * passFactor,
          halfW: 12 + rng() * 9,
          snow: false,
          skew: (rng() - 0.5) * 5,
        });
      }
    }

    peaks.sort((a, bPeak) => a.y - bPeak.y);
    return peaks;
  }

  /**
   * Generate lush forest canopies representing the Elder Wood across the First Arm plus light Heartland groves.
   */
  function generateForests() {
    const rng = mulberry32(99123);
    const trees = [];
    const zones = [
      // Light Heartland woods between the Eye road and Ashenburg
      { t0: 1.5, t1: 2.05, off: 48, count: 10 },
      // Dense Elder Wood stretching from north of Ashenburg past Mount Umbra to Lakeshore
      { t0: 2.7, t1: 3.35, off: 54, count: 14 },
      { t0: 3.9, t1: 6.2, off: 52, count: 38 },
      { t0: 6.9, t1: 7.9, off: 62, count: 18 },
      // Scattered Second & Third Arm wilderness groves
      { t0: 10.6, t1: 11.7, off: 50, count: 12 },
      { t0: 15.2, t1: 16.4, off: 52, count: 12 },
    ];
    for (const z of zones) {
      for (let i = 0; i < z.count; i++) {
        const t = z.t0 + rng() * (z.t1 - z.t0);
        const off = z.off + (rng() - 0.5) * 24;
        const p = getSpiralPoint(t, off);
        trees.push({ x: p.x, y: p.y, r: 4.2 + rng() * 4.2 });
      }
    }
    return trees;
  }

  /**
   * Generate streams winding through the Elder Wood into Mirror Lake and onward through the outer Arms.
   */
  function generateRiverPath(locationsById) {
    const lakePt = locationsById?.get('mirror-lake')?.pos || getSpiralPoint(8.15, sp.turnSpacing / 2 + 8);
    const upperPts = [];
    for (let t = 4.6; t <= 8.15; t += 0.14) {
      const meander = Math.sin(t * 3.1) * 7 + 8;
      upperPts.push(getSpiralPoint(t, sp.turnSpacing / 2 + meander));
    }
    const lowerPts = [];
    for (let t = 8.2; t <= 19.65; t += 0.14) {
      const meander = Math.sin(t * 2.8) * 8 + Math.cos(t * 1.3) * 5;
      lowerPts.push(getSpiralPoint(t, sp.turnSpacing / 2 + meander));
    }
    const endPt = lowerPts[lowerPts.length - 1];
    const main = [
      upperPts.map((p, i) => `${i === 0 ? 'M' : 'L'} ${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' '),
      `L ${lakePt.x.toFixed(1)},${lakePt.y.toFixed(1)}`,
      ...lowerPts.map((p) => `L ${p.x.toFixed(1)},${p.y.toFixed(1)}`),
      `Q ${(endPt.x + 88).toFixed(1)},${(endPt.y - 12).toFixed(1)} ${(endPt.x + 195).toFixed(1)},${(endPt.y - 34).toFixed(1)}`,
    ].join(' ');

    const branchA = `M ${(endPt.x + 76).toFixed(1)},${(endPt.y - 10).toFixed(1)} Q ${(endPt.x + 140).toFixed(1)},${(endPt.y + 18).toFixed(1)} ${(endPt.x + 218).toFixed(1)},${(endPt.y + 40).toFixed(1)}`;
    const branchB = `M ${(endPt.x + 105).toFixed(1)},${(endPt.y - 16).toFixed(1)} Q ${(endPt.x + 162).toFixed(1)},${(endPt.y - 50).toFixed(1)} ${(endPt.x + 206).toFixed(1)},${(endPt.y - 90).toFixed(1)}`;

    return { main, branchA, branchB };
  }

  /**
   * Generate the King's Road running from The Eye through Ashenburg and the Arms,
   * plus the mountain trail climbing from the Elder Wood up to Shadowcliff Castle on Mount Umbra.
   */
  function generateRoadPaths(locationsById) {
    const eyePt = locationsById.get('the-eye')?.pos || { x: sp.cx, y: sp.cy };
    const pStart = getSpiralPoint(1.18, 28);
    const roadPts = [];
    for (let t = 1.45; t <= 19.7; t += 0.16) {
      const meander = Math.sin(t * 2.7 + 0.8) * 8 - 8;
      roadPts.push(getSpiralPoint(t, sp.turnSpacing / 2 + meander));
    }
    const endPt = roadPts[roadPts.length - 1];
    const kingsRoad = [
      `M ${eyePt.x.toFixed(1)},${eyePt.y.toFixed(1)}`,
      `Q ${(sp.cx + 12).toFixed(1)},${(sp.cy + 42).toFixed(1)} ${pStart.x.toFixed(1)},${pStart.y.toFixed(1)}`,
      ...roadPts.map((p) => `L ${p.x.toFixed(1)},${p.y.toFixed(1)}`),
      `L ${(endPt.x + 88).toFixed(1)},${(endPt.y + 22).toFixed(1)}`,
    ].join(' ');

    const makeTrail = (idA, idB, idC) => {
      const a = locationsById.get(idA)?.pos;
      const mid = locationsById.get(idB)?.pos;
      const c = idC ? locationsById.get(idC)?.pos : null;
      if (!a || !mid) return null;
      return c
        ? `M ${a.x.toFixed(1)},${a.y.toFixed(1)} Q ${mid.x.toFixed(1)},${mid.y.toFixed(1)} ${c.x.toFixed(1)},${c.y.toFixed(1)}`
        : `M ${a.x.toFixed(1)},${a.y.toFixed(1)} L ${mid.x.toFixed(1)},${mid.y.toFixed(1)}`;
    };

    const passes = [
      { id: 'trail-shadowcliff', d: makeTrail('elder-wood', 'mount-umbra', 'shadowcliff-castle'), label: 'Mount Umbra Ascent' },
      { id: 'trail-lakeshore', d: makeTrail('shadowcliff-castle', 'lakeshore'), label: 'Downhill Path' },
    ].filter((p) => p.d);

    return { kingsRoad, passes };
  }

  function getEffectiveTheta(loc) {
    if (loc.spiral?.mode === 'eye') return 0.9;
    if (loc.spiral?.mode === 'ridge') return loc.spiral.theta;
    if (typeof loc.spiral?.theta === 'number') return loc.spiral.theta;
    return 19.8;
  }

  function computeSpiralArcPx(thetaA, thetaB) {
    const start = Math.min(thetaA, thetaB);
    const end = Math.max(thetaA, thetaB);
    const step = 0.08;
    let total = 0;
    let prev = getSpiralPoint(start, sp.turnSpacing / 2);
    for (let t = start + step; t <= end; t += step) {
      const cur = getSpiralPoint(t, sp.turnSpacing / 2);
      total += Math.hypot(cur.x - prev.x, cur.y - prev.y);
      prev = cur;
    }
    const last = getSpiralPoint(end, sp.turnSpacing / 2);
    total += Math.hypot(last.x - prev.x, last.y - prev.y);
    return total;
  }

  /**
   * Compute distance comparison between two locations (Crow-flies vs King's Road vs Mountain Cut).
   */
  function computeRouteDistance(locA, locB) {
    const lpp = sp.leaguesPerPx;
    const directPx = Math.hypot(locB.pos.x - locA.pos.x, locB.pos.y - locA.pos.y);
    const directLeagues = Math.max(1, Math.round(directPx * lpp));

    const tA = getEffectiveTheta(locA);
    const tB = getEffectiveTheta(locB);
    const turnDelta = Math.abs(tB - tA);

    let roadPx = directPx;
    if (turnDelta > 0.7 && !(locA.turn === 'eye' && locB.turn === 'eye')) {
      roadPx = computeSpiralArcPx(tA, tB) * 1.06;
    }
    const roadLeagues = Math.max(directLeagues, Math.round(roadPx * lpp));

    const sameRing = locA.turn === locB.turn;
    const shortcutLeagues = sameRing
      ? roadLeagues
      : Math.max(directLeagues + 4, Math.round(roadLeagues * 0.58));

    return {
      directLeagues,
      roadLeagues,
      shortcutLeagues,
      sameRing,
      usesShortcut: !sameRing && roadLeagues - shortcutLeagues >= 6,
      travelTimes: config.travelModes.map((m) => ({
        ...m,
        roadDays: (roadLeagues / m.leaguesPerDay).toFixed(1),
        shortcutDays: (shortcutLeagues / m.leaguesPerDay).toFixed(1),
        directDays: (directLeagues / m.leaguesPerDay).toFixed(1),
      })),
    };
  }

  function measureSegment(pA, pB) {
    const px = Math.hypot(pB.x - pA.x, pB.y - pA.y);
    const leagues = px * sp.leaguesPerPx;
    return {
      px: Math.round(px),
      leagues: Math.round(leagues * 10) / 10,
      footDays: (leagues / 7).toFixed(1),
      horseDays: (leagues / 15).toFixed(1),
    };
  }

  return {
    getSpiralPoint,
    resolveLocationPoint,
    inverseSpiral,
    buildSpiralPath,
    buildSpiralRibbon,
    generateMountains,
    generateForests,
    generateRiverPath,
    generateRoadPaths,
    computeRouteDistance,
    measureSegment,
  };
}

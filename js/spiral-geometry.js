/**
 * Spiral Kingdom Cartographic Geometry Engine
 * Deterministic Archimedean spiral math, terrain generation, and route estimation.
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
   * Invert an SVG (x, y) coordinate back to approximate spiral parameters for the Author's Tool.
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

    // Pick turn integer k whose ridge radius is closest (below or at) r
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

    let turn = 'first-coil';
    if (bestTheta >= 19.1) turn = 'outer-rim';
    else if (bestTheta >= 13.4) turn = 'third-coil';
    else if (bestTheta >= 7.1) turn = 'second-coil';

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
   * Build an SVG path string along the spiral between two angles with optional wobble.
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
   * Generate deterministic mountain peaks along the coiled spine, avoiding narrow pass gaps visually.
   */
  function generateMountains() {
    const rng = mulberry32(421973);
    const peaks = [];
    // Approximate gaps where passes carve through the ridge (slightly smaller foothills there)
    const passAngles = [7.15, 13.45];

    const stepBase = 0.24;
    for (let t = sp.thetaStart; t <= sp.thetaEnd; t += stepBase) {
      const jitterT = t + (rng() - 0.5) * 0.06;
      const distToPass = Math.min(...passAngles.map((pa) => Math.abs(jitterT - pa)));
      const passFactor = distToPass < 0.22 ? 0.42 : distToPass < 0.42 ? 0.72 : 1.0;

      // Primary ridge peak
      const centerJitter = (rng() - 0.5) * 14;
      const p = getSpiralPoint(jitterT, centerJitter);
      const tNorm = (jitterT - sp.thetaStart) / (sp.thetaEnd - sp.thetaStart);
      const height = (20 + rng() * 17 + (1 - tNorm) * 8) * passFactor;
      const halfW = (17 + rng() * 13) * (0.7 + 0.3 * passFactor);

      peaks.push({
        x: p.x,
        y: p.y,
        height,
        halfW,
        snow: height > 26 && tNorm < 0.72,
        skew: (rng() - 0.5) * 6,
      });

      // Occasional secondary shoulder peak flanking the ridge
      if (rng() > 0.38 && distToPass > 0.26) {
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

    // Sort back-to-front by Y so southern mountains cleanly overlap northern bases
    peaks.sort((a, bPeak) => a.y - bPeak.y);
    return peaks;
  }

  /**
   * Generate subtle valley forest clusters nestled safely away from the mountain ridges.
   */
  function generateForests() {
    const rng = mulberry32(99123);
    const trees = [];
    const zones = [
      { t0: 1.5, t1: 3.1, off: 44, count: 18 },
      { t0: 3.3, t1: 4.9, off: 64, count: 15 },
      { t0: 5.3, t1: 6.4, off: 50, count: 11 },
      { t0: 9.0, t1: 10.0, off: 52, count: 14 },
      { t0: 11.1, t1: 12.7, off: 42, count: 16 },
      { t0: 14.9, t1: 15.7, off: 64, count: 10 },
      { t0: 17.8, t1: 18.9, off: 72, count: 10 },
    ];
    for (const z of zones) {
      for (let i = 0; i < z.count; i++) {
        const t = z.t0 + rng() * (z.t1 - z.t0);
        const off = z.off + (rng() - 0.5) * 20;
        const p = getSpiralPoint(t, off);
        trees.push({ x: p.x, y: p.y, r: 4.2 + rng() * 3.8 });
      }
    }
    return trees;
  }

  /**
   * Generate the Winding Silver river path from Mirror Tarn out through the Mouth into a delta.
   */
  function generateRiverPath() {
    const eyeStart = `M ${(sp.cx + 34).toFixed(1)},${(sp.cy + 24).toFixed(1)}`;
    // Slip through the inner gap south-east of the Eye (thetaStart = 0.9) into First Valley
    const p1 = getSpiralPoint(1.12, 16);
    const p2 = getSpiralPoint(1.32, 34);
    const spiralPts = [];
    for (let t = 1.48; t <= 19.6; t += 0.14) {
      const meander = Math.sin(t * 2.9) * 8 + Math.cos(t * 1.4) * 5;
      spiralPts.push(getSpiralPoint(t, sp.turnSpacing / 2 + meander));
    }
    const endPt = spiralPts[spiralPts.length - 1];
    // Delta flare out east beyond Helixgate
    const out1 = { x: endPt.x + 88, y: endPt.y - 12 };
    const out2 = { x: endPt.x + 210, y: endPt.y - 38 };
    const main = [
      eyeStart,
      `Q ${(p1.x - 16).toFixed(1)},${(p1.y - 6).toFixed(1)} ${p1.x.toFixed(1)},${p1.y.toFixed(1)}`,
      `L ${p2.x.toFixed(1)},${p2.y.toFixed(1)}`,
      ...spiralPts.map((p) => `L ${p.x.toFixed(1)},${p.y.toFixed(1)}`),
      `Q ${out1.x.toFixed(1)},${out1.y.toFixed(1)} ${out2.x.toFixed(1)},${out2.y.toFixed(1)}`,
    ].join(' ');

    const branchA = `M ${(endPt.x + 76).toFixed(1)},${(endPt.y - 10).toFixed(1)} Q ${(endPt.x + 145).toFixed(1)},${(endPt.y + 18).toFixed(1)} ${(endPt.x + 230).toFixed(1)},${(endPt.y + 42).toFixed(1)}`;
    const branchB = `M ${(endPt.x + 110).toFixed(1)},${(endPt.y - 18).toFixed(1)} Q ${(endPt.x + 168).toFixed(1)},${(endPt.y - 54).toFixed(1)} ${(endPt.x + 212).toFixed(1)},${(endPt.y - 98).toFixed(1)}`;

    return { main, branchA, branchB };
  }

  /**
   * Generate the Grand Coilway Road tracing gently along the valleys, plus High Pass cross-cuts.
   */
  function generateRoadPaths(locationsById) {
    const eyePt = locationsById.get('aurelia')?.pos || { x: sp.cx - 20, y: sp.cy - 10 };
    const pStart = getSpiralPoint(1.18, 28);
    const roadPts = [];
    for (let t = 1.45; t <= 19.8; t += 0.16) {
      const meander = Math.sin(t * 2.9 + 0.9) * 10 - 9;
      roadPts.push(getSpiralPoint(t, sp.turnSpacing / 2 + meander));
    }
    const endPt = roadPts[roadPts.length - 1];
    const coilway = [
      `M ${eyePt.x.toFixed(1)},${eyePt.y.toFixed(1)}`,
      `Q ${(sp.cx + 10).toFixed(1)},${(sp.cy + 46).toFixed(1)} ${pStart.x.toFixed(1)},${pStart.y.toFixed(1)}`,
      ...roadPts.map((p) => `L ${p.x.toFixed(1)},${p.y.toFixed(1)}`),
      `L ${(endPt.x + 95).toFixed(1)},${(endPt.y + 24).toFixed(1)}`,
    ].join(' ');

    // Cross-ridge High Pass shortcuts
    const makePassLine = (idA, idPass, idB) => {
      const a = locationsById.get(idA)?.pos;
      const mid = locationsById.get(idPass)?.pos;
      const bLoc = locationsById.get(idB)?.pos;
      if (!a || !mid || !bLoc) return null;
      return `M ${a.x.toFixed(1)},${a.y.toFixed(1)} Q ${mid.x.toFixed(1)},${mid.y.toFixed(1)} ${bLoc.x.toFixed(1)},${bLoc.y.toFixed(1)}`;
    };

    const passes = [
      { id: 'pass-cinderstep', d: makePassLine('saffron-terraces', 'cinderstep', 'ochrehold'), label: 'Cinderstep Pass' },
      { id: 'pass-bore', d: makePassLine('mistmere-abbey', 'whispering-bore', 'siltport'), label: 'Whispering Bore' },
    ].filter((p) => p.d);

    return { coilway, passes };
  }

  /**
   * Approximate arc length along the spiral valley between two effective angles.
   */
  function getEffectiveTheta(loc) {
    if (loc.spiral?.mode === 'eye') return 0.9;
    if (loc.spiral?.mode === 'ridge') return loc.spiral.theta;
    return loc.spiral?.theta ?? 1.0;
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
   * Compute realistic distance comparison between two locations (Crow-flies vs Coilway vs Pass Shortcut).
   */
  function computeRouteDistance(locA, locB) {
    const lpp = sp.leaguesPerPx;
    const directPx = Math.hypot(locB.pos.x - locA.pos.x, locB.pos.y - locA.pos.y);
    const directLeagues = Math.max(1, Math.round(directPx * lpp));

    const tA = getEffectiveTheta(locA);
    const tB = getEffectiveTheta(locB);
    const turnDelta = Math.abs(tB - tA);

    // Following the winding Coilway valley
    let coilPx = directPx;
    if (turnDelta > 0.7 && !(locA.turn === 'eye' && locB.turn === 'eye')) {
      coilPx = computeSpiralArcPx(tA, tB) * 1.06;
    }
    const coilLeagues = Math.max(directLeagues, Math.round(coilPx * lpp));

    // Shortcut using mountain passes (if crossing between coils, cut ~36–48% of distance)
    const sameCoil = locA.turn === locB.turn;
    const passLeagues = sameCoil
      ? coilLeagues
      : Math.max(directLeagues + 4, Math.round(coilLeagues * 0.58));

    return {
      directLeagues,
      coilLeagues,
      passLeagues,
      coilPx,
      sameCoil,
      usesPass: !sameCoil && coilLeagues - passLeagues >= 6,
      travelTimes: config.travelModes.map((m) => ({
        ...m,
        coilDays: (coilLeagues / m.leaguesPerDay).toFixed(1),
        passDays: (passLeagues / m.leaguesPerDay).toFixed(1),
      })),
    };
  }

  /**
   * Compute straight-line distance in Leagues between two raw SVG points (for interactive Measure tool).
   */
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

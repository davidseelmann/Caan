/**
 * Interactive Spiral Kingdom Atlas View
 * Renders the layered SVG fantasy map with pan/zoom, smooth flyTo, layer toggles,
 * distance measuring tool, coordinate pin inspector, and slide-over Location Dossier.
 */
import { escapeHtml } from './data-store.js';
import { renderHeraldryShield } from './heraldry.js';

function renderMarkerGlyph(type, size) {
  switch (type) {
    case 'capital':
      return `
        <circle class="marker-ring" r="${size + 5}" fill="var(--gold)" fill-opacity="0.22" stroke="var(--gold)" stroke-width="1.6"/>
        <polygon points="0,${-size} ${size * 0.35},${-size * 0.35} ${size},0 ${size * 0.35},${size * 0.35} 0,${size} ${-size * 0.35},${size * 0.35} ${-size},0 ${-size * 0.35},${-size * 0.35}"
          fill="var(--gold)" stroke="var(--ink)" stroke-width="1.6" stroke-linejoin="round"/>
        <circle r="3" fill="var(--map-label-halo)"/>`;
    case 'city':
      return `
        <circle class="marker-ring" r="${size + 3}" fill="var(--crimson)" fill-opacity="0.16" stroke="none"/>
        <circle r="${size}" fill="var(--crimson)" stroke="var(--map-label-halo)" stroke-width="2.2"/>
        <circle r="${size}" fill="none" stroke="var(--ink)" stroke-width="1.3"/>
        <circle r="2.6" fill="var(--map-label-halo)"/>`;
    case 'fortress':
      return `
        <rect class="marker-ring" x="${-size - 3}" y="${-size - 3}" width="${(size + 3) * 2}" height="${(size + 3) * 2}" rx="3" fill="#384654" fill-opacity="0.16"/>
        <rect x="${-size + 1}" y="${-size + 1}" width="${(size - 1) * 2}" height="${(size - 1) * 2}" rx="1.5" fill="#384654" stroke="var(--map-label-halo)" stroke-width="2"/>
        <rect x="${-size + 1}" y="${-size + 1}" width="${(size - 1) * 2}" height="${(size - 1) * 2}" rx="1.5" fill="none" stroke="var(--ink)" stroke-width="1.2"/>`;
    case 'pass':
      return `
        <g transform="rotate(45)">
          <rect class="marker-ring" x="${-size}" y="${-size}" width="${size * 2}" height="${size * 2}" rx="1.5" fill="var(--crimson)" stroke="var(--map-label-halo)" stroke-width="2"/>
          <rect x="${-size}" y="${-size}" width="${size * 2}" height="${size * 2}" rx="1.5" fill="none" stroke="var(--ink)" stroke-width="1.2"/>
        </g>`;
    case 'ruin':
      return `
        <polygon class="marker-ring" points="0,${-size} ${size},${size * 0.85} ${-size},${size * 0.85}" fill="var(--ink-faint)" stroke="var(--map-label-halo)" stroke-width="2"/>
        <polygon points="0,${-size} ${size},${size * 0.85} ${-size},${size * 0.85}" fill="none" stroke="var(--ink)" stroke-width="1.2"/>`;
    case 'landmark':
      return `
        <circle class="marker-ring" r="${size + 3}" fill="var(--teal)" fill-opacity="0.16"/>
        <circle r="${size}" fill="var(--teal)" stroke="var(--map-label-halo)" stroke-width="2"/>
        <circle r="${size}" fill="none" stroke="var(--ink)" stroke-width="1.2"/>`;
    case 'town':
    default:
      return `
        <circle class="marker-ring" r="${size + 3}" fill="var(--moss)" fill-opacity="0.15"/>
        <circle r="${size}" fill="var(--moss)" stroke="var(--map-label-halo)" stroke-width="1.9"/>
        <circle r="${size}" fill="none" stroke="var(--ink)" stroke-width="1.1"/>`;
  }
}

function buildCompassRose(x, y) {
  return `
    <g transform="translate(${x}, ${y})" opacity="0.82" pointer-events="none">
      <circle r="44" fill="var(--map-bg)" fill-opacity="0.65" stroke="var(--border-strong)" stroke-width="1.2"/>
      <circle r="38" fill="none" stroke="var(--gold)" stroke-width="0.9" stroke-dasharray="3 3"/>
      <g>
        <polygon points="0,-34 6,0 0,-6" fill="var(--crimson)"/>
        <polygon points="0,-34 -6,0 0,-6" fill="var(--ink)"/>
        <polygon points="0,34 6,0 0,6" fill="var(--ink-muted)"/>
        <polygon points="0,34 -6,0 0,6" fill="var(--map-label-halo)" stroke="var(--ink)" stroke-width="0.8"/>
        <polygon points="34,0 0,6 6,0" fill="var(--ink-muted)"/>
        <polygon points="34,0 0,-6 6,0" fill="var(--map-label-halo)" stroke="var(--ink)" stroke-width="0.8"/>
        <polygon points="-34,0 0,6 -6,0" fill="var(--ink-muted)"/>
        <polygon points="-34,0 0,-6 -6,0" fill="var(--map-label-halo)" stroke="var(--ink)" stroke-width="0.8"/>
      </g>
      <circle r="3.4" fill="var(--gold)" stroke="var(--ink)" stroke-width="1"/>
      <text y="-49" text-anchor="middle" font-family="var(--font-display)" font-size="13" font-weight="700" fill="var(--ink)">N</text>
      <text y="59" text-anchor="middle" font-family="var(--font-display)" font-size="10.5" fill="var(--ink-muted)">S</text>
      <text x="53" y="4" text-anchor="middle" font-family="var(--font-display)" font-size="10.5" fill="var(--ink-muted)">E</text>
      <text x="-53" y="4" text-anchor="middle" font-family="var(--font-display)" font-size="10.5" fill="var(--ink-muted)">W</text>
    </g>`;
}

function buildScaleBar(x, y, leaguesPerPx) {
  const leagues = 25;
  const px = Math.round(leagues / leaguesPerPx);
  const seg = px / 5;
  let bars = '';
  for (let i = 0; i < 5; i++) {
    bars += `<rect x="${(i * seg).toFixed(1)}" y="0" width="${seg.toFixed(1)}" height="6" fill="${i % 2 === 0 ? 'var(--ink)' : 'var(--map-label-halo)'}" stroke="var(--ink)" stroke-width="0.9"/>`;
  }
  return `
    <g transform="translate(${x}, ${y})" pointer-events="none" opacity="0.84">
      <text x="${px / 2}" y="-7" text-anchor="middle" font-family="var(--font-mono)" font-size="9.5" letter-spacing="0.1em" fill="var(--ink-soft)">SCALE · ${leagues} LEAGUES</text>
      ${bars}
      <text x="0" y="18" text-anchor="middle" font-family="var(--font-mono)" font-size="8.5" fill="var(--ink-muted)">0</text>
      <text x="${px / 2}" y="18" text-anchor="middle" font-family="var(--font-mono)" font-size="8.5" fill="var(--ink-muted)">12.5</text>
      <text x="${px}" y="18" text-anchor="middle" font-family="var(--font-mono)" font-size="8.5" fill="var(--ink-muted)">${leagues}</text>
    </g>`;
}

export function mountMapView(container, store, options = {}) {
  const { config, spiral, locations, lineages, people, events, items } = store;
  const { width: W, height: H } = config.viewBox;
  const sp = config.spiral;

  const layers = {
    biomes: true,
    territories: false,
    rivers: true,
    roads: true,
    mountains: true,
    labels: true,
  };

  let activeTurnFilter = 'all';
  let activeTool = null; // null | 'measure' | 'pin'
  let measurePts = [];
  let pinResult = null;
  let selectedId = options.focusId || null;
  let maxArc = options.maxArc ?? 99;

  // ViewBox pan/zoom state
  let vb = { x: 0, y: 0, w: W, h: H };
  let isDragging = false;
  let dragStart = null;
  let didDrag = false;
  let rafId = null;

  const locsById = new Map(locations.map((l) => [l.id, l]));
  const peaks = spiral.generateMountains();
  const forests = spiral.generateForests();
  const river = spiral.generateRiverPath(locsById);
  const roads = spiral.generateRoadPaths(locsById);

  // Build mountain peaks SVG markup
  const mountainSvg = peaks
    .map((pk) => {
      const topX = pk.x + pk.skew;
      const topY = pk.y - pk.height;
      const leftX = pk.x - pk.halfW;
      const rightX = pk.x + pk.halfW;
      const baseY = pk.y + pk.height * 0.28;
      const ridgeMidX = pk.x + pk.skew * 0.4;
      const ridgeMidY = pk.y + pk.height * 0.22;
      const snowMarkup = pk.snow
        ? `<polygon points="${topX.toFixed(1)},${topY.toFixed(1)} ${(topX - pk.halfW * 0.36).toFixed(1)},${(topY + pk.height * 0.38).toFixed(1)} ${(ridgeMidX - 1).toFixed(1)},${(topY + pk.height * 0.34).toFixed(1)} ${(topX + pk.halfW * 0.34).toFixed(1)},${(topY + pk.height * 0.38).toFixed(1)}" fill="var(--map-peak-snow)" opacity="0.9"/>`
        : '';
      return `
        <g>
          <polygon points="${leftX.toFixed(1)},${baseY.toFixed(1)} ${topX.toFixed(1)},${topY.toFixed(1)} ${ridgeMidX.toFixed(1)},${ridgeMidY.toFixed(1)}" fill="var(--map-peak-light)"/>
          <polygon points="${ridgeMidX.toFixed(1)},${ridgeMidY.toFixed(1)} ${topX.toFixed(1)},${topY.toFixed(1)} ${rightX.toFixed(1)},${baseY.toFixed(1)}" fill="var(--map-peak-shade)"/>
          ${snowMarkup}
          <path d="M ${leftX.toFixed(1)},${baseY.toFixed(1)} L ${topX.toFixed(1)},${topY.toFixed(1)} L ${rightX.toFixed(1)},${baseY.toFixed(1)}" fill="none" stroke="var(--map-peak-ridge)" stroke-width="1.25" stroke-linejoin="round"/>
          <line x1="${topX.toFixed(1)}" y1="${topY.toFixed(1)}" x2="${ridgeMidX.toFixed(1)}" y2="${ridgeMidY.toFixed(1)}" stroke="var(--map-peak-ridge)" stroke-width="0.9" opacity="0.7"/>
        </g>`;
    })
    .join('');

  // Foothill base wash path following the coiled mountain spine
  const foothillSpine = spiral.buildSpiralPath(sp.thetaStart, sp.thetaEnd);
  const contourInner = spiral.buildSpiralPath(sp.thetaStart, 19.6, () => sp.turnSpacing * 0.32);
  const contourOuter = spiral.buildSpiralPath(sp.thetaStart, 19.6, () => sp.turnSpacing * 0.72);

  // Subtle forest canopy clusters
  const forestSvg = forests
    .map(
      (tr) =>
        `<circle cx="${tr.x.toFixed(1)}" cy="${tr.y.toFixed(1)}" r="${tr.r.toFixed(1)}" fill="var(--map-forest)" stroke="var(--map-forest-stroke)" stroke-width="0.65"/>`,
    )
    .join('');

  // Valley territory influence ribbons
  const territorySvg = lineages
    .map((lin) => {
      const color = lin.heraldry?.primary || '#9c6f23';
      const segs = (lin.territoryTurns || []).map((seg) => {
        if (seg.type === 'eye') {
          return `<ellipse cx="${sp.cx}" cy="${sp.cy}" rx="${(sp.eyeRadius * sp.scaleX).toFixed(1)}" ry="${(sp.eyeRadius * sp.scaleY).toFixed(1)}" fill="${color}" fill-opacity="0.22" stroke="${color}" stroke-opacity="0.55" stroke-width="1.5" stroke-dasharray="6 4"/>`;
        }
        const d = spiral.buildSpiralRibbon(seg.thetaStart, seg.thetaEnd, 20, sp.turnSpacing - 22);
        return `<path d="${d}" fill="${color}" fill-opacity="0.18" stroke="${color}" stroke-opacity="0.5" stroke-width="1.3" stroke-dasharray="6 4"/>`;
      });
      return `<g data-lineage="${lin.id}">${segs.join('')}</g>`;
    })
    .join('');

  // Curved valley region labels along <textPath> — keep bottom-half arcs upright
  const valleyDefs = config.valleyLabels
    .map((vl) => {
      const midTheta = (vl.thetaStart + vl.thetaEnd) / 2;
      const flip = Math.sin(midTheta) > 0.15;
      const pts = [];
      const start = flip ? vl.thetaEnd : vl.thetaStart;
      const end = flip ? vl.thetaStart : vl.thetaEnd;
      const step = flip ? -0.06 : 0.06;
      for (let t = start; flip ? t >= end : t <= end; t += step) {
        pts.push(spiral.getSpiralPoint(t, vl.offset));
      }
      pts.push(spiral.getSpiralPoint(end, vl.offset));
      const d = pts.map((p, i) => `${i === 0 ? 'M' : 'L'}${p.x.toFixed(1)},${p.y.toFixed(1)}`).join(' ');
      return `<path id="${vl.id}" d="${d}" fill="none"/>`;
    })
    .join('');
  const valleyText = config.valleyLabels
    .map(
      (vl) =>
        `<text class="map-valley-label"><textPath href="#${vl.id}" startOffset="50%" text-anchor="middle">${escapeHtml(vl.text)}</textPath></text>`,
    )
    .join('');

  // Label offsets tuned for all 16 canonical locations with zero overlap
  const labelOffsets = {
    'the-eye': { dx: 0, dy: -22, anchor: 'middle' },
    ashenburg: { dx: -16, dy: 16, anchor: 'end' },
    'watchtower-outcrop': { dx: -16, dy: -10, anchor: 'end' },
    'elder-wood': { dx: -14, dy: -14, anchor: 'end' },
    'mount-umbra': { dx: 14, dy: -14, anchor: 'start' },
    'shadowcliff-castle': { dx: 16, dy: 4, anchor: 'start' },
    lakeshore: { dx: 16, dy: 16, anchor: 'start' },
    'mirror-lake': { dx: -18, dy: 20, anchor: 'end' },
    wooltown: { dx: -16, dy: 15, anchor: 'end' },
    'second-arm-wilds': { dx: 16, dy: -12, anchor: 'start' },
    lodgetown: { dx: 16, dy: 15, anchor: 'start' },
    'third-arm-frontier': { dx: -16, dy: -12, anchor: 'end' },
    dreadthorn: { dx: 16, dy: -10, anchor: 'start' },
    'glass-wastes': { dx: 0, dy: -15, anchor: 'middle' },
    'bone-cathedral': { dx: 0, dy: -15, anchor: 'middle' },
    'celestial-falls': { dx: 0, dy: -15, anchor: 'middle' },
  };

  // Location markers
  const markersSvg = locations
    .map((loc) => {
      const meta = config.locationTypes[loc.type] || { size: 7 };
      const lo = labelOffsets[loc.id] || { dx: 0, dy: -16, anchor: 'middle' };
      return `
        <g class="map-marker type-${loc.type}" data-loc-id="${loc.id}" data-turn="${loc.turn}" data-arc="${loc.spoilerArc ?? 0}" transform="translate(${loc.pos.x}, ${loc.pos.y})">
          ${renderMarkerGlyph(loc.type, meta.size)}
          <text class="marker-label" x="${lo.dx}" y="${lo.dy}" text-anchor="${lo.anchor}">${escapeHtml(loc.name)}</text>
        </g>`;
    })
    .join('');

  // Mirror Lake polygon positioned beside Lakeshore
  const lakePt = locsById.get('mirror-lake')?.pos || { x: sp.cx, y: sp.cy + 260 };

  // Build HTML shell
  container.innerHTML = `
    <div class="map-workspace" id="map-workspace">
      <div class="map-hud-topleft" id="map-hud-topleft">
        <div class="map-turn-strip" role="group" aria-label="Filter by Spiral Turn">
          <button type="button" class="turn-chip active" data-turn-filter="all">All Coils</button>
          ${config.turns
            .map(
              (t) =>
                `<button type="button" class="turn-chip" data-turn-filter="${t.id}">${escapeHtml(t.shortName)}</button>`,
            )
            .join('')}
        </div>
      </div>

      <div class="map-toolbar" role="toolbar" aria-label="Map Controls">
        <div class="tool-group">
          <button type="button" class="map-tool-btn" id="map-zoom-in" title="Zoom In">+</button>
          <button type="button" class="map-tool-btn" id="map-zoom-out" title="Zoom Out">−</button>
          <button type="button" class="map-tool-btn" id="map-reset" title="Reset View">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M3 12a9 9 0 1 0 3-6.7L3 8"/><path d="M3 3v5h5"/></svg>
          </button>
          <button type="button" class="map-tool-btn" id="map-focus-eye" title="Center on The Eye">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="3"/></svg>
          </button>
        </div>

        <div class="tool-group">
          <button type="button" class="map-tool-btn" id="map-layers-btn" title="Toggle Map Layers & Legend">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><polygon points="12 2 2 7 12 12 22 7 12 2"/><polyline points="2 12 12 17 22 12"/><polyline points="2 17 12 22 22 17"/></svg>
          </button>
          <button type="button" class="map-tool-btn" id="map-measure-btn" title="Measure Distance Tool">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M21 6L6 21l-3-3L18 3l3 3z"/><path d="M7 14l2 2M10 11l2 2M13 8l2 2"/></svg>
          </button>
          <button type="button" class="map-tool-btn" id="map-pin-btn" title="Author Tool: Inspect Spiral Coordinates">
            <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M12 22s-7-6.5-7-12a7 7 0 0 1 14 0c0 5.5-7 12-7 12z"/><circle cx="12" cy="10" r="2.5"/></svg>
          </button>
        </div>
      </div>

      <div class="layers-popover" id="layers-popover">
        <h3>Cartographic Layers</h3>
        <label class="layer-toggle"><input type="checkbox" data-layer="mountains" checked /> Coiled Mountain Spine</label>
        <label class="layer-toggle"><input type="checkbox" data-layer="rivers" checked /> Rivers &amp; Mirror Lake</label>
        <label class="layer-toggle"><input type="checkbox" data-layer="roads" checked /> King's Road &amp; Mountain Paths</label>
        <label class="layer-toggle"><input type="checkbox" data-layer="biomes" checked /> Elder Wood &amp; Contours</label>
        <label class="layer-toggle"><input type="checkbox" data-layer="territories" /> Faction Territories</label>
        <label class="layer-toggle"><input type="checkbox" data-layer="labels" checked /> Arm &amp; Region Labels</label>
        <h3 class="layers-legend-heading">Marker Legend</h3>
        <div class="popover-legend" aria-label="Map Legend">
          <span class="legend-item"><i class="legend-dot capital"></i>Capital</span>
          <span class="legend-item"><i class="legend-dot city"></i>City</span>
          <span class="legend-item"><i class="legend-dot town"></i>Town</span>
          <span class="legend-item"><i class="legend-dot fortress"></i>Fortress</span>
          <span class="legend-item"><i class="legend-dot pass"></i>High Pass</span>
          <span class="legend-item"><i class="legend-dot ruin"></i>Ruin</span>
          <span class="legend-item"><i class="legend-dot landmark"></i>Landmark</span>
        </div>
      </div>

      <svg class="map-svg" id="map-svg" viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive atlas map of The Spiral">
        <defs>
          <radialGradient id="parchment-glow" cx="50%" cy="50%" r="62%">
            <stop offset="0%" stop-color="var(--map-eye-glow)" stop-opacity="0.96"/>
            <stop offset="48%" stop-color="var(--map-bg)" stop-opacity="1"/>
            <stop offset="100%" stop-color="var(--map-outer)" stop-opacity="1"/>
          </radialGradient>
          <radialGradient id="outer-sea-grad" cx="92%" cy="52%" r="28%">
            <stop offset="0%" stop-color="var(--map-river)" stop-opacity="0.28"/>
            <stop offset="100%" stop-color="var(--map-river)" stop-opacity="0"/>
          </radialGradient>
          <filter id="paper-grain" x="0%" y="0%" width="100%" height="100%">
            <feTurbulence type="fractalNoise" baseFrequency="0.65" numOctaves="3" seed="11" result="noise"/>
            <feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.34  0 0 0 0 0.21  0 0 0 0.055 0" in="noise" result="tint"/>
            <feBlend mode="multiply" in="SourceGraphic" in2="tint"/>
          </filter>
          ${valleyDefs}
        </defs>

        <!-- Layer 1: Parchment Base & Ornate Frame -->
        <rect x="0" y="0" width="${W}" height="${H}" fill="url(#parchment-glow)"/>
        <rect x="0" y="0" width="${W}" height="${H}" fill="url(#outer-sea-grad)"/>
        <rect x="0" y="0" width="${W}" height="${H}" fill="transparent" filter="url(#paper-grain)" opacity="0.7" pointer-events="none"/>

        <!-- Outer Cartographic Border -->
        <g pointer-events="none" opacity="0.58">
          <rect x="22" y="22" width="${W - 44}" height="${H - 44}" fill="none" stroke="var(--border-strong)" stroke-width="2"/>
          <rect x="30" y="30" width="${W - 60}" height="${H - 60}" fill="none" stroke="var(--gold)" stroke-width="1"/>
        </g>

        <!-- Delicate outer rhumblines -->
        <g pointer-events="none" opacity="0.14" stroke="var(--ink-muted)" stroke-width="0.8">
          <line x1="${sp.cx}" y1="30" x2="${sp.cx}" y2="${H - 30}"/>
          <line x1="30" y1="${sp.cy}" x2="${W - 30}" y2="${sp.cy}"/>
        </g>

        <!-- Layer 2: Elder Wood Biomes & Elevation Contours -->
        <g id="layer-biomes">
          <ellipse cx="${sp.cx}" cy="${sp.cy}" rx="${(sp.eyeRadius * sp.scaleX).toFixed(1)}" ry="${(sp.eyeRadius * sp.scaleY).toFixed(1)}" fill="var(--map-eye-glow)" opacity="0.85"/>
          <path d="${contourInner}" fill="none" stroke="var(--map-contour)" stroke-width="1.1" stroke-dasharray="4 5"/>
          <path d="${contourOuter}" fill="none" stroke="var(--map-contour)" stroke-width="1.1" stroke-dasharray="4 5"/>
          ${forestSvg}
        </g>

        <!-- Layer 3: Faction Territory Influence (toggleable) -->
        <g id="layer-territories" style="display:none">${territorySvg}</g>

        <!-- Layer 4: Streams & Mirror Lake -->
        <g id="layer-rivers">
          <path d="${river.main}" fill="none" stroke="var(--map-river-bank)" stroke-width="8.5" stroke-linecap="round" stroke-linejoin="round" opacity="0.34"/>
          <path d="${river.main}" fill="none" stroke="var(--map-river)" stroke-width="4.4" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="${river.branchA}" fill="none" stroke="var(--map-river)" stroke-width="2.6" stroke-linecap="round" opacity="0.82"/>
          <path d="${river.branchB}" fill="none" stroke="var(--map-river)" stroke-width="2.2" stroke-linecap="round" opacity="0.72"/>
          <!-- Mirror Lake beside Lakeshore -->
          <path d="M ${(lakePt.x - 28).toFixed(1)},${(lakePt.y - 4).toFixed(1)} C ${(lakePt.x - 24).toFixed(1)},${(lakePt.y - 22).toFixed(1)} ${(lakePt.x + 18).toFixed(1)},${(lakePt.y - 24).toFixed(1)} ${(lakePt.x + 30).toFixed(1)},${(lakePt.y - 2).toFixed(1)} C ${(lakePt.x + 34).toFixed(1)},${(lakePt.y + 15).toFixed(1)} ${(lakePt.x + 8).toFixed(1)},${(lakePt.y + 22).toFixed(1)} ${(lakePt.x - 16).toFixed(1)},${(lakePt.y + 17).toFixed(1)} Z"
            fill="var(--map-river)" stroke="var(--map-river-bank)" stroke-width="1.6" opacity="0.92"/>
        </g>

        <!-- Layer 5: King's Road & Mountain Approaches -->
        <g id="layer-roads">
          <path d="${roads.kingsRoad}" fill="none" stroke="var(--map-road)" stroke-width="2.1" stroke-dasharray="6 4" stroke-linecap="round" opacity="0.84"/>
          ${roads.passes
            .map(
              (p) =>
                `<path d="${p.d}" fill="none" stroke="var(--map-pass)" stroke-width="2.2" stroke-dasharray="4 3" stroke-linecap="round" opacity="0.9"/>`,
            )
            .join('')}
        </g>

        <!-- Layer 6: The Coiled Mountain Spine -->
        <g id="layer-mountains">
          <path d="${foothillSpine}" fill="none" stroke="var(--map-foothill)" stroke-width="46" stroke-linecap="round" stroke-linejoin="round"/>
          ${mountainSvg}
        </g>

        <!-- Layer 7: Curved Valley Labels, Compass Rose & Scale -->
        <g id="layer-labels">
          ${valleyText}
          <text x="${sp.cx + 662}" y="${sp.cy - 2}" font-family="var(--font-display)" font-size="12" letter-spacing="0.18em" fill="var(--map-valley-label)" text-anchor="middle" pointer-events="none">BEYOND</text>
          <text x="${sp.cx + 662}" y="${sp.cy + 14}" font-family="var(--font-display)" font-size="12" letter-spacing="0.18em" fill="var(--map-valley-label)" text-anchor="middle" pointer-events="none">THE SPIRAL</text>
        </g>

        ${buildCompassRose(1450, 1045)}
        ${buildScaleBar(1175, 1078, sp.leaguesPerPx)}

        <!-- Layer 8: Interactive Location Markers -->
        <g id="layer-markers">${markersSvg}</g>

        <!-- Layer 9: Tool Overlay (Measure / Pin Inspector) -->
        <g id="layer-tools" pointer-events="none"></g>
      </svg>

      <div class="tool-readout" id="tool-readout"></div>
      <div class="map-tooltip" id="map-tooltip" role="tooltip"></div>

      <aside class="dossier-panel" id="dossier-panel" aria-label="Location Dossier"></aside>
    </div>
  `;

  const svg = container.querySelector('#map-svg');
  const workspace = container.querySelector('#map-workspace');
  const tooltip = container.querySelector('#map-tooltip');
  const dossier = container.querySelector('#dossier-panel');
  const toolLayer = container.querySelector('#layer-tools');
  const toolReadout = container.querySelector('#tool-readout');
  const layersPopover = container.querySelector('#layers-popover');

  function applyViewBox() {
    svg.setAttribute('viewBox', `${vb.x.toFixed(1)} ${vb.y.toFixed(1)} ${vb.w.toFixed(1)} ${vb.h.toFixed(1)}`);
  }

  function animateViewBox(target, duration = 420) {
    if (rafId) cancelAnimationFrame(rafId);
    const start = { ...vb };
    const t0 = performance.now();
    const tick = (now) => {
      const p = Math.min(1, (now - t0) / duration);
      const ease = 1 - Math.pow(1 - p, 3);
      vb = {
        x: start.x + (target.x - start.x) * ease,
        y: start.y + (target.y - start.y) * ease,
        w: start.w + (target.w - start.w) * ease,
        h: start.h + (target.h - start.h) * ease,
      };
      applyViewBox();
      if (p < 1) rafId = requestAnimationFrame(tick);
      else rafId = null;
    };
    rafId = requestAnimationFrame(tick);
  }

  function clampVb() {
    vb.w = Math.max(320, Math.min(W * 1.15, vb.w));
    vb.h = (vb.w * H) / W;
    vb.x = Math.max(-W * 0.25, Math.min(W * 0.85, vb.x));
    vb.y = Math.max(-H * 0.25, Math.min(H * 0.85, vb.y));
  }

  function clientToSvg(clientX, clientY) {
    const pt = svg.createSVGPoint();
    pt.x = clientX;
    pt.y = clientY;
    const ctm = svg.getScreenCTM();
    if (!ctm) return { x: sp.cx, y: sp.cy };
    const transformed = pt.matrixTransform(ctm.inverse());
    return { x: transformed.x, y: transformed.y };
  }

  function zoomAt(factor, clientX, clientY) {
    const rect = svg.getBoundingClientRect();
    const cx = clientX ?? rect.left + rect.width / 2;
    const cy = clientY ?? rect.top + rect.height / 2;
    const anchor = clientToSvg(cx, cy);
    const newW = Math.max(320, Math.min(W * 1.15, vb.w * factor));
    const actualFactor = newW / vb.w;
    vb.x = anchor.x - (anchor.x - vb.x) * actualFactor;
    vb.y = anchor.y - (anchor.y - vb.y) * actualFactor;
    vb.w = newW;
    vb.h = (vb.w * H) / W;
    clampVb();
    applyViewBox();
  }

  function updateMarkerVisibility() {
    svg.querySelectorAll('.map-marker').forEach((el) => {
      const turn = el.getAttribute('data-turn');
      const arc = Number(el.getAttribute('data-arc') || 0);
      const id = el.getAttribute('data-loc-id');
      const allowedArc = arc <= maxArc;
      const matchesTurn = activeTurnFilter === 'all' || turn === activeTurnFilter;
      el.style.display = allowedArc ? '' : 'none';
      el.style.opacity = matchesTurn ? '1' : '0.26';
      el.classList.toggle('is-selected', id === selectedId);
    });
  }

  function renderToolOverlay() {
    if (activeTool === 'measure' && measurePts.length > 0) {
      let markup = '';
      for (const p of measurePts) {
        markup += `<circle cx="${p.x.toFixed(1)}" cy="${p.y.toFixed(1)}" r="6" fill="var(--crimson)" stroke="var(--map-label-halo)" stroke-width="2"/>`;
      }
      if (measurePts.length === 2) {
        const [a, b] = measurePts;
        const m = spiral.measureSegment(a, b);
        markup += `<line x1="${a.x.toFixed(1)}" y1="${a.y.toFixed(1)}" x2="${b.x.toFixed(1)}" y2="${b.y.toFixed(1)}" stroke="var(--crimson)" stroke-width="2.5" stroke-dasharray="6 4"/>`;
        toolReadout.innerHTML = `
          <div class="tool-readout-head">
            <span class="tool-readout-title">Crow-Flies Measurement</span>
            <button type="button" class="btn btn-sm" id="tool-clear-btn">Clear</button>
          </div>
          <div class="measure-stats">
            <div class="measure-stat"><strong>${m.leagues} lg</strong><span>Direct</span></div>
            <div class="measure-stat"><strong>${m.footDays} d</strong><span>On Foot</span></div>
            <div class="measure-stat"><strong>${m.horseDays} d</strong><span>Horseback</span></div>
          </div>
          <p style="margin:0.45rem 0 0;font-size:0.78rem;color:var(--ink-muted)">For valley road vs. High Pass shortcuts, use <a href="#/instruments">Author's Instruments</a>.</p>`;
      } else {
        toolReadout.innerHTML = `
          <div class="tool-readout-head">
            <span class="tool-readout-title">Measure Distance</span>
            <button type="button" class="btn btn-sm" id="tool-clear-btn">Clear</button>
          </div>
          <p style="margin:0;color:var(--ink-soft)">Click a second point anywhere on the spiral to measure.</p>`;
      }
      toolLayer.innerHTML = markup;
      toolReadout.classList.add('open');
      toolReadout.querySelector('#tool-clear-btn')?.addEventListener('click', () => {
        measurePts = [];
        renderToolOverlay();
      });
    } else if (activeTool === 'pin') {
      if (pinResult) {
        const { x, y, spCoords } = pinResult;
        const snippet = JSON.stringify(
          {
            turn: spCoords.turn,
            spiral:
              spCoords.mode === 'eye'
                ? { mode: 'eye', xOffset: spCoords.xOffset, yOffset: spCoords.yOffset }
                : { mode: spCoords.mode, theta: spCoords.theta, offset: spCoords.offset },
          },
          null,
          2,
        );
        toolLayer.innerHTML = `
          <g transform="translate(${x.toFixed(1)}, ${y.toFixed(1)})">
            <line x1="-14" y1="0" x2="14" y2="0" stroke="var(--crimson)" stroke-width="1.8"/>
            <line x1="0" y1="-14" x2="0" y2="14" stroke="var(--crimson)" stroke-width="1.8"/>
            <circle r="7" fill="none" stroke="var(--crimson)" stroke-width="2"/>
          </g>`;
        toolReadout.innerHTML = `
          <div class="tool-readout-head">
            <span class="tool-readout-title">Spiral Coordinate Pin</span>
            <button type="button" class="btn btn-sm" id="tool-copy-btn">Copy JSON</button>
          </div>
          <div style="font-family:var(--font-mono);font-size:0.72rem;color:var(--ink-muted)">
            Turn: <strong>${escapeHtml(spCoords.turn)}</strong> · Mode: <strong>${escapeHtml(spCoords.mode)}</strong> · SVG (${Math.round(x)}, ${Math.round(y)})
          </div>
          <pre>${escapeHtml(snippet)}</pre>`;
        toolReadout.querySelector('#tool-copy-btn')?.addEventListener('click', () => {
          navigator.clipboard?.writeText(snippet);
          options.onToast?.('Copied spiral coordinate JSON');
        });
      } else {
        toolLayer.innerHTML = '';
        toolReadout.innerHTML = `
          <div class="tool-readout-head">
            <span class="tool-readout-title">Author Tool: Pin Coordinates</span>
          </div>
          <p style="margin:0;color:var(--ink-soft)">Click anywhere inside a valley, the Eye, or a ridge to generate exact JSON placement for <code>locations.json</code>.</p>`;
      }
      toolReadout.classList.add('open');
    } else if (activeTool === 'measure') {
      toolLayer.innerHTML = '';
      toolReadout.innerHTML = `
        <div class="tool-readout-head">
          <span class="tool-readout-title">Measure Distance</span>
        </div>
        <p style="margin:0;color:var(--ink-soft)">Click any two points on the map to measure straight-line Leagues and travel days.</p>`;
      toolReadout.classList.add('open');
    } else {
      toolLayer.innerHTML = '';
      toolReadout.classList.remove('open');
    }
  }

  function openDossier(locId) {
    const loc = locsById.get(locId);
    if (!loc) return;
    tooltip.classList.remove('visible');
    selectedId = locId;
    updateMarkerVisibility();

    const turn = store.getEntity('turn', loc.turn);
    const typeMeta = config.locationTypes[loc.type] || { label: loc.type };
    const lineage = store.getEntity('lineage', loc.lineageId);
    const localPeople = people.filter((p) => p.locationId === loc.id && (p.spoilerArc ?? 0) <= maxArc);
    const localEvents = events.filter((e) => (e.locationIds || []).includes(loc.id) && (e.spoilerArc ?? 0) <= maxArc);
    const localItems = items.filter((it) => it.locationId === loc.id && (it.spoilerArc ?? 0) <= maxArc);

    const statusBadge =
      loc.status === 'canon'
        ? '<span class="badge badge-canon">Canon</span>'
        : loc.status === 'expanded'
          ? '<span class="badge badge-expanded">Expanded</span>'
          : '<span class="badge badge-placeholder">Placeholder</span>';

    dossier.innerHTML = `
      <div class="dossier-head">
        <button type="button" class="dossier-close" id="dossier-close-btn" aria-label="Close dossier">✕</button>
        <div class="dossier-kicker">
          <span class="badge badge-teal">${escapeHtml(typeMeta.label)}</span>
          <span class="badge">${escapeHtml(turn?.name || loc.turn)}</span>
          ${statusBadge}
        </div>
        <h2 class="dossier-title">${escapeHtml(loc.name)}</h2>
        ${loc.subtitle ? `<p class="dossier-sub">${escapeHtml(loc.subtitle)}</p>` : ''}
      </div>
      <div class="dossier-body">
        <p class="dossier-summary">${escapeHtml(loc.summary)}</p>

        <div class="dossier-meta-grid">
          <div class="dossier-meta-item">
            <label>Population</label>
            <strong>${escapeHtml(loc.population || 'Unknown')}</strong>
          </div>
          <div class="dossier-meta-item">
            <label>Coordinates</label>
            <strong>${loc.spiral?.mode === 'eye' ? 'The Eye' : `θ ${loc.spiral?.theta ?? '—'} · ${loc.spiral?.mode || ''}`}</strong>
          </div>
          <div class="dossier-meta-item">
            <label>Climate</label>
            <strong>${escapeHtml(loc.climate || 'Temperate')}</strong>
          </div>
        </div>

        ${
          loc.description
            ? `<div class="dossier-description">${store.renderParagraphs(loc.description)}</div>`
            : ''
        }

        ${
          lineage
            ? `<a class="dossier-lineage-card" href="#/wiki/lineage/${lineage.id}">
                ${renderHeraldryShield(lineage.heraldry, 34, lineage.name)}
                <div>
                  <div style="font-family:var(--font-mono);font-size:0.62rem;text-transform:uppercase;color:var(--ink-faint);letter-spacing:0.08em">Ruling House / Order</div>
                  <div style="font-family:var(--font-display);font-weight:700;font-size:0.94rem">${escapeHtml(lineage.name)}</div>
                </div>
              </a>`
            : ''
        }

        ${
          localPeople.length
            ? `<div class="dossier-section">
                <h4>Notable Figures (${localPeople.length})</h4>
                <div class="dossier-list">
                  ${localPeople
                    .map(
                      (p) =>
                        `<a class="dossier-list-link" href="#/wiki/person/${p.id}"><span>${escapeHtml(p.name)}</span><small>${escapeHtml(p.role)}</small></a>`,
                    )
                    .join('')}
                </div>
              </div>`
            : ''
        }

        ${
          localEvents.length
            ? `<div class="dossier-section">
                <h4>Recorded History (${localEvents.length})</h4>
                <div class="dossier-list">
                  ${localEvents
                    .map(
                      (e) =>
                        `<a class="dossier-list-link" href="#/timeline?event=${e.id}"><span>${escapeHtml(e.name)}</span><small>${escapeHtml(e.yearDisplay)}</small></a>`,
                    )
                    .join('')}
                </div>
              </div>`
            : ''
        }

        ${
          localItems.length
            ? `<div class="dossier-section">
                <h4>Artifacts &amp; Relics (${localItems.length})</h4>
                <div class="dossier-list">
                  ${localItems
                    .map(
                      (it) =>
                        `<a class="dossier-list-link" href="#/wiki/item/${it.id}"><span>${escapeHtml(it.name)}</span><small>${escapeHtml(it.rarity)}</small></a>`,
                    )
                    .join('')}
                </div>
              </div>`
            : ''
        }
      </div>
      <div class="dossier-foot">
        <a class="btn btn-primary" href="#/wiki/location/${loc.id}">Open Full Wiki Entry →</a>
      </div>
    `;
    dossier.classList.add('open');
    workspace.classList.add('has-dossier');
    dossier.querySelector('#dossier-close-btn')?.addEventListener('click', closeDossier);
  }

  function closeDossier() {
    selectedId = null;
    dossier.classList.remove('open');
    workspace.classList.remove('has-dossier');
    updateMarkerVisibility();
  }

  function flyToLocation(locId, openPanel = true) {
    const loc = locsById.get(locId);
    if (!loc) return;
    const targetW = 680;
    const targetH = (targetW * H) / W;
    animateViewBox({
      x: loc.pos.x - targetW / 2 + (openPanel ? -110 : 0),
      y: loc.pos.y - targetH / 2,
      w: targetW,
      h: targetH,
    });
    if (openPanel) openDossier(locId);
  }

  // Event bindings: Markers hover & click
  svg.querySelectorAll('.map-marker').forEach((el) => {
    const id = el.getAttribute('data-loc-id');
    const loc = locsById.get(id);
    el.addEventListener('pointerenter', (e) => {
      if (isDragging || !loc) return;
      const turn = store.getEntity('turn', loc.turn);
      const tMeta = config.locationTypes[loc.type];
      tooltip.innerHTML = `
        <div class="map-tooltip-name">${escapeHtml(loc.name)}</div>
        <div class="map-tooltip-meta">${escapeHtml(tMeta?.label || loc.type)} · ${escapeHtml(turn?.shortName || loc.turn)}</div>
        <div class="map-tooltip-summary">${escapeHtml(loc.summary)}</div>`;
      tooltip.classList.add('visible');
      positionTooltip(e);
    });
    el.addEventListener('pointermove', (e) => {
      if (tooltip.classList.contains('visible')) positionTooltip(e);
    });
    el.addEventListener('pointerleave', () => tooltip.classList.remove('visible'));
    el.addEventListener('click', (e) => {
      if (didDrag) return;
      if (activeTool === 'measure' || activeTool === 'pin') return;
      e.stopPropagation();
      openDossier(id);
    });
  });

  function positionTooltip(e) {
    const rect = workspace.getBoundingClientRect();
    let left = e.clientX - rect.left + 16;
    let top = e.clientY - rect.top - 12;
    if (left + 255 > rect.width) left = e.clientX - rect.left - 255;
    if (top + 115 > rect.height) top = e.clientY - rect.top - 115;
    tooltip.style.left = `${Math.max(8, left)}px`;
    tooltip.style.top = `${Math.max(8, top)}px`;
  }

  // Pan & Drag — defer setPointerCapture until mouse moves >4px so marker clicks always fire
  let pointerId = null;
  let captured = false;

  svg.addEventListener('pointerdown', (e) => {
    if (e.button !== 0) return;
    isDragging = true;
    didDrag = false;
    captured = false;
    pointerId = e.pointerId;
    dragStart = { x: e.clientX, y: e.clientY, vbX: vb.x, vbY: vb.y };
  });

  svg.addEventListener('pointermove', (e) => {
    if (!isDragging || !dragStart) return;
    const dx = e.clientX - dragStart.x;
    const dy = e.clientY - dragStart.y;
    if (!didDrag && Math.hypot(dx, dy) > 4) {
      didDrag = true;
      svg.classList.add('is-dragging');
      if (!captured && pointerId !== null) {
        try {
          svg.setPointerCapture(pointerId);
          captured = true;
        } catch {}
      }
    }
    if (!didDrag) return;
    const rect = svg.getBoundingClientRect();
    const scaleX = vb.w / rect.width;
    const scaleY = vb.h / rect.height;
    vb.x = dragStart.vbX - dx * scaleX;
    vb.y = dragStart.vbY - dy * scaleY;
    clampVb();
    applyViewBox();
  });

  svg.addEventListener('pointerup', (e) => {
    if (!isDragging) return;
    isDragging = false;
    svg.classList.remove('is-dragging');
    if (captured && pointerId !== null && svg.hasPointerCapture(pointerId)) {
      svg.releasePointerCapture(pointerId);
    }
    captured = false;
    pointerId = null;
    if (!didDrag && activeTool) {
      const pt = clientToSvg(e.clientX, e.clientY);
      if (activeTool === 'measure') {
        if (measurePts.length >= 2) measurePts = [pt];
        else measurePts.push(pt);
        renderToolOverlay();
      } else if (activeTool === 'pin') {
        pinResult = { x: pt.x, y: pt.y, spCoords: spiral.inverseSpiral(pt.x, pt.y) };
        renderToolOverlay();
      }
    } else if (!didDrag && e.target === svg) {
      layersPopover.classList.remove('open');
    }
  });

  svg.addEventListener(
    'wheel',
    (e) => {
      e.preventDefault();
      const factor = e.deltaY > 0 ? 1.12 : 0.89;
      zoomAt(factor, e.clientX, e.clientY);
    },
    { passive: false },
  );

  // Turn Filter Chips
  container.querySelectorAll('.turn-chip').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTurnFilter = btn.getAttribute('data-turn-filter');
      container.querySelectorAll('.turn-chip').forEach((b) => b.classList.toggle('active', b === btn));
      updateMarkerVisibility();
    });
  });

  // Toolbar buttons
  container.querySelector('#map-zoom-in').addEventListener('click', () => zoomAt(0.8));
  container.querySelector('#map-zoom-out').addEventListener('click', () => zoomAt(1.25));
  container.querySelector('#map-reset').addEventListener('click', () => animateViewBox({ x: 0, y: 0, w: W, h: H }));
  container.querySelector('#map-focus-eye').addEventListener('click', () => flyToLocation('the-eye', false));

  const layersBtn = container.querySelector('#map-layers-btn');
  const measureBtn = container.querySelector('#map-measure-btn');
  const pinBtn = container.querySelector('#map-pin-btn');

  layersBtn.addEventListener('click', () => {
    layersPopover.classList.toggle('open');
    layersBtn.classList.toggle('active', layersPopover.classList.contains('open'));
  });

  const setTool = (tool) => {
    activeTool = activeTool === tool ? null : tool;
    measurePts = [];
    pinResult = null;
    measureBtn.classList.toggle('active', activeTool === 'measure');
    pinBtn.classList.toggle('active', activeTool === 'pin');
    svg.classList.toggle('tool-measure', activeTool === 'measure');
    svg.classList.toggle('tool-pin', activeTool === 'pin');
    renderToolOverlay();
  };

  measureBtn.addEventListener('click', () => setTool('measure'));
  pinBtn.addEventListener('click', () => setTool('pin'));

  container.querySelectorAll('[data-layer]').forEach((cb) => {
    cb.addEventListener('change', () => {
      const name = cb.getAttribute('data-layer');
      layers[name] = cb.checked;
      const g = container.querySelector(`#layer-${name}`);
      if (g) g.style.display = cb.checked ? '' : 'none';
    });
  });

  updateMarkerVisibility();
  if (selectedId && locsById.has(selectedId)) {
    setTimeout(() => flyToLocation(selectedId, true), 40);
  }

  return {
    updateSpoiler(newArc) {
      maxArc = newArc;
      updateMarkerVisibility();
      if (selectedId) {
        const loc = locsById.get(selectedId);
        if (loc && (loc.spoilerArc ?? 0) > maxArc) closeDossier();
        else openDossier(selectedId);
      }
    },
    destroy() {
      if (rafId) cancelAnimationFrame(rafId);
    },
  };
}

/**
 * Encyclopedia Directory & Scholarly Article View
 * Supports filtering, category tabs, cross-linked prose, Infoboxes, Heraldry shields,
 * interactive SVG Genealogy Trees, and automatically computed Backlinks.
 */
import { TYPE_META, escapeHtml } from './data-store.js';
import { renderHeraldryShield } from './heraldry.js';

function statusBadge(status) {
  if (status === 'canon') return '<span class="badge badge-canon">Canon</span>';
  if (status === 'expanded') return '<span class="badge badge-expanded">Expanded</span>';
  return '<span class="badge badge-placeholder">Placeholder</span>';
}

function renderGenealogyTree(lineageId, store, maxArc) {
  const members = store.people.filter(
    (p) => p.lineageId === lineageId && (p.spoilerArc ?? 0) <= maxArc,
  );
  if (members.length < 2) return '';

  // Pull in spouses and direct children of lineage members (so married-out royals like Lady Elara show cleanly)
  const memberIds = new Set(members.map((m) => m.id));
  const included = [...members];
  for (const m of members) {
    for (const spId of m.spouse || []) {
      const sp = store.getEntity('person', spId);
      if (sp && !memberIds.has(sp.id) && (sp.spoilerArc ?? 0) <= maxArc) {
        included.push(sp);
        memberIds.add(sp.id);
      }
    }
    for (const cId of m.children || []) {
      const ch = store.getEntity('person', cId);
      if (ch && !memberIds.has(ch.id) && (ch.spoilerArc ?? 0) <= maxArc) {
        included.push(ch);
        memberIds.add(ch.id);
      }
    }
  }

  // Filter to only nodes that participate in a family edge within the included set when >= 2 such nodes exist
  const connectedIds = new Set();
  for (const p of included) {
    const hasParent = (p.parents || []).some((id) => memberIds.has(id));
    const hasChild = (p.children || []).some((id) => memberIds.has(id));
    const hasSpouse = (p.spouse || []).some((id) => memberIds.has(id));
    if (hasParent || hasChild || hasSpouse) {
      connectedIds.add(p.id);
    }
  }
  const treeNodes = connectedIds.size >= 2
    ? included.filter((p) => connectedIds.has(p.id))
    : included;
  const activeIds = new Set(treeNodes.map((p) => p.id));

  // Group into generations by depth of parents within active set
  const depthMap = new Map();
  const getDepth = (p, visiting = new Set()) => {
    if (depthMap.has(p.id)) return depthMap.get(p.id);
    if (visiting.has(p.id)) return 0;
    visiting.add(p.id);
    const parentRecs = (p.parents || [])
      .map((id) => store.getEntity('person', id))
      .filter((pr) => pr && activeIds.has(pr.id));
    if (parentRecs.length === 0) {
      depthMap.set(p.id, 0);
      return 0;
    }
    const d = Math.max(...parentRecs.map((pr) => getDepth(pr, visiting))) + 1;
    depthMap.set(p.id, d);
    return d;
  };
  treeNodes.forEach((p) => getDepth(p));

  // Align spouses without in-tree parents to their partner's generation depth (iterate until stable)
  let changed = true;
  let guard = 0;
  while (changed && guard++ < 12) {
    changed = false;
    for (const p of treeNodes) {
      const hasParent = (p.parents || []).some((id) => activeIds.has(id));
      if (hasParent) continue;
      const partnerDepths = (p.spouse || [])
        .filter((sid) => activeIds.has(sid))
        .map((sid) => depthMap.get(sid) ?? 0);
      if (partnerDepths.length) {
        const target = Math.max(...partnerDepths);
        if (target > (depthMap.get(p.id) ?? 0)) {
          depthMap.set(p.id, target);
          changed = true;
        }
      }
    }
  }

  const gens = new Map();
  for (const p of treeNodes) {
    const d = depthMap.get(p.id) || 0;
    if (!gens.has(d)) gens.set(d, []);
    gens.get(d).push(p);
  }
  const genKeys = [...gens.keys()].sort((a, b) => a - b);

  // Order each generation so spouses sit adjacent and children cluster near parents
  const nodeW = 178;
  const nodeH = 56;
  const gapX = 26;
  const gapY = 60;
  const coords = new Map();

  const orderRow = (row) => {
    const placed = new Set();
    const out = [];
    const byId = new Map(row.map((p) => [p.id, p]));
    // First score by parent average X if already placed
    const sorted = [...row].sort((a, b) => {
      const avgParentX = (p) => {
        const xs = (p.parents || []).map((pid) => coords.get(pid)?.x).filter((v) => typeof v === 'number');
        return xs.length ? xs.reduce((s, v) => s + v, 0) / xs.length : 99999;
      };
      const ax = avgParentX(a);
      const bx = avgParentX(b);
      if (ax !== bx) return ax - bx;
      return a.name.localeCompare(b.name);
    });
    for (const p of sorted) {
      if (placed.has(p.id)) continue;
      out.push(p);
      placed.add(p.id);
      for (const sid of p.spouse || []) {
        if (byId.has(sid) && !placed.has(sid)) {
          out.push(byId.get(sid));
          placed.add(sid);
        }
      }
    }
    return out;
  };

  const maxCols = Math.max(...[...gens.values()].map((arr) => arr.length));
  const svgW = Math.max(460, maxCols * (nodeW + gapX) + 48);
  const svgH = genKeys.length * (nodeH + gapY) + 18;

  genKeys.forEach((gk, rowIdx) => {
    const ordered = orderRow(gens.get(gk));
    const rowW = ordered.length * nodeW + (ordered.length - 1) * gapX;
    const startX = (svgW - rowW) / 2;
    const y = 20 + rowIdx * (nodeH + gapY);
    ordered.forEach((p, colIdx) => {
      coords.set(p.id, { x: startX + colIdx * (nodeW + gapX), y });
    });
  });

  // Draw parent-child & spouse edges
  const edges = [];
  for (const p of treeNodes) {
    const cPos = coords.get(p.id);
    for (const pid of p.parents || []) {
      const pPos = coords.get(pid);
      if (pPos && cPos) {
        const x1 = pPos.x + nodeW / 2;
        const y1 = pPos.y + nodeH;
        const x2 = cPos.x + nodeW / 2;
        const y2 = cPos.y;
        const midY = (y1 + y2) / 2;
        edges.push(`<path d="M${x1},${y1} C${x1},${midY} ${x2},${midY} ${x2},${y2}" fill="none" stroke="var(--gold)" stroke-width="1.6" opacity="0.72"/>`);
      }
    }
    for (const sid of p.spouse || []) {
      if (p.id < sid && coords.has(sid)) {
        const sPos = coords.get(sid);
        if (Math.abs(sPos.y - cPos.y) < 4) {
          const leftX = Math.min(cPos.x, sPos.x) + nodeW;
          const rightX = Math.max(cPos.x, sPos.x);
          edges.push(`<line x1="${leftX}" y1="${cPos.y + nodeH / 2}" x2="${rightX}" y2="${sPos.y + nodeH / 2}" stroke="var(--crimson)" stroke-width="1.7" stroke-dasharray="4 3"/>`);
        }
      }
    }
  }

  const truncate = (s, n = 24) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
  const nodes = treeNodes.map((p) => {
    const pos = coords.get(p.id);
    const sub = p.eraLabel || p.role;
    return `
      <a href="#/wiki/person/${p.id}">
        <g class="tree-node" transform="translate(${pos.x}, ${pos.y})">
          <title>${escapeHtml(p.name)} — ${escapeHtml(p.title || p.role)}</title>
          <rect width="${nodeW}" height="${nodeH}" rx="5"/>
          <text x="${nodeW / 2}" y="23" text-anchor="middle" font-family="var(--font-display)" font-size="10.8" font-weight="700" fill="var(--ink)">${escapeHtml(truncate(p.name, 24))}</text>
          <text x="${nodeW / 2}" y="40" text-anchor="middle" font-family="var(--font-mono)" font-size="8.4" fill="var(--ink-muted)">${escapeHtml(truncate(sub, 26))}</text>
        </g>
      </a>`;
  });

  return `
    <section class="genealogy-box">
      <h2>Lineage Tree</h2>
      <svg class="genealogy-svg" width="${svgW}" height="${svgH}" viewBox="0 0 ${svgW} ${svgH}" role="img" aria-label="Interactive family tree">
        ${edges.join('')}
        ${nodes.join('')}
      </svg>
      <div class="genealogy-legend">Solid gold line: descent · Dashed crimson line: marriage · Scroll horizontally on wide trees</div>
    </section>`;
}

export function renderWikiDirectory(container, store, options = {}) {
  const category = options.category || 'all';
  const maxArc = options.maxArc ?? 99;
  let search = '';
  let turnFilter = 'all';
  let sourceFilter = 'all';

  const categories = [
    { id: 'all', label: 'All Entries' },
    { id: 'location', label: 'Locations' },
    { id: 'person', label: 'People' },
    { id: 'lineage', label: 'Lineages' },
    { id: 'lore', label: 'Codex Lore' },
    { id: 'item', label: 'Items' },
  ];

  const getAllItems = () => {
    const pairs = [
      ['location', store.locations],
      ['person', store.people],
      ['lineage', store.lineages],
      ['lore', store.lore],
      ['item', store.items],
    ];
    const out = [];
    for (const [type, list] of pairs) {
      for (const rec of list) {
        if ((rec.spoilerArc ?? 0) > maxArc) continue;
        out.push({ type, rec });
      }
    }
    return out;
  };

  function draw() {
    const all = getAllItems();
    const counts = { all: all.length };
    for (const item of all) counts[item.type] = (counts[item.type] || 0) + 1;

    const q = search.trim().toLowerCase();
    const filtered = all.filter(({ type, rec }) => {
      if (category !== 'all' && type !== category) return false;
      if (sourceFilter !== 'all' && rec.status !== sourceFilter) return false;
      if (turnFilter !== 'all' && type === 'location' && rec.turn !== turnFilter) return false;
      if (turnFilter !== 'all' && type !== 'location') return false;
      if (q) {
        const hay = `${rec.name} ${rec.subtitle || ''} ${rec.summary || ''} ${rec.role || ''} ${rec.category || ''} ${(rec.tags || []).join(' ')}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    const cardsHtml = filtered
      .map(({ type, rec }) => {
        const extra =
          type === 'lineage'
            ? renderHeraldryShield(rec.heraldry, 40, rec.name)
            : rec.portrait
              ? `<a class="card-portrait-link" href="#/wiki/${type}/${rec.id}" aria-label="${escapeHtml(rec.name)} portrait"><img class="card-portrait" src="${escapeHtml(rec.portrait)}" alt="${escapeHtml(rec.name)}" loading="lazy" /></a>`
              : '';
        const typeLabel = TYPE_META[type]?.label || type;
        const turnName = rec.turn ? store.getEntity('turn', rec.turn)?.shortName : null;
        const mapBtn =
          type === 'location'
            ? `<a class="btn btn-sm" href="#/map?focus=${rec.id}">Show on Map</a>`
            : `<a class="btn btn-sm" href="#/wiki/${type}/${rec.id}">Read Entry</a>`;
        return `
          <article class="lore-card">
            <div>
              <div class="lore-card-top">
                <div style="min-width:0;flex:1">
                  <div class="lore-card-meta">
                    <span class="badge ${type === 'location' ? 'badge-teal' : type === 'lineage' ? 'badge-crimson' : ''}">${escapeHtml(typeLabel)}</span>
                    ${turnName ? `<span class="badge">${escapeHtml(turnName)}</span>` : ''}
                    ${statusBadge(rec.status)}
                  </div>
                  <h3 class="lore-card-title"><a href="#/wiki/${type}/${rec.id}">${escapeHtml(rec.name)}</a></h3>
                  ${rec.subtitle || rec.title || rec.motto ? `<p class="lore-card-sub">${escapeHtml(rec.subtitle || rec.title || `"${rec.motto}"`)}</p>` : ''}
                </div>
                ${extra}
              </div>
              <p class="lore-card-summary">${escapeHtml(rec.summary)}</p>
            </div>
            <div class="lore-card-foot">
              <span>${escapeHtml(rec.role || rec.category || rec.rarity || rec.population || '')}</span>
              ${mapBtn}
            </div>
          </article>`;
      })
      .join('');

    container.innerHTML = `
      <div class="page-shell">
        <header class="page-header">
          <div>
            <div class="page-kicker">Living Codex of Caan</div>
            <h1 class="page-title">Encyclopedia</h1>
            <p class="page-subtitle">Browse every charted place, notable figure, noble lineage, artifact, and codex record across the Spiral Kingdom.</p>
          </div>
          <a class="btn" href="#/instruments">Author's Entry Builder</a>
        </header>

        <nav class="tab-bar" aria-label="Encyclopedia Categories">
          ${categories
            .map(
              (c) =>
                `<a class="tab-btn ${category === c.id ? 'active' : ''}" href="#/wiki${c.id === 'all' ? '' : '/' + c.id}">${escapeHtml(c.label)} <span class="tab-count">${counts[c.id] || 0}</span></a>`,
            )
            .join('')}
        </nav>

        <div class="filter-row">
          <input type="search" class="filter-input" id="wiki-search-input" value="${escapeHtml(search)}" placeholder="Filter entries by name, role, tag, or summary…" />
          <select class="filter-select" id="wiki-source-filter" aria-label="Filter by Lore Source">
            <option value="all" ${sourceFilter === 'all' ? 'selected' : ''}>All Sources</option>
            <option value="canon" ${sourceFilter === 'canon' ? 'selected' : ''}>Manuscript Canon</option>
            <option value="expanded" ${sourceFilter === 'expanded' ? 'selected' : ''}>Expanded Codex</option>
          </select>
          ${
            category === 'all' || category === 'location'
              ? `<select class="filter-select" id="wiki-turn-filter" aria-label="Filter by Spiral Turn">
                  <option value="all" ${turnFilter === 'all' ? 'selected' : ''}>All Spiral Turns</option>
                  ${store.config.turns
                    .map(
                      (t) =>
                        `<option value="${t.id}" ${turnFilter === t.id ? 'selected' : ''}>${escapeHtml(t.name)}</option>`,
                    )
                    .join('')}
                </select>`
              : ''
          }
        </div>

        ${
          filtered.length
            ? `<div class="card-grid">${cardsHtml}</div>`
            : `<div class="spoiler-hidden-card"><p>No entries match your current filters.</p></div>`
        }
      </div>
    `;

    const input = container.querySelector('#wiki-search-input');
    input?.addEventListener('input', () => {
      search = input.value;
      const pos = input.selectionStart;
      draw();
      const ref = container.querySelector('#wiki-search-input');
      if (ref) {
        ref.focus();
        ref.setSelectionRange(pos, pos);
      }
    });
    container.querySelector('#wiki-source-filter')?.addEventListener('change', (e) => {
      sourceFilter = e.target.value;
      draw();
    });
    container.querySelector('#wiki-turn-filter')?.addEventListener('change', (e) => {
      turnFilter = e.target.value;
      draw();
    });
  }

  draw();
}

export function renderWikiArticle(container, store, type, id, options = {}) {
  const maxArc = options.maxArc ?? 99;
  const rec = store.getEntity(type, id);

  if (!rec) {
    container.innerHTML = `
      <div class="page-shell">
        <div class="spoiler-hidden-card">
          <h2>Entry Not Found</h2>
          <p>Could not locate <code>${escapeHtml(type)}:${escapeHtml(id)}</code> in the codex.</p>
          <a class="btn" href="#/wiki">Return to Encyclopedia</a>
        </div>
      </div>`;
    return;
  }

  if ((rec.spoilerArc ?? 0) > maxArc) {
    container.innerHTML = `
      <div class="page-shell">
        <div class="spoiler-hidden-card">
          <h2>Protected by Spoiler Shield</h2>
          <p><strong>${escapeHtml(rec.name)}</strong> belongs to <em>Arc ${rec.spoilerArc}</em>. Raise your Spoiler Shield in the header bar to reveal it.</p>
          <a class="btn" href="#/wiki/${type}">Browse Allowed Entries</a>
        </div>
      </div>`;
    return;
  }

  const meta = TYPE_META[type] || { label: type, plural: type };
  let bodyHtml = '';
  let infoboxRows = [];
  let emblemHtml = '';
  let extraActions = '';
  let extraSection = '';

  if (type === 'location') {
    const turn = store.getEntity('turn', rec.turn);
    const lineage = store.getEntity('lineage', rec.lineageId);
    const tMeta = store.config.locationTypes[rec.type];
    bodyHtml = store.renderParagraphs(rec.description);
    if (lineage) emblemHtml = renderHeraldryShield(lineage.heraldry, 64, lineage.name);
    infoboxRows = [
      ['Type', escapeHtml(tMeta?.label || rec.type)],
      ['Spiral Turn', escapeHtml(turn?.name || rec.turn)],
      ['Ruling House', lineage ? `<a class="wiki-link" data-type="lineage" href="#/wiki/lineage/${lineage.id}">${escapeHtml(lineage.name)}</a>` : '—'],
      ['Population', escapeHtml(rec.population || 'Unknown')],
      ['Climate', escapeHtml(rec.climate || '—')],
      ['Map Coords', `<code>(${Math.round(rec.pos.x)}, ${Math.round(rec.pos.y)})</code>`],
    ];
    extraActions = `<a class="btn btn-primary" href="#/map?focus=${rec.id}">Locate on Spiral Map</a>`;
  } else if (type === 'lineage') {
    const seat = store.getEntity('location', rec.seatId);
    const era = store.getEntity('era', rec.foundedEra);
    emblemHtml = renderHeraldryShield(rec.heraldry, 86, rec.name);
    bodyHtml = `
      <blockquote class="article-quote">“${escapeHtml(rec.motto)}”</blockquote>
      ${store.renderParagraphs(rec.description)}`;
    infoboxRows = [
      ['Classification', escapeHtml(rec.type.replace(/-/g, ' '))],
      ['Ancestral Seat', seat ? `<a class="wiki-link" data-type="location" href="#/wiki/location/${seat.id}">${escapeHtml(seat.name)}</a>` : '—'],
      ['Founded', escapeHtml(era?.name || rec.foundedEra || '—')],
      ['Motto', `<em>“${escapeHtml(rec.motto)}”</em>`],
    ];
    if (seat) extraActions = `<a class="btn btn-primary" href="#/map?focus=${seat.id}">Show Seat on Map</a>`;
    const members = store.people.filter(
      (p) => p.lineageId === rec.id && (p.spoilerArc ?? 0) <= maxArc,
    );
    const membersHtml = members.length
      ? `<section class="related-panel">
          <h2>Notable Members (${members.length})</h2>
          <div class="chip-list">
            ${members
              .map(
                (p) =>
                  `<a class="entity-chip" href="#/wiki/person/${p.id}">
                    <span>${escapeHtml(p.name)}</span>
                    <small>${escapeHtml(p.role)} · ${escapeHtml(p.vitalStatus)}</small>
                  </a>`,
              )
              .join('')}
          </div>
        </section>`
      : '';
    extraSection = renderGenealogyTree(rec.id, store, maxArc) + membersHtml;
  } else if (type === 'person') {
    const lineage = store.getEntity('lineage', rec.lineageId);
    const loc = store.getEntity('location', rec.locationId);
    if (lineage) emblemHtml = renderHeraldryShield(lineage.heraldry, 56, lineage.name);
    bodyHtml = `
      ${rec.quote ? `<blockquote class="article-quote">“${escapeHtml(rec.quote)}”</blockquote>` : ''}
      ${store.renderParagraphs(rec.biography)}`;
    const linkList = (ids) =>
      (ids || [])
        .map((pid) => store.getEntity('person', pid))
        .filter(Boolean)
        .map((pr) => `<a class="wiki-link" data-type="person" href="#/wiki/person/${pr.id}">${escapeHtml(pr.name)}</a>`)
        .join(', ');
    infoboxRows = [
      ['Role', escapeHtml(rec.role)],
      ['Status', escapeHtml(rec.vitalStatus)],
      ['Age / Span', escapeHtml(rec.lifespan || '—')],
      ['Lineage / Faction', lineage ? `<a class="wiki-link" data-type="lineage" href="#/wiki/lineage/${lineage.id}">${escapeHtml(lineage.name)}</a>` : '—'],
      ['Location', loc ? `<a class="wiki-link" data-type="location" href="#/wiki/location/${loc.id}">${escapeHtml(loc.name)}</a>` : '—'],
    ];
    if ((rec.parents || []).length) infoboxRows.push(['Parents', linkList(rec.parents)]);
    if ((rec.spouse || []).length) infoboxRows.push(['Spouse', linkList(rec.spouse)]);
    if ((rec.children || []).length) infoboxRows.push(['Children', linkList(rec.children)]);
    if ((rec.traits || []).length) infoboxRows.push(['Traits', rec.traits.map((t) => escapeHtml(t)).join(' · ')]);
    if (loc) extraActions = `<a class="btn" href="#/map?focus=${loc.id}">Show Location on Map</a>`;
  } else if (type === 'lore') {
    bodyHtml = (rec.sections || [])
      .map((s) => `<h2>${escapeHtml(s.heading)}</h2><p>${store.renderRichText(s.body)}</p>`)
      .join('');
    infoboxRows = [
      ['Category', escapeHtml(rec.category)],
      ['Sections', String((rec.sections || []).length)],
    ];
  } else if (type === 'item') {
    const holder = store.getEntity('person', rec.holderId);
    const loc = store.getEntity('location', rec.locationId);
    const lin = store.getEntity('lineage', rec.lineageId);
    const era = store.getEntity('era', rec.originEra);
    if (lin) emblemHtml = renderHeraldryShield(lin.heraldry, 56, lin.name);
    bodyHtml = store.renderParagraphs(rec.description);
    infoboxRows = [
      ['Category', escapeHtml(rec.category)],
      ['Rarity', escapeHtml(rec.rarity)],
      ['Origin Era', escapeHtml(era?.name || rec.originEra || '—')],
      ['Current Holder', holder ? `<a class="wiki-link" data-type="person" href="#/wiki/person/${holder.id}">${escapeHtml(holder.name)}</a>` : 'Unclaimed / Vaulted'],
      ['Kept At', loc ? `<a class="wiki-link" data-type="location" href="#/wiki/location/${loc.id}">${escapeHtml(loc.name)}</a>` : '—'],
      ['Associated House', lin ? `<a class="wiki-link" data-type="lineage" href="#/wiki/lineage/${lin.id}">${escapeHtml(lin.name)}</a>` : '—'],
    ];
    if (loc) extraActions = `<a class="btn" href="#/map?focus=${loc.id}">Show Location on Map</a>`;
  }

  const backlinks = store.getBacklinks(type, id).filter((b) => b.spoilerArc <= maxArc);

  container.innerHTML = `
    <div class="page-shell">
      <nav class="breadcrumbs" aria-label="Breadcrumb">
        <a href="#/map">Atlas</a> <span>/</span>
        <a href="#/wiki">Encyclopedia</a> <span>/</span>
        <a href="#/wiki/${type}">${escapeHtml(meta.plural)}</a> <span>/</span>
        <span>${escapeHtml(rec.name)}</span>
      </nav>

      <div class="article-layout">
        <article class="article-main">
          <header class="article-head">
            <div class="article-badges">
              <span class="badge badge-teal">${escapeHtml(meta.label)}</span>
              ${statusBadge(rec.status)}
              ${rec.spoilerArc > 0 ? `<span class="badge badge-crimson">Arc ${rec.spoilerArc}</span>` : ''}
            </div>
            <h1 class="article-title">${escapeHtml(rec.name)}</h1>
            ${rec.subtitle || rec.title ? `<p class="article-subtitle">${escapeHtml(rec.subtitle || rec.title)}</p>` : ''}
          </header>

          <div class="article-prose">
            <p><strong>${store.renderRichText(rec.summary)}</strong></p>
            ${bodyHtml}
          </div>

          ${extraSection}

          ${
            backlinks.length
              ? `<section class="related-panel">
                  <h2>Referenced In (${backlinks.length})</h2>
                  <div class="chip-list">
                    ${backlinks
                      .map(
                        (b) =>
                          `<a class="entity-chip" href="${store.entityHref(b.type, b.id)}">
                            <span>${escapeHtml(b.name)}</span>
                            <small>${escapeHtml(TYPE_META[b.type]?.label || b.type)}</small>
                          </a>`,
                      )
                      .join('')}
                  </div>
                </section>`
              : ''
          }
        </article>

        <aside class="infobox" aria-label="Summary Infobox">
          <div class="infobox-banner">
            <h3>${escapeHtml(rec.name)}</h3>
            <p>${escapeHtml(meta.label)}</p>
          </div>
          ${
            rec.portrait
              ? `<div class="infobox-portrait"><img src="${escapeHtml(rec.portrait)}" alt="${escapeHtml(rec.name)}" /></div>`
              : emblemHtml
                ? `<div class="infobox-emblem">${emblemHtml}</div>`
                : ''
          }
          <dl class="infobox-rows">
            ${infoboxRows
              .map(([k, v]) => `<div class="infobox-row"><dt>${escapeHtml(k)}</dt><dd>${v}</dd></div>`)
              .join('')}
          </dl>
          ${extraActions ? `<div class="infobox-actions">${extraActions}</div>` : ''}
        </aside>
      </div>
    </div>
  `;
}

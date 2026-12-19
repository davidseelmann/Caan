/**
 * Spiral Kingdom Data Store
 * Loads all JSON files, resolves spiral coordinates, builds bidirectional backlinks,
 * renders safe clickable [[type:id|Label]] wiki-links, and provides ranked omnisearch.
 */
import { createSpiralEngine } from './spiral-geometry.js';

const WIKI_LINK_RE = /\[\[([a-z]+):([a-z0-9-]+)(?:\|([^\]]+))?\]\]/g;

export const TYPE_META = {
  location: { label: 'Location', plural: 'Locations', route: 'location' },
  person: { label: 'Person', plural: 'People', route: 'person' },
  lineage: { label: 'Lineage', plural: 'Lineages', route: 'lineage' },
  event: { label: 'Event', plural: 'Events', route: 'event' },
  lore: { label: 'Lore', plural: 'Lore', route: 'lore' },
  item: { label: 'Item', plural: 'Items', route: 'item' },
  story: { label: 'Chapter', plural: 'Stories', route: 'story' },
  era: { label: 'Era', plural: 'Eras', route: 'era' },
};

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export async function loadDataStore() {
  const files = [
    'config.json',
    'locations.json',
    'lineages.json',
    'people.json',
    'events.json',
    'lore.json',
    'items.json',
    'stories.json',
  ];

  const [config, locations, lineages, people, events, lore, items, stories] = await Promise.all(
    files.map(async (file) => {
      const res = await fetch(`./data/${file}`);
      if (!res.ok) throw new Error(`Failed to load ./data/${file} (${res.status})`);
      return res.json();
    }),
  );

  const spiral = createSpiralEngine(config);

  // Resolve exact map coordinates for every location
  for (const loc of locations) {
    loc.pos = spiral.resolveLocationPoint(loc);
  }

  // Sort events chronologically by canonical order
  events.sort((a, b) => (a.order ?? a.year ?? 0) - (b.order ?? b.year ?? 0));

  const maps = {
    era: new Map(config.eras.map((e) => [e.id, e])),
    turn: new Map(config.turns.map((t) => [t.id, t])),
    location: new Map(locations.map((x) => [x.id, x])),
    lineage: new Map(lineages.map((x) => [x.id, x])),
    person: new Map(people.map((x) => [x.id, x])),
    event: new Map(events.map((x) => [x.id, x])),
    lore: new Map(lore.map((x) => [x.id, x])),
    item: new Map(items.map((x) => [x.id, x])),
    story: new Map(stories.map((x) => [x.id, x])),
  };

  // Bidirectional Backlinks Registry: key = `${type}:${id}` -> Map of `${srcType}:${srcId}`
  const backlinks = new Map();
  const addBacklink = (targetType, targetId, srcType, srcId) => {
    if (!targetId || !srcId) return;
    if (targetType === srcType && targetId === srcId) return;
    if (!maps[targetType]?.has(targetId) || !maps[srcType]?.has(srcId)) return;
    const key = `${targetType}:${targetId}`;
    if (!backlinks.has(key)) backlinks.set(key, new Map());
    const rec = maps[srcType].get(srcId);
    backlinks.get(key).set(`${srcType}:${srcId}`, {
      type: srcType,
      id: srcId,
      name: rec.name || rec.title || srcId,
      spoilerArc: rec.spoilerArc ?? rec.arc ?? 0,
    });
  };

  const scanTextForBacklinks = (text, srcType, srcId) => {
    if (typeof text !== 'string') return;
    let m;
    WIKI_LINK_RE.lastIndex = 0;
    while ((m = WIKI_LINK_RE.exec(text)) !== null) {
      addBacklink(m[1], m[2], srcType, srcId);
    }
  };

  for (const loc of locations) {
    addBacklink('lineage', loc.lineageId, 'location', loc.id);
    scanTextForBacklinks(loc.summary, 'location', loc.id);
    scanTextForBacklinks(loc.description, 'location', loc.id);
  }
  for (const lin of lineages) {
    addBacklink('location', lin.seatId, 'lineage', lin.id);
    scanTextForBacklinks(lin.summary, 'lineage', lin.id);
    scanTextForBacklinks(lin.description, 'lineage', lin.id);
  }
  for (const p of people) {
    addBacklink('lineage', p.lineageId, 'person', p.id);
    addBacklink('location', p.locationId, 'person', p.id);
    for (const pid of p.parents || []) addBacklink('person', pid, 'person', p.id);
    for (const cid of p.children || []) addBacklink('person', cid, 'person', p.id);
    for (const sid of p.spouse || []) addBacklink('person', sid, 'person', p.id);
    scanTextForBacklinks(p.summary, 'person', p.id);
    scanTextForBacklinks(p.biography, 'person', p.id);
  }
  for (const ev of events) {
    for (const id of ev.locationIds || []) addBacklink('location', id, 'event', ev.id);
    for (const id of ev.personIds || []) addBacklink('person', id, 'event', ev.id);
    for (const id of ev.lineageIds || []) addBacklink('lineage', id, 'event', ev.id);
    for (const id of ev.itemIds || []) addBacklink('item', id, 'event', ev.id);
    scanTextForBacklinks(ev.summary, 'event', ev.id);
    scanTextForBacklinks(ev.description, 'event', ev.id);
  }
  for (const l of lore) {
    scanTextForBacklinks(l.summary, 'lore', l.id);
    for (const s of l.sections || []) scanTextForBacklinks(s.body, 'lore', l.id);
    for (const rel of l.relatedIds || []) {
      const [t, id] = rel.split(':');
      addBacklink(t, id, 'lore', l.id);
    }
  }
  for (const it of items) {
    addBacklink('person', it.holderId, 'item', it.id);
    addBacklink('location', it.locationId, 'item', it.id);
    addBacklink('lineage', it.lineageId, 'item', it.id);
    scanTextForBacklinks(it.summary, 'item', it.id);
    scanTextForBacklinks(it.description, 'item', it.id);
  }
  for (const st of stories) {
    for (const id of st.featuredLocations || []) addBacklink('location', id, 'story', st.id);
    for (const id of st.featuredPeople || []) addBacklink('person', id, 'story', st.id);
    for (const id of st.featuredLore || []) addBacklink('lore', id, 'story', st.id);
    for (const p of st.content || []) scanTextForBacklinks(p, 'story', st.id);
  }

  function entityHref(type, id) {
    if (type === 'story') return `#/stories/${id}`;
    if (type === 'event') return `#/timeline?event=${id}`;
    if (type === 'era') return `#/timeline?era=${id}`;
    return `#/wiki/${type}/${id}`;
  }

  function getEntity(type, id) {
    return maps[type]?.get(id) || null;
  }

  function getBacklinks(type, id) {
    const map = backlinks.get(`${type}:${id}`);
    if (!map) return [];
    return [...map.values()].sort((a, b) => a.type.localeCompare(b.type) || a.name.localeCompare(b.name));
  }

  function formatInlineMarkdown(escaped) {
    return escaped
      .replace(/\*\*([^*\n]+)\*\*/g, '<strong>$1</strong>')
      .replace(/\*([^*\n]+)\*/g, '<em>$1</em>')
      .replace(/`([^`\n]+)`/g, '<code>$1</code>');
  }

  function renderRichText(rawText) {
    if (!rawText) return '';
    let result = '';
    let lastIdx = 0;
    WIKI_LINK_RE.lastIndex = 0;
    let match;
    while ((match = WIKI_LINK_RE.exec(rawText)) !== null) {
      result += formatInlineMarkdown(escapeHtml(rawText.slice(lastIdx, match.index)));
      const type = match[1];
      const id = match[2];
      const customLabel = match[3];
      const rec = getEntity(type, id);
      if (rec) {
        const label = customLabel || rec.name || rec.title || id;
        const href = entityHref(type, id);
        const tip = `${TYPE_META[type]?.label || type}: ${rec.name || rec.title}`;
        result += `<a class="wiki-link" data-type="${escapeHtml(type)}" href="${href}" title="${escapeHtml(tip)}">${escapeHtml(label)}</a>`;
      } else {
        result += `<span class="wiki-link-broken" title="Unresolved reference">${escapeHtml(customLabel || id)}</span>`;
      }
      lastIdx = match.index + match[0].length;
    }
    result += formatInlineMarkdown(escapeHtml(rawText.slice(lastIdx)));
    return result;
  }

  function renderParagraphs(text) {
    if (!text) return '';
    return String(text)
      .split(/\n{2,}/)
      .map((para) => `<p>${renderRichText(para.trim())}</p>`)
      .join('');
  }

  function searchAll(query, maxArc = 99) {
    const q = String(query || '').trim().toLowerCase();
    const groups = [
      { type: 'location', list: locations },
      { type: 'person', list: people },
      { type: 'lineage', list: lineages },
      { type: 'event', list: events },
      { type: 'lore', list: lore },
      { type: 'item', list: items },
      { type: 'story', list: stories },
    ];
    const results = [];
    for (const g of groups) {
      for (const rec of g.list) {
        const arc = rec.spoilerArc ?? rec.arc ?? 0;
        if (arc > maxArc) continue;
        const title = rec.name || rec.title || rec.id;
        const sub = rec.subtitle || rec.summary || rec.role || rec.category || '';
        const tags = (rec.tags || []).join(' ');
        const haystack = `${title} ${sub} ${tags} ${rec.id} ${rec.motto || ''}`.toLowerCase();
        if (!q || haystack.includes(q)) {
          let score = 1;
          if (q) {
            if (title.toLowerCase() === q) score = 10;
            else if (title.toLowerCase().startsWith(q)) score = 7;
            else if (title.toLowerCase().includes(q)) score = 5;
            else score = 2;
          }
          results.push({
            type: g.type,
            id: rec.id,
            title,
            sub,
            href: entityHref(g.type, rec.id),
            score,
            canMap: g.type === 'location',
          });
        }
      }
    }
    results.sort((a, b) => b.score - a.score || a.title.localeCompare(b.title));
    return q ? results : results.slice(0, 24);
  }

  /**
   * Run live in-browser reference & integrity audit for the Author's Workbench.
   */
  function runIntegrityAudit() {
    const issues = [];
    const checkLink = (src, type, id) => {
      if (id && !maps[type]?.has(id)) {
        issues.push(`${src}: missing ${type}:${id}`);
      }
    };
    const scanText = (src, text) => {
      if (typeof text !== 'string') return;
      WIKI_LINK_RE.lastIndex = 0;
      let m;
      while ((m = WIKI_LINK_RE.exec(text)) !== null) {
        checkLink(src, m[1], m[2]);
      }
    };

    for (const loc of locations) {
      checkLink(`location:${loc.id}`, 'lineage', loc.lineageId);
      scanText(`location:${loc.id}`, loc.description);
    }
    for (const lin of lineages) {
      checkLink(`lineage:${lin.id}`, 'location', lin.seatId);
      scanText(`lineage:${lin.id}`, lin.description);
    }
    for (const p of people) {
      checkLink(`person:${p.id}`, 'lineage', p.lineageId);
      checkLink(`person:${p.id}`, 'location', p.locationId);
      scanText(`person:${p.id}`, p.biography);
    }
    for (const ev of events) {
      for (const id of ev.locationIds || []) checkLink(`event:${ev.id}`, 'location', id);
      for (const id of ev.personIds || []) checkLink(`event:${ev.id}`, 'person', id);
      scanText(`event:${ev.id}`, ev.description);
    }
    for (const l of lore) {
      for (const s of l.sections || []) scanText(`lore:${l.id}`, s.body);
    }
    for (const it of items) {
      checkLink(`item:${it.id}`, 'person', it.holderId);
      checkLink(`item:${it.id}`, 'location', it.locationId);
      scanText(`item:${it.id}`, it.description);
    }
    for (const st of stories) {
      for (const p of st.content || []) scanText(`story:${st.id}`, p);
    }

    const allRecords = [...locations, ...lineages, ...people, ...events, ...lore, ...items, ...stories];
    const canonCount = allRecords.filter((r) => r.status === 'canon').length;
    const expandedCount = allRecords.filter((r) => r.status === 'expanded').length;
    const placeholderCount = allRecords.length - canonCount - expandedCount;

    return {
      total: allRecords.length,
      canonCount,
      expandedCount,
      placeholderCount,
      issues,
      counts: {
        locations: locations.length,
        lineages: lineages.length,
        people: people.length,
        events: events.length,
        lore: lore.length,
        items: items.length,
        stories: stories.length,
      },
      byTurn: config.turns.map((t) => ({
        ...t,
        count: locations.filter((l) => l.turn === t.id).length,
      })),
    };
  }

  return {
    config,
    spiral,
    locations,
    lineages,
    people,
    events,
    lore,
    items,
    stories,
    maps,
    getEntity,
    entityHref,
    getBacklinks,
    renderRichText,
    renderParagraphs,
    searchAll,
    runIntegrityAudit,
  };
}

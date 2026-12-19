#!/usr/bin/env node
/**
 * Zero-dependency lore & schema integrity validator for The Spiral (Demon Hunters).
 * Run with: node tools/validate-lore.mjs
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');
const dataDir = path.join(rootDir, 'data');

const loadJson = (filename) => JSON.parse(fs.readFileSync(path.join(dataDir, filename), 'utf8'));

const errors = [];
const warnings = [];
const addError = (msg) => errors.push(msg);

const config = loadJson('config.json');
const locations = loadJson('locations.json');
const lineages = loadJson('lineages.json');
const people = loadJson('people.json');
const events = loadJson('events.json');
const lore = loadJson('lore.json');
const items = loadJson('items.json');
const stories = loadJson('stories.json');

const registries = {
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

const checkUniqueIds = (name, arr) => {
  const seen = new Set();
  for (const rec of arr) {
    if (!rec.id || typeof rec.id !== 'string') {
      addError(`[${name}] Record missing valid string id`);
      continue;
    }
    if (seen.has(rec.id)) addError(`[${name}] Duplicate id "${rec.id}"`);
    seen.add(rec.id);
    if (rec.status !== 'canon' && rec.status !== 'expanded') {
      addError(`[${name}:${rec.id}] Expected status "canon" or "expanded", found "${rec.status}"`);
    }
  }
};

const checkRequired = (name, arr, fields) => {
  for (const rec of arr) {
    for (const f of fields) {
      if (rec[f] === undefined || rec[f] === null || rec[f] === '') {
        addError(`[${name}:${rec.id || '?'}] Missing required field "${f}"`);
      }
    }
  }
};

const checkRef = (sourceLabel, type, id) => {
  if (id === null || id === undefined || id === '') return;
  const map = registries[type];
  if (!map) {
    addError(`${sourceLabel} unknown reference type "${type}" for id "${id}"`);
    return;
  }
  if (!map.has(id)) {
    addError(`${sourceLabel} broken reference [[${type}:${id}]]`);
  }
};

const WIKI_LINK_RE = /\[\[([a-z]+):([a-z0-9-]+)(?:\|[^\]]+)?\]\]/g;
const scanInlineLinks = (sourceLabel, text) => {
  if (typeof text !== 'string') return;
  let match;
  while ((match = WIKI_LINK_RE.exec(text)) !== null) {
    checkRef(sourceLabel, match[1], match[2]);
  }
};

const sp = config.spiral;
const resolvePoint = (loc) => {
  if (typeof loc.x === 'number' && typeof loc.y === 'number') return { x: loc.x, y: loc.y };
  const s = loc.spiral;
  if (!s) return null;
  if (s.mode === 'eye') return { x: sp.cx + (s.xOffset || 0), y: sp.cy + (s.yOffset || 0) };
  const b = sp.turnSpacing / (2 * Math.PI);
  let delta = s.offset || 0;
  if (s.mode === 'valley') delta += sp.turnSpacing / 2;
  const r = sp.r0 + b * s.theta + delta;
  return {
    x: sp.cx + r * sp.scaleX * Math.cos(s.theta),
    y: sp.cy + r * sp.scaleY * Math.sin(s.theta),
  };
};

checkUniqueIds('location', locations);
checkUniqueIds('lineage', lineages);
checkUniqueIds('person', people);
checkUniqueIds('event', events);
checkUniqueIds('lore', lore);
checkUniqueIds('item', items);
checkUniqueIds('story', stories);

checkRequired('location', locations, ['id', 'name', 'type', 'turn', 'summary', 'description']);
checkRequired('lineage', lineages, ['id', 'name', 'type', 'motto', 'summary', 'description', 'heraldry']);
checkRequired('person', people, ['id', 'name', 'role', 'vitalStatus', 'lineageId', 'locationId', 'summary', 'biography']);
checkRequired('event', events, ['id', 'name', 'order', 'yearDisplay', 'eraId', 'summary', 'description']);
checkRequired('lore', lore, ['id', 'name', 'category', 'summary', 'sections']);
checkRequired('item', items, ['id', 'name', 'category', 'rarity', 'summary', 'description']);
checkRequired('story', stories, ['id', 'number', 'title', 'content']);

const pad = 25;
for (const loc of locations) {
  const lbl = `[location:${loc.id}]`;
  checkRef(lbl, 'turn', loc.turn);
  checkRef(lbl, 'lineage', loc.lineageId);
  if (!config.locationTypes[loc.type]) addError(`${lbl} invalid location type "${loc.type}"`);
  const pt = resolvePoint(loc);
  if (!pt || Number.isNaN(pt.x) || Number.isNaN(pt.y)) {
    addError(`${lbl} could not resolve spiral/map coordinates`);
  } else if (
    pt.x < pad || pt.x > config.viewBox.width - pad ||
    pt.y < pad || pt.y > config.viewBox.height - pad
  ) {
    addError(`${lbl} coordinates (${pt.x.toFixed(1)}, ${pt.y.toFixed(1)}) out of map bounds`);
  }
  scanInlineLinks(lbl, loc.summary);
  scanInlineLinks(lbl, loc.description);
}

for (const lin of lineages) {
  const lbl = `[lineage:${lin.id}]`;
  checkRef(lbl, 'location', lin.seatId);
  checkRef(lbl, 'era', lin.foundedEra);
  scanInlineLinks(lbl, lin.summary);
  scanInlineLinks(lbl, lin.description);
}

for (const p of people) {
  const lbl = `[person:${p.id}]`;
  checkRef(lbl, 'lineage', p.lineageId);
  checkRef(lbl, 'location', p.locationId);
  for (const pid of p.parents || []) {
    checkRef(lbl, 'person', pid);
    const parent = registries.person.get(pid);
    if (parent && !(parent.children || []).includes(p.id)) {
      addError(`${lbl} lists parent "${pid}", but [person:${pid}] does not list "${p.id}" in children`);
    }
  }
  for (const cid of p.children || []) {
    checkRef(lbl, 'person', cid);
    const child = registries.person.get(cid);
    if (child && !(child.parents || []).includes(p.id)) {
      addError(`${lbl} lists child "${cid}", but [person:${cid}] does not list "${p.id}" in parents`);
    }
  }
  for (const sid of p.spouse || []) {
    checkRef(lbl, 'person', sid);
    const spRec = registries.person.get(sid);
    if (spRec && !(spRec.spouse || []).includes(p.id)) {
      addError(`${lbl} lists spouse "${sid}", but [person:${sid}] does not list "${p.id}" in spouse`);
    }
  }
  scanInlineLinks(lbl, p.summary);
  scanInlineLinks(lbl, p.biography);
}

// Check map pin proximity (warn if two pins are closer than 30px)
const resolvedLocs = locations.map((loc) => ({ id: loc.id, pt: resolvePoint(loc) })).filter((x) => x.pt);
for (let i = 0; i < resolvedLocs.length; i++) {
  for (let j = i + 1; j < resolvedLocs.length; j++) {
    const a = resolvedLocs[i];
    const b = resolvedLocs[j];
    const d = Math.hypot(a.pt.x - b.pt.x, a.pt.y - b.pt.y);
    if (d < 30) {
      warnings.push(`Map pin proximity: "${a.id}" and "${b.id}" are only ${d.toFixed(1)}px apart`);
    }
  }
}

for (const ev of events) {
  const lbl = `[event:${ev.id}]`;
  checkRef(lbl, 'era', ev.eraId);
  for (const id of ev.locationIds || []) checkRef(lbl, 'location', id);
  for (const id of ev.personIds || []) checkRef(lbl, 'person', id);
  for (const id of ev.lineageIds || []) checkRef(lbl, 'lineage', id);
  for (const id of ev.itemIds || []) checkRef(lbl, 'item', id);
  scanInlineLinks(lbl, ev.summary);
  scanInlineLinks(lbl, ev.description);
  scanInlineLinks(lbl, ev.impact);
}

for (const l of lore) {
  const lbl = `[lore:${l.id}]`;
  scanInlineLinks(lbl, l.summary);
  for (const sec of l.sections || []) scanInlineLinks(lbl, sec.body);
  for (const rel of l.relatedIds || []) {
    const [t, id] = rel.split(':');
    checkRef(lbl, t, id);
  }
}

for (const it of items) {
  const lbl = `[item:${it.id}]`;
  checkRef(lbl, 'era', it.originEra);
  checkRef(lbl, 'person', it.holderId);
  checkRef(lbl, 'location', it.locationId);
  checkRef(lbl, 'lineage', it.lineageId);
  scanInlineLinks(lbl, it.summary);
  scanInlineLinks(lbl, it.description);
}

for (const st of stories) {
  const lbl = `[story:${st.id}]`;
  for (const id of st.featuredLocations || []) checkRef(lbl, 'location', id);
  for (const id of st.featuredPeople || []) checkRef(lbl, 'person', id);
  for (const id of st.featuredLore || []) checkRef(lbl, 'lore', id);
  for (const para of st.content || []) scanInlineLinks(lbl, para);
}

const rows = [
  ['Locations', locations.length],
  ['Factions & Lineages', lineages.length],
  ['People & Named Demons', people.length],
  ['Chronicle Events', events.length],
  ['Codex Lore Articles', lore.length],
  ['Weapons & Relics', items.length],
  ['Story Chapters', stories.length],
];

const allSets = [locations, lineages, people, events, lore, items, stories];
const totalEntries = allSets.reduce((s, a) => s + a.length, 0);
const canonTotal = allSets.reduce((s, a) => s + a.filter((r) => r.status === 'canon').length, 0);
const expandedTotal = allSets.reduce((s, a) => s + a.filter((r) => r.status === 'expanded').length, 0);

console.log('\nThe Spiral — Living Codex Validation Summary');
console.log('──────────────────────────────────────────────');
for (const [label, count] of rows) {
  console.log(`  ${label.padEnd(26)} ${String(count).padStart(4)}`);
}
console.log('──────────────────────────────────────────────');
console.log(`  ${'Total Entries'.padEnd(26)} ${String(totalEntries).padStart(4)}`);
console.log(`  ${'  Manuscript Canon'.padEnd(26)} ${String(canonTotal).padStart(4)}`);
console.log(`  ${'  Expanded Codex'.padEnd(26)} ${String(expandedTotal).padStart(4)}`);
console.log('──────────────────────────────────────────────');

if (warnings.length) {
  console.log(`\nWarnings (${warnings.length}):`);
  for (const w of warnings) console.log(`  ! ${w}`);
}

if (errors.length) {
  console.error(`\nFAILED with ${errors.length} error(s):`);
  for (const e of errors) console.error(`  ✗ ${e}`);
  process.exit(1);
}

console.log('\n✓ All schemas, foreign keys, family symmetry, inline wiki-links, and map bounds are valid.\n');

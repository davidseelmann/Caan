/**
 * Author's Instruments Workbench
 * 1. Spiral Travel & Route Calculator (Direct vs Coilway vs High Pass shortcuts)
 * 2. World Ledger & Live Link Integrity Auditor
 * 3. Schema-Exact Lore Entry JSON Builder
 */
import { escapeHtml } from './data-store.js';

export function renderInstrumentsView(container, store, options = {}) {
  const audit = store.runIntegrityAudit();
  const completionPct = audit.total
    ? Math.round((audit.canonCount / audit.total) * 100)
    : 0;

  let originId = 'aurelia';
  let destId = 'helixgate';
  let builderType = 'location';

  const locOptions = (selected) =>
    store.locations
      .map(
        (l) =>
          `<option value="${l.id}" ${l.id === selected ? 'selected' : ''}>${escapeHtml(l.name)} (${escapeHtml(store.getEntity('turn', l.turn)?.shortName || l.turn)})</option>`,
      )
      .join('');

  container.innerHTML = `
    <div class="page-shell">
      <header class="page-header">
        <div>
          <div class="page-kicker">Cartographer's &amp; Author's Workbench</div>
          <h1 class="page-title">Author's Instruments</h1>
          <p class="page-subtitle">Practical tools for calculating spiral travel times, auditing canon completion and links, and generating ready-to-paste JSON records.</p>
        </div>
        <a class="btn" href="#/map">Open Pin Inspector on Map</a>
      </header>

      <div class="workbench-grid">
        <!-- Instrument 1: Spiral Travel & Route Calculator -->
        <section class="instrument-card" id="route-calculator">
          <h2>1. Spiral Travel &amp; Route Calculator</h2>
          <p class="instrument-desc">Compare straight-line distance against the winding valley Coilway road and mountain pass shortcuts.</p>
          <div class="field-grid">
            <div class="field">
              <label for="calc-origin">Origin</label>
              <select class="field-select" id="calc-origin">${locOptions(originId)}</select>
            </div>
            <div class="field">
              <label for="calc-dest">Destination</label>
              <select class="field-select" id="calc-dest">${locOptions(destId)}</select>
            </div>
          </div>
          <div id="route-output"></div>
        </section>

        <!-- Instrument 2: World Ledger & Integrity Auditor -->
        <section class="instrument-card" id="world-ledger">
          <h2>2. World Ledger &amp; Integrity Auditor</h2>
          <p class="instrument-desc">Live summary of your repository data, Canon vs. Placeholder progress, and cross-reference link health.</p>

          <div style="display:flex;justify-content:space-between;font-family:var(--font-mono);font-size:0.72rem;color:var(--ink-muted)">
            <span>Canon Progress</span>
            <span>${audit.canonCount} / ${audit.total} entries (${completionPct}%)</span>
          </div>
          <div class="progress-bar"><div class="progress-fill" style="width:${completionPct}%"></div></div>

          <div class="stat-row-grid">
            <div class="stat-tile"><strong>${audit.counts.locations}</strong><span>Places</span></div>
            <div class="stat-tile"><strong>${audit.counts.people}</strong><span>People</span></div>
            <div class="stat-tile"><strong>${audit.counts.lineages}</strong><span>Lineages</span></div>
            <div class="stat-tile"><strong>${audit.counts.events}</strong><span>Events</span></div>
            <div class="stat-tile"><strong>${audit.counts.lore}</strong><span>Lore</span></div>
            <div class="stat-tile"><strong>${audit.counts.items}</strong><span>Items</span></div>
          </div>

          <div style="margin-top:0.8rem;font-family:var(--font-mono);font-size:0.7rem;color:var(--ink-muted);text-transform:uppercase;letter-spacing:0.06em">Locations per Spiral Coil</div>
          <div class="chip-list" style="margin-top:0.35rem">
            ${audit.byTurn
              .map(
                (t) =>
                  `<span class="entity-chip" style="padding:0.24rem 0.54rem;font-size:0.8rem"><span>${escapeHtml(t.shortName)}</span><small>${t.count}</small></span>`,
              )
              .join('')}
          </div>

          <ul class="audit-list">
            ${
              audit.issues.length === 0
                ? `<li class="audit-ok">✓ All inline [[wiki-links]] and foreign keys resolved cleanly.</li>`
                : audit.issues.map((i) => `<li class="audit-err">✗ ${escapeHtml(i)}</li>`).join('')
            }
            <li style="color:var(--ink-faint)">CLI check: <code>node tools/validate-lore.mjs</code></li>
          </ul>
        </section>
      </div>

      <!-- Instrument 3: Lore Entry JSON Builder -->
      <section class="instrument-card" id="entry-builder">
        <div style="display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:0.75rem;margin-bottom:0.4rem">
          <h2 style="margin:0">3. Lore Entry JSON Builder</h2>
          <div style="display:flex;gap:0.45rem">
            <select class="field-select" id="builder-type" aria-label="Entry Type">
              <option value="location">Location (locations.json)</option>
              <option value="person">Person (people.json)</option>
              <option value="lineage">Lineage (lineages.json)</option>
              <option value="event">Event (events.json)</option>
              <option value="lore">Lore Article (lore.json)</option>
              <option value="item">Item / Artifact (items.json)</option>
            </select>
            <button type="button" class="btn btn-primary btn-sm" id="builder-copy-btn">Copy JSON</button>
          </div>
        </div>
        <p class="instrument-desc">Fill in the fields below to generate a valid JSON record ready to paste into the corresponding <code>data/*.json</code> file. Tip: use the Map's Pin Inspector to pick exact <code>theta</code> angles inside a valley.</p>

        <div class="field-grid" id="builder-fields"></div>
        <pre class="json-output" id="builder-json"></pre>
      </section>
    </div>
  `;

  // --- Route Calculator Logic ---
  const originSel = container.querySelector('#calc-origin');
  const destSel = container.querySelector('#calc-dest');
  const routeOut = container.querySelector('#route-output');

  function updateRoute() {
    const a = store.getEntity('location', originSel.value);
    const b = store.getEntity('location', destSel.value);
    if (!a || !b || a.id === b.id) {
      routeOut.innerHTML = `<p style="color:var(--ink-muted);font-style:italic;margin:0.5rem 0">Choose two different locations to calculate spiral travel times.</p>`;
      return;
    }
    const res = store.spiral.computeRouteDistance(a, b);
    routeOut.innerHTML = `
      <div class="route-result-grid">
        <div class="route-box">
          <strong>${res.directLeagues} lg</strong>
          <span>Crow-Flies (Cliff Wall)</span>
        </div>
        <div class="route-box highlight">
          <strong>${res.coilLeagues} lg</strong>
          <span>Valley Coilway Road</span>
        </div>
        <div class="route-box">
          <strong>${res.passLeagues} lg</strong>
          <span>${res.usesPass ? 'High Pass Shortcut' : 'Same Valley'}</span>
        </div>
      </div>
      <div style="font-size:0.86rem;color:var(--ink-soft);display:flex;flex-direction:column;gap:0.28rem">
        ${res.travelTimes
          .map(
            (m) =>
              `<div style="display:flex;justify-content:space-between;border-bottom:1px dashed var(--border);padding-bottom:0.22rem">
                <span><strong>${escapeHtml(m.label)}</strong> <small style="color:var(--ink-muted)">(${m.leaguesPerDay} lg/day)</small></span>
                <span style="font-family:var(--font-mono);font-size:0.78rem">${m.coilDays}d Coilway${res.usesPass ? ` · ${m.passDays}d Pass` : ''}</span>
              </div>`,
          )
          .join('')}
      </div>
    `;
  }

  originSel.addEventListener('change', updateRoute);
  destSel.addEventListener('change', updateRoute);
  updateRoute();

  // --- JSON Entry Builder Logic ---
  const typeSel = container.querySelector('#builder-type');
  const fieldsBox = container.querySelector('#builder-fields');
  const jsonBox = container.querySelector('#builder-json');

  const slugify = (str) =>
    String(str || 'new-entry')
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-|-$/g, '') || 'new-entry';

  function renderBuilderFields() {
    builderType = typeSel.value;
    let html = `
      <div class="field"><label for="b-name">Name</label><input class="field-input" id="b-name" placeholder="e.g. Hearthspire" value="Hearthspire"/></div>
      <div class="field"><label for="b-status">Canon Status</label>
        <select class="field-select" id="b-status">
          <option value="canon">canon</option>
          <option value="placeholder" selected>placeholder</option>
        </select>
      </div>`;

    if (builderType === 'location') {
      html += `
        <div class="field"><label for="b-loc-type">Type</label>
          <select class="field-select" id="b-loc-type">
            ${Object.entries(store.config.locationTypes)
              .map(([k, v]) => `<option value="${k}">${escapeHtml(v.label)}</option>`)
              .join('')}
          </select>
        </div>
        <div class="field"><label for="b-turn">Spiral Turn</label>
          <select class="field-select" id="b-turn">
            ${store.config.turns
              .map((t) => `<option value="${t.id}" ${t.id === 'second-coil' ? 'selected' : ''}>${escapeHtml(t.name)}</option>`)
              .join('')}
          </select>
        </div>
        <div class="field"><label for="b-theta">Spiral Angle (θ)</label><input class="field-input" id="b-theta" type="number" step="0.1" value="9.4"/></div>
        <div class="field"><label for="b-lineage">Ruling Lineage</label>
          <select class="field-select" id="b-lineage">
            ${store.lineages.map((l) => `<option value="${l.id}">${escapeHtml(l.name)}</option>`).join('')}
          </select>
        </div>`;
    } else if (builderType === 'person') {
      html += `
        <div class="field"><label for="b-role">Role</label><input class="field-input" id="b-role" value="Courier"/></div>
        <div class="field"><label for="b-lineage">Lineage</label>
          <select class="field-select" id="b-lineage">
            ${store.lineages.map((l) => `<option value="${l.id}">${escapeHtml(l.name)}</option>`).join('')}
          </select>
        </div>
        <div class="field"><label for="b-loc">Current Location</label>
          <select class="field-select" id="b-loc">${locOptions('aurelia')}</select>
        </div>
        <div class="field"><label for="b-birth">Birth Year (SC)</label><input class="field-input" id="b-birth" type="number" value="718"/></div>`;
    } else if (builderType === 'event') {
      html += `
        <div class="field"><label for="b-year">Year (SC)</label><input class="field-input" id="b-year" type="number" value="743"/></div>
        <div class="field"><label for="b-era">Era</label>
          <select class="field-select" id="b-era">
            ${store.config.eras.map((e) => `<option value="${e.id}" ${e.id === 'present-turning' ? 'selected' : ''}>${escapeHtml(e.name)}</option>`).join('')}
          </select>
        </div>`;
    } else if (builderType === 'lineage') {
      html += `
        <div class="field"><label for="b-motto">Motto</label><input class="field-input" id="b-motto" value="Hold the Line"/></div>
        <div class="field"><label for="b-loc">Ancestral Seat</label>
          <select class="field-select" id="b-loc">${locOptions('veridale')}</select>
        </div>`;
    } else if (builderType === 'item') {
      html += `
        <div class="field"><label for="b-cat">Category</label><input class="field-input" id="b-cat" value="Instrument"/></div>
        <div class="field"><label for="b-loc">Location</label>
          <select class="field-select" id="b-loc">${locOptions('aurelia')}</select>
        </div>`;
    } else {
      html += `
        <div class="field"><label for="b-cat">Category</label><input class="field-input" id="b-cat" value="Custom & Law"/></div>`;
    }

    html += `
      <div class="field full"><label for="b-summary">Summary</label><input class="field-input" id="b-summary" value="One-sentence summary of this entry."/></div>
      <div class="field full"><label for="b-desc">Description (supports [[type:id]] links)</label><textarea class="field-textarea" id="b-desc" rows="2">Connected to [[location:aurelia]] and [[lineage:house-solvane]].</textarea></div>`;

    fieldsBox.innerHTML = html;
    fieldsBox.querySelectorAll('input, select, textarea').forEach((el) => {
      el.addEventListener('input', updateBuilderJson);
      el.addEventListener('change', updateBuilderJson);
    });
    updateBuilderJson();
  }

  function updateBuilderJson() {
    const val = (id) => fieldsBox.querySelector(`#${id}`)?.value ?? '';
    const name = val('b-name') || 'New Entry';
    const id = slugify(name);
    const status = val('b-status') || 'placeholder';
    const summary = val('b-summary');
    const desc = val('b-desc');

    let obj = {};
    if (builderType === 'location') {
      const turn = val('b-turn');
      obj = {
        id,
        name,
        subtitle: '',
        type: val('b-loc-type') || 'town',
        turn,
        spiral:
          turn === 'eye'
            ? { mode: 'eye', xOffset: 0, yOffset: 24 }
            : { mode: 'valley', theta: Number(val('b-theta')) || 9.0, offset: 0 },
        lineageId: val('b-lineage'),
        population: '~1,500',
        climate: 'Temperate valley air',
        summary,
        description: desc,
        tags: [],
        status,
        spoilerArc: 0,
      };
    } else if (builderType === 'person') {
      obj = {
        id,
        name,
        title: '',
        role: val('b-role'),
        vitalStatus: 'living',
        birthYear: Number(val('b-birth')) || 715,
        deathYear: null,
        lineageId: val('b-lineage'),
        locationId: val('b-loc'),
        parents: [],
        spouse: [],
        children: [],
        summary,
        biography: desc,
        quote: '',
        traits: [],
        status,
        spoilerArc: 0,
      };
    } else if (builderType === 'event') {
      const y = Number(val('b-year')) || 743;
      obj = {
        id,
        name,
        year: y,
        yearDisplay: `${y} SC`,
        eraId: val('b-era'),
        locationIds: ['aurelia'],
        personIds: [],
        lineageIds: [],
        itemIds: [],
        summary,
        description: desc,
        impact: '',
        status,
        spoilerArc: 0,
      };
    } else if (builderType === 'lineage') {
      obj = {
        id,
        name,
        type: 'noble-house',
        motto: val('b-motto'),
        seatId: val('b-loc'),
        foundedEra: 'first-crown',
        heraldry: { primary: '#496244', secondary: '#e6dbc1', accent: '#9c6f23', pattern: 'chevron', emblem: 'wheat-coil' },
        summary,
        description: desc,
        territoryTurns: [],
        status,
        spoilerArc: 0,
      };
    } else if (builderType === 'item') {
      obj = {
        id,
        name,
        category: val('b-cat'),
        rarity: 'Uncommon',
        originEra: 'present-turning',
        holderId: null,
        locationId: val('b-loc'),
        lineageId: 'house-solvane',
        summary,
        description: desc,
        status,
        spoilerArc: 0,
      };
    } else {
      obj = {
        id,
        name,
        category: val('b-cat'),
        summary,
        sections: [{ heading: 'Overview', body: desc }],
        relatedIds: [],
        status,
        spoilerArc: 0,
      };
    }

    jsonBox.textContent = JSON.stringify(obj, null, 2);
  }

  typeSel.addEventListener('change', renderBuilderFields);
  container.querySelector('#builder-copy-btn').addEventListener('click', () => {
    navigator.clipboard?.writeText(jsonBox.textContent);
    options.onToast?.(`Copied ${builderType} JSON to clipboard`);
  });

  renderBuilderFields();
}

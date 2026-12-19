/**
 * Chronicle Timeline View
 * Groups historical events by Era with interactive filters and map/wiki cross-links.
 */
import { escapeHtml } from './data-store.js';

export function renderTimelineView(container, store, options = {}) {
  const maxArc = options.maxArc ?? 99;
  let eraFilter = options.eraId || 'all';
  const highlightEvent = options.eventId || null;

  function draw() {
    const visibleEras = store.config.eras.filter(
      (e) => eraFilter === 'all' || e.id === eraFilter,
    );

    const html = visibleEras
      .map((era) => {
        const eraEvents = store.events.filter(
          (ev) => ev.eraId === era.id && (ev.spoilerArc ?? 0) <= maxArc,
        );
        if (!eraEvents.length) return '';
        return `
          <section class="era-section" style="--era-color:${era.color}">
            <div class="era-banner">
              <h2>${escapeHtml(era.name)}</h2>
              <span class="era-span">${escapeHtml(era.span)}</span>
              <p>${escapeHtml(era.summary)}</p>
            </div>
            <div class="timeline-track">
              ${eraEvents
                .map((ev) => {
                  const locs = (ev.locationIds || [])
                    .map((id) => store.getEntity('location', id))
                    .filter(Boolean);
                  const ppl = (ev.personIds || [])
                    .map((id) => store.getEntity('person', id))
                    .filter(Boolean);
                  const lins = (ev.lineageIds || [])
                    .map((id) => store.getEntity('lineage', id))
                    .filter(Boolean);
                  const isHi = highlightEvent === ev.id;
                  return `
                    <article class="timeline-entry" id="ev-${ev.id}" style="${isHi ? 'border-color:var(--gold);box-shadow:var(--shadow-md);' : ''}">
                      <div class="timeline-entry-head">
                        <span class="timeline-year">${escapeHtml(ev.yearDisplay)}</span>
                        <span class="badge ${ev.status === 'canon' ? 'badge-canon' : ev.status === 'expanded' ? 'badge-expanded' : 'badge-placeholder'}">${escapeHtml(ev.status || 'placeholder')}</span>
                      </div>
                      <h3 class="timeline-title">${escapeHtml(ev.name)}</h3>
                      <p class="timeline-desc">${store.renderRichText(ev.description)}</p>
                      ${ev.impact ? `<p class="timeline-impact">Lasting consequence: ${escapeHtml(ev.impact)}</p>` : ''}
                      <div class="chip-list">
                        ${locs
                          .map(
                            (l) =>
                              `<a class="entity-chip" href="#/map?focus=${l.id}"><span>${escapeHtml(l.name)}</span><small>Map</small></a>`,
                          )
                          .join('')}
                        ${ppl
                          .map(
                            (p) =>
                              `<a class="entity-chip" href="#/wiki/person/${p.id}"><span>${escapeHtml(p.name)}</span><small>Person</small></a>`,
                          )
                          .join('')}
                        ${lins
                          .map(
                            (li) =>
                              `<a class="entity-chip" href="#/wiki/lineage/${li.id}"><span>${escapeHtml(li.name)}</span><small>House</small></a>`,
                          )
                          .join('')}
                      </div>
                    </article>`;
                })
                .join('')}
            </div>
          </section>`;
      })
      .join('');

    container.innerHTML = `
      <div class="page-shell">
        <header class="page-header">
          <div>
            <div class="page-kicker">Chronicles of The Spiral</div>
            <h1 class="page-title">Historical Timeline</h1>
            <p class="page-subtitle">From Before Kan and Shah and The Truce through Ashenburg, Shadowcliff Castle, Lakeshore, and the looming Council at The Eye.</p>
          </div>
          <a class="btn" href="#/map">View on Atlas</a>
        </header>

        <nav class="tab-bar" aria-label="Filter Timeline by Era">
          <button type="button" class="tab-btn ${eraFilter === 'all' ? 'active' : ''}" data-era="all">All Eras</button>
          ${store.config.eras
            .map(
              (e) =>
                `<button type="button" class="tab-btn ${eraFilter === e.id ? 'active' : ''}" data-era="${e.id}">${escapeHtml(e.name)} <span class="tab-count">${escapeHtml(e.span)}</span></button>`,
            )
            .join('')}
        </nav>

        ${html || '<div class="spoiler-hidden-card"><p>No events visible at the current Spoiler Shield level.</p></div>'}
      </div>
    `;

    container.querySelectorAll('[data-era]').forEach((btn) => {
      btn.addEventListener('click', () => {
        eraFilter = btn.getAttribute('data-era');
        draw();
      });
    });

    if (highlightEvent) {
      setTimeout(() => {
        container.querySelector(`#ev-${highlightEvent}`)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 60);
    }
  }

  draw();
}

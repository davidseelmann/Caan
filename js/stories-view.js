/**
 * Web Serial Stories Reader View
 * Organizes all 25 canonical chapters across Arcs I–IV with arc tabs, chapter pills,
 * Prev/Next navigation, inline [[wiki-links]], companion sidebar, and Spoiler Shield.
 */
import { escapeHtml } from './data-store.js';

export function renderStoriesView(container, store, options = {}) {
  const maxArc = options.maxArc ?? 99;
  const stories = store.stories;
  const activeIdx = Math.max(
    0,
    stories.findIndex((s) => s.id === (options.storyId || stories[0]?.id)),
  );
  const activeStory = stories[activeIdx];

  if (!activeStory) {
    container.innerHTML = `<div class="page-shell"><p>No chapters found.</p></div>`;
    return;
  }

  // Group chapters by Arc
  const arcGroups = new Map();
  for (const st of stories) {
    const a = st.arc ?? 1;
    if (!arcGroups.has(a)) {
      arcGroups.set(a, { arc: a, name: st.arcName || `Arc ${a}`, chapters: [] });
    }
    arcGroups.get(a).chapters.push(st);
  }
  const activeArc = activeStory.arc ?? 1;
  const currentArcGroup = arcGroups.get(activeArc);
  const prevStory = activeIdx > 0 ? stories[activeIdx - 1] : null;
  const nextStory = activeIdx < stories.length - 1 ? stories[activeIdx + 1] : null;

  const isLocked = (activeStory.spoilerArc ?? activeStory.arc ?? 0) > maxArc;
  const featLocs = (activeStory.featuredLocations || [])
    .map((id) => store.getEntity('location', id))
    .filter(Boolean);
  const featPeople = (activeStory.featuredPeople || [])
    .map((id) => store.getEntity('person', id))
    .filter(Boolean);
  const featLore = (activeStory.featuredLore || [])
    .map((id) => store.getEntity('lore', id))
    .filter(Boolean);

  container.innerHTML = `
    <div class="page-shell">
      <header class="page-header">
        <div>
          <div class="page-kicker">Chronicle of Demon Hunters · ${stories.length} Chapters</div>
          <h1 class="page-title">Stories &amp; Chapters</h1>
          <p class="page-subtitle">Beat-by-beat canonical chapter summaries across Ashenburg, Shadowcliff Castle, Lakeshore, and The Council—cross-linked straight to the Atlas and Codex.</p>
        </div>
        <span class="badge badge-teal">Spoiler Shield: ${maxArc >= 99 ? 'All Arcs' : `Up to Arc ${maxArc}`}</span>
      </header>

      <nav class="tab-bar" aria-label="Story Arcs">
        ${[...arcGroups.values()]
          .map(
            (g) =>
              `<a class="tab-btn ${g.arc === activeArc ? 'active' : ''}" href="#/stories/${g.chapters[0].id}">${g.arc === 0 ? `Chronicles · ${escapeHtml(g.name)}` : `Arc ${g.arc} · ${escapeHtml(g.name)}`} <span class="tab-count">${g.chapters.length}</span></a>`,
          )
          .join('')}
      </nav>

      <div class="filter-row" style="margin-bottom:1.5rem">
        ${(currentArcGroup?.chapters || [])
          .map(
            (ch) =>
              `<a class="btn btn-sm ${ch.id === activeStory.id ? 'btn-primary' : ''}" href="#/stories/${ch.id}">${escapeHtml(ch.number)}: ${escapeHtml(ch.title)}</a>`,
          )
          .join('')}
      </div>

      <div class="story-layout">
        <article class="story-paper">
          <header class="story-header">
            <div class="story-number">${activeArc === 0 ? `${escapeHtml(activeStory.arcName || 'Tales of the Spiral')} · ${escapeHtml(activeStory.number)}` : `Arc ${activeArc} · ${escapeHtml(activeStory.arcName || '')} · ${escapeHtml(activeStory.number)}`}</div>
            <h2 class="story-title">${escapeHtml(activeStory.title)}</h2>
            ${activeStory.subtitle ? `<p class="story-subtitle">${escapeHtml(activeStory.subtitle)}</p>` : ''}
            <div style="margin-top:0.65rem;display:flex;justify-content:center;gap:0.45rem;flex-wrap:wrap">
              <span class="badge ${activeStory.status === 'expanded' ? 'badge-expanded' : 'badge-canon'}">${activeStory.status === 'expanded' ? 'Expanded Chronicle' : 'Canon'}</span>
              <span class="badge">${escapeHtml(activeStory.publishedDate)}</span>
              <span class="badge">${activeStory.status === 'expanded' ? `~${activeStory.wordCount.toLocaleString()} words` : `~${activeStory.wordCount.toLocaleString()} words in manuscript`}</span>
            </div>
          </header>

          ${
            isLocked
              ? `<div class="spoiler-hidden-card">
                  <h3>Protected by Spoiler Shield</h3>
                  <p>This chapter belongs to Arc ${activeStory.arc}. Click the Shield button in the top bar to reveal later arcs.</p>
                </div>`
              : `<div class="story-prose">
                  ${(activeStory.content || [])
                    .map((para) => `<p>${store.renderRichText(para)}</p>`)
                    .join('')}
                </div>`
          }

          <div style="display:flex;justify-content:space-between;gap:0.75rem;margin-top:2rem;padding-top:1.25rem;border-top:1px solid var(--border-strong);flex-wrap:wrap">
            ${
              prevStory
                ? `<a class="btn" href="#/stories/${prevStory.id}">← ${escapeHtml(prevStory.number)}: ${escapeHtml(prevStory.title)}</a>`
                : '<span></span>'
            }
            ${
              nextStory
                ? `<a class="btn btn-primary" href="#/stories/${nextStory.id}">${escapeHtml(nextStory.number)}: ${escapeHtml(nextStory.title)} →</a>`
                : '<span></span>'
            }
          </div>
        </article>

        <aside class="story-sidebar" aria-label="Chapter Companion Notes">
          ${
            featLocs.length
              ? `<div class="side-card">
                  <h3>Featured Locations</h3>
                  <div class="dossier-list">
                    ${featLocs
                      .map(
                        (l) =>
                          `<a class="dossier-list-link" href="#/map?focus=${l.id}"><span>${escapeHtml(l.name)}</span><small>Map</small></a>`,
                      )
                      .join('')}
                  </div>
                </div>`
              : ''
          }

          ${
            featPeople.length
              ? `<div class="side-card">
                  <h3>Featured Characters</h3>
                  <div class="dossier-list">
                    ${featPeople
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
            featLore.length
              ? `<div class="side-card">
                  <h3>Related Codex Lore</h3>
                  <div class="dossier-list">
                    ${featLore
                      .map(
                        (lr) =>
                          `<a class="dossier-list-link" href="#/wiki/lore/${lr.id}"><span>${escapeHtml(lr.name)}</span><small>Codex</small></a>`,
                      )
                      .join('')}
                  </div>
                </div>`
              : ''
          }
        </aside>
      </div>
    </div>
  `;
}

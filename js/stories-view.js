/**
 * Web Serial Stories Reader View
 * Displays chapter list and literary reading layout with inline [[wiki-links]],
 * featured entity sidebar, and Spoiler Shield integration.
 */
import { escapeHtml } from './data-store.js';

export function renderStoriesView(container, store, options = {}) {
  const maxArc = options.maxArc ?? 99;
  const activeId = options.storyId || store.stories[0]?.id;
  const activeStory = store.getEntity('story', activeId) || store.stories[0];

  if (!activeStory) {
    container.innerHTML = `<div class="page-shell"><p>No chapters yet.</p></div>`;
    return;
  }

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
          <div class="page-kicker">Web Serial Folio</div>
          <h1 class="page-title">Stories &amp; Chapters</h1>
          <p class="page-subtitle">Placeholder prelude and chapter outline wired straight into the Atlas and Living Codex.</p>
        </div>
        <span class="badge badge-teal">Spoiler Shield: ${maxArc >= 99 ? 'All Arcs' : `Up to Arc ${maxArc}`}</span>
      </header>

      <div class="tab-bar" aria-label="Chapter List">
        ${store.stories
          .map(
            (st) =>
              `<a class="tab-btn ${st.id === activeStory.id ? 'active' : ''}" href="#/stories/${st.id}">${escapeHtml(st.number)} · ${escapeHtml(st.title)}</a>`,
          )
          .join('')}
      </div>

      <div class="story-layout">
        <article class="story-paper">
          <header class="story-header">
            <div class="story-number">${escapeHtml(activeStory.number)} · Arc ${activeStory.arc ?? 0}</div>
            <h2 class="story-title">${escapeHtml(activeStory.title)}</h2>
            ${activeStory.subtitle ? `<p class="story-subtitle">${escapeHtml(activeStory.subtitle)}</p>` : ''}
            <div style="margin-top:0.65rem;display:flex;justify-content:center;gap:0.45rem">
              <span class="badge badge-placeholder">${escapeHtml(activeStory.publishedDate)}</span>
              <span class="badge">${activeStory.wordCount} words</span>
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
        </article>

        <aside class="story-sidebar" aria-label="Chapter Companion Notes">
          <div class="side-card">
            <h3>Featured Locations</h3>
            <div class="dossier-list">
              ${featLocs
                .map(
                  (l) =>
                    `<a class="dossier-list-link" href="#/map?focus=${l.id}"><span>${escapeHtml(l.name)}</span><small>Map</small></a>`,
                )
                .join('')}
            </div>
          </div>

          <div class="side-card">
            <h3>Featured Characters</h3>
            <div class="dossier-list">
              ${featPeople
                .map(
                  (p) =>
                    `<a class="dossier-list-link" href="#/wiki/person/${p.id}"><span>${escapeHtml(p.name)}</span><small>${escapeHtml(p.role)}</small></a>`,
                )
                .join('')}
            </div>
          </div>

          <div class="side-card">
            <h3>Background Lore</h3>
            <div class="dossier-list">
              ${featLore
                .map(
                  (lr) =>
                    `<a class="dossier-list-link" href="#/wiki/lore/${lr.id}"><span>${escapeHtml(lr.name)}</span><small>Codex</small></a>`,
                )
                .join('')}
            </div>
          </div>

          <div class="side-card">
            <h3>Ready for Your Story</h3>
            <p style="margin:0;font-size:0.86rem;color:var(--ink-muted)">
              Click any underlined link inside a chapter to jump directly to its codex entry. In your next prompt, supply your plot and we can replace these placeholder chapters and lore live.
            </p>
          </div>
        </aside>
      </div>
    </div>
  `;
}

/**
 * The Spiral — Demon Hunters Atlas & Lore Hub Bootstrap & Hash Router
 */
import { loadDataStore } from './data-store.js';
import { mountMapView } from './map-view.js';
import { renderWikiDirectory, renderWikiArticle } from './wiki-view.js';
import { renderTimelineView } from './timeline-view.js';
import { renderStoriesView } from './stories-view.js';
import { renderInstrumentsView } from './instruments-view.js';
import { setupSearchModal } from './search-modal.js';

const THEME_KEY = 'spiral-kingdom-theme';
const SPOILER_KEY = 'spiral-kingdom-max-arc';

function showToast(msg) {
  const el = document.getElementById('toast');
  if (!el) return;
  el.textContent = msg;
  el.classList.add('visible');
  clearTimeout(showToast._timer);
  showToast._timer = setTimeout(() => el.classList.remove('visible'), 2200);
}

function parseRoute() {
  const raw = location.hash.replace(/^#/, '') || '/map';
  const [pathPart, queryPart = ''] = raw.split('?');
  const segments = pathPart.split('/').filter(Boolean);
  const query = Object.fromEntries(new URLSearchParams(queryPart));
  return { section: segments[0] || 'map', segments, query };
}

function applyTheme(theme) {
  const isNight = theme === 'night';
  document.documentElement.setAttribute('data-theme', isNight ? 'night' : 'parchment');
  const icon = document.getElementById('theme-icon');
  if (icon) {
    icon.innerHTML = isNight
      ? '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>'
      : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
  }
}

async function init() {
  const savedTheme = localStorage.getItem(THEME_KEY) || 'parchment';
  applyTheme(savedTheme);

  const main = document.getElementById('app-main');
  const footer = document.getElementById('site-footer');
  const nav = document.getElementById('primary-nav');
  const mobileBtn = document.getElementById('mobile-menu-btn');
  const spoilerBtn = document.getElementById('spoiler-toggle-btn');
  const spoilerLabel = document.getElementById('spoiler-label');

  let store;
  try {
    store = await loadDataStore();
  } catch (err) {
    main.innerHTML = `
      <div class="page-shell">
        <div class="spoiler-hidden-card">
          <h2>Failed to Load World Data</h2>
          <p>${err.message}</p>
          <p style="font-size:0.85rem">Run via an HTTP server (e.g. <code>python3 -m http.server</code>) or view on GitHub Pages.</p>
        </div>
      </div>`;
    return;
  }

  document.getElementById('brand-title').textContent = store.config.shortTitle;
  document.getElementById('brand-subtitle').textContent = store.config.subtitle;

  // Spoiler shield cycle: 99 (All) -> 0 (Core) -> 1..4 (Arcs I-IV) -> 99
  const arcLevels = [99, 0, 1, 2, 3, 4];
  const rawSpoiler = localStorage.getItem(SPOILER_KEY);
  let maxArc = rawSpoiler === null ? 99 : Number(rawSpoiler);
  if (!Number.isFinite(maxArc)) maxArc = 99;

  const updateSpoilerUi = () => {
    const label = maxArc >= 99 ? 'All Arcs' : maxArc === 0 ? 'Core Only' : `Up to Arc ${maxArc}`;
    spoilerLabel.textContent = label;
    spoilerBtn.classList.toggle('shielded', maxArc < 99);
    spoilerBtn.title = `Spoiler Shield: ${label} (click to cycle)`;
  };
  updateSpoilerUi();

  let activeMapHandle = null;

  function renderCurrentRoute() {
    if (activeMapHandle) {
      activeMapHandle.destroy();
      activeMapHandle = null;
    }

    const { section, segments, query } = parseRoute();
    nav.classList.remove('open');
    mobileBtn?.setAttribute('aria-expanded', 'false');

    // Update active nav highlight
    document.querySelectorAll('.nav-link').forEach((link) => {
      const target = link.getAttribute('data-nav');
      link.classList.toggle('active', target === section || (section === '' && target === 'map'));
    });

    const isMap = section === 'map';
    document.body.classList.toggle('is-map-page', isMap);
    main.classList.toggle('is-map', isMap);
    footer.hidden = isMap;

    if (isMap) {
      activeMapHandle = mountMapView(main, store, {
        focusId: query.focus || null,
        maxArc,
        onToast: showToast,
      });
    } else if (section === 'wiki') {
      const type = segments[1] || 'all';
      const id = segments[2] || null;
      if (id) {
        renderWikiArticle(main, store, type, id, { maxArc });
      } else {
        renderWikiDirectory(main, store, { category: type, maxArc });
      }
      window.scrollTo(0, 0);
    } else if (section === 'timeline') {
      renderTimelineView(main, store, {
        eraId: query.era || 'all',
        eventId: query.event || null,
        maxArc,
      });
      if (!query.event) window.scrollTo(0, 0);
    } else if (section === 'stories') {
      renderStoriesView(main, store, {
        storyId: segments[1] || null,
        maxArc,
      });
      window.scrollTo(0, 0);
    } else if (section === 'instruments') {
      renderInstrumentsView(main, store, { onToast: showToast });
      window.scrollTo(0, 0);
    } else {
      location.hash = '#/map';
    }
  }

  // Theme toggle
  document.getElementById('theme-toggle-btn').addEventListener('click', () => {
    const next = document.documentElement.getAttribute('data-theme') === 'night' ? 'parchment' : 'night';
    applyTheme(next);
    localStorage.setItem(THEME_KEY, next);
    showToast(next === 'night' ? "Archivist's Lamp theme" : 'Illuminated Parchment theme');
  });

  // Spoiler Shield toggle
  spoilerBtn.addEventListener('click', () => {
    const idx = arcLevels.indexOf(maxArc);
    maxArc = arcLevels[(idx + 1) % arcLevels.length];
    localStorage.setItem(SPOILER_KEY, String(maxArc));
    updateSpoilerUi();
    if (activeMapHandle) activeMapHandle.updateSpoiler(maxArc);
    else renderCurrentRoute();
    showToast(`Spoiler Shield: ${spoilerLabel.textContent}`);
  });

  // Mobile menu
  mobileBtn?.addEventListener('click', () => {
    const open = nav.classList.toggle('open');
    mobileBtn.setAttribute('aria-expanded', String(open));
  });

  setupSearchModal(store, () => maxArc);
  window.addEventListener('hashchange', renderCurrentRoute);
  renderCurrentRoute();
}

init();

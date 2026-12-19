/**
 * Global Cmd/Ctrl+K Omnisearch Modal
 */
import { TYPE_META, escapeHtml } from './data-store.js';

export function setupSearchModal(store, getMaxArc) {
  const backdrop = document.getElementById('search-modal-backdrop');
  const input = document.getElementById('search-modal-input');
  const resultsEl = document.getElementById('search-modal-results');
  const openBtn = document.getElementById('search-open-btn');
  const closeBtn = document.getElementById('search-close-btn');

  let activeIdx = 0;
  let currentResults = [];

  function open() {
    backdrop.classList.add('open');
    input.value = '';
    renderResults('');
    setTimeout(() => input.focus(), 20);
  }

  function close() {
    backdrop.classList.remove('open');
  }

  function renderResults(query) {
    currentResults = store.searchAll(query, getMaxArc());
    activeIdx = 0;

    if (!currentResults.length) {
      resultsEl.innerHTML = `<div class="search-empty">No entries matched “${escapeHtml(query)}”.</div>`;
      return;
    }

    const grouped = new Map();
    for (const r of currentResults) {
      if (!grouped.has(r.type)) grouped.set(r.type, []);
      grouped.get(r.type).push(r);
    }

    let flatIdx = 0;
    let html = '';
    for (const [type, list] of grouped.entries()) {
      html += `<div class="search-group-label">${escapeHtml(TYPE_META[type]?.plural || type)}</div>`;
      for (const r of list) {
        html += `
          <div class="search-item ${flatIdx === activeIdx ? 'active' : ''}" data-idx="${flatIdx}" data-href="${r.href}">
            <div class="search-item-main">
              <div class="search-item-title">${escapeHtml(r.title)}</div>
              <div class="search-item-sub">${escapeHtml(r.sub)}</div>
            </div>
            <div class="search-item-actions">
              ${r.canMap ? `<a class="btn btn-sm" data-stop="1" href="#/map?focus=${r.id}">Map</a>` : ''}
              <a class="btn btn-sm" data-stop="1" href="${r.href}">Open</a>
            </div>
          </div>`;
        flatIdx++;
      }
    }
    resultsEl.innerHTML = html;

    resultsEl.querySelectorAll('.search-item').forEach((row) => {
      row.addEventListener('click', (e) => {
        if (e.target.closest('[data-stop]')) {
          close();
          return;
        }
        const href = row.getAttribute('data-href');
        close();
        if (href) location.hash = href;
      });
    });
  }

  function updateActiveRow() {
    resultsEl.querySelectorAll('.search-item').forEach((row) => {
      const idx = Number(row.getAttribute('data-idx'));
      row.classList.toggle('active', idx === activeIdx);
      if (idx === activeIdx) row.scrollIntoView({ block: 'nearest' });
    });
  }

  openBtn?.addEventListener('click', open);
  closeBtn?.addEventListener('click', close);
  backdrop?.addEventListener('click', (e) => {
    if (e.target === backdrop) close();
  });
  input?.addEventListener('input', () => renderResults(input.value));

  document.addEventListener('keydown', (e) => {
    if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
      e.preventDefault();
      if (backdrop.classList.contains('open')) close();
      else open();
      return;
    }
    if (!backdrop.classList.contains('open')) return;
    if (e.key === 'Escape') {
      close();
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      if (currentResults.length) {
        activeIdx = (activeIdx + 1) % currentResults.length;
        updateActiveRow();
      }
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      if (currentResults.length) {
        activeIdx = (activeIdx - 1 + currentResults.length) % currentResults.length;
        updateActiveRow();
      }
    } else if (e.key === 'Enter' && currentResults[activeIdx]) {
      e.preventDefault();
      const target = currentResults[activeIdx].href;
      close();
      location.hash = target;
    }
  });
}

# The Spiral Kingdom of Caan — Lore Hub & Interactive Atlas

An interactive, zero-dependency worldbuilding wiki, cartographic atlas, web serial reader, and authoring workbench built for GitHub Pages.

> **Note:** All current places, people, lineages, events, artifacts, and chapters are marked `"status": "placeholder"` as a proof-of-concept foundation ready to be shaped into the real story.

## Features

- **Interactive Spiral Atlas (`#/map`)** — A procedurally shaded SVG cartographic map built around an Archimedean mountain spiral with the capital in **The Eye** and cities coiled inside three sheltered valleys leading out to the eastern **Spiral Mouth**. Includes pan/zoom, smooth `flyTo` navigation, layer toggles (terrain, valley biomes, territory influence, rivers, trade roads & high passes, curved labels), **Distance Measure Tool**, **Coordinate Pin Inspector** (clicks convert directly into Spiral Turn & Angle JSON), and a slide-over **Location Dossier**.
- **Cross-Linked Encyclopedia (`#/wiki`)** — Filterable directory and scholarly article pages for Locations, People, Lineages, Lore, and Items with dynamic **SVG heraldry shields**, interactive **SVG genealogy trees**, inline `[[type:id]]` wiki-links, infoboxes, and automatically computed **Backlinks** (`Referenced In`).
- **Chronicle Timeline (`#/timeline`)** — Era-grouped historical timeline with filter pills and deep links straight to map pins and articles.
- **Web Serial Hub (`#/stories`)** — Clean literary reader with chapter navigation, featured-entity sidebar, inline lore links, and a **Spoiler Shield** toggle.
- **Author's Instruments (`#/instruments`)** — Built-in **Spiral Travel & Route Calculator** (crow-flies vs. Coilway road vs. High Pass shortcuts in Leagues & days), **World Ledger & Live Link Integrity Auditor**, and a **Lore Entry JSON Builder**.
- **Global Omnisearch (`Ctrl/Cmd+K`)** — Instant keyboard-navigable search across every record type.
- **Dual Archival Themes** — *Illuminated Parchment* (default day theme) and *Archivist's Lamp* (warm dark theme).

## Architecture

Everything runs purely in static HTML, Vanilla CSS, ES6 modules, and JSON files under `data/`:

```text
.
├── .nojekyll               # Serves assets directly on GitHub Pages
├── index.html              # Single-page shell & semantic layout
├── css/
│   ├── tokens.css          # Theme tokens (Parchment & Archivist's Lamp)
│   ├── layout.css          # Header, navigation, shell, modals
│   ├── map.css             # Interactive atlas controls, tooltip, dossier
│   └── wiki.css            # Encyclopedia, heraldry, trees, timeline, reader
├── js/
│   ├── spiral-geometry.js  # Archimedean spiral math, terrain & routes
│   ├── data-store.js       # Data loader, backlinks, wiki-link renderer, search
│   ├── heraldry.js         # Vector heraldry shield renderer
│   ├── map-view.js         # Interactive SVG map & author tools
│   ├── wiki-view.js        # Encyclopedia directory, articles & family trees
│   ├── timeline-view.js    # Era timeline view
│   ├── stories-view.js     # Web serial reader & Spoiler Shield
│   ├── instruments-view.js # Route calculator, ledger auditor & JSON builder
│   ├── search-modal.js     # Cmd/Ctrl+K omnisearch overlay
│   └── app.js              # Hash router & theme/spoiler state
├── data/
│   ├── config.json         # Kingdom title, spiral constants, eras, arcs
│   ├── locations.json      # Cities, capitals, passes, ruins & landmarks
│   ├── lineages.json       # Royal/noble houses, orders & guilds
│   ├── people.json         # Notable figures with family relations
│   ├── events.json         # Historical chronicle events
│   ├── lore.json           # Worldbuilding codex articles
│   ├── items.json          # Artifacts, charters & instruments
│   └── stories.json        # Chapters, prologues & outlines
└── tools/
    └── validate-lore.mjs   # Zero-dependency schema & link integrity checker
```

## Authoring Workflow

1. **Edit or add entries** in `data/*.json` (use the **Author's Instruments → Entry Builder** or click the **Pin Coordinates** tool on the map to generate ready-to-paste JSON).
2. **Cross-link freely** inside any prose field using `[[type:id]]` or `[[type:id|Custom Label]]` where `type` is `location`, `person`, `lineage`, `event`, `lore`, `item`, `era`, or `story`.
3. **Flip `"status"`** from `"placeholder"` to `"canon"` as real story lore replaces proof-of-concept entries.
4. **Validate before pushing**:
   ```bash
   node tools/validate-lore.mjs
   ```
5. **Preview locally** with any static HTTP server:
   ```bash
   python3 -m http.server 8000
   ```
   Then open `http://localhost:8000`.

## Deployment

Hosted directly from branch `main` (`/`) on GitHub Pages with `.nojekyll` enabled. All asset references use relative `./` paths and hash routing (`#/map`, `#/wiki/...`) so sub-path hosting works seamlessly.
